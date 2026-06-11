import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { calculatePartnerPayout } from '@jhilko/shared';
import { createHash, randomInt } from 'crypto';
import { PrismaService } from '../prisma/prisma.service';
import { OrderStatusService } from '../orders/order-status.service';
import { SmsService } from '../notifications/sms.service';
import { EscrowQueueService } from '../escrow/escrow-queue.service';
import { NotificationQueueService } from '../notifications/notification-queue.service';

@Injectable()
export class PartnerOrdersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly status: OrderStatusService,
    private readonly sms: SmsService,
    private readonly escrow: EscrowQueueService,
    private readonly notifications: NotificationQueueService,
    private readonly config: ConfigService,
  ) {}

  async feed(partnerId: string) {
    const partner = await this.prisma.partner.findUniqueOrThrow({
      where: { id: partnerId },
      select: { cityId: true, isOnline: true },
    });

    const orders = await this.prisma.order.findMany({
      where: {
        cityId: partner.cityId,
        status: 'PARTNER_NOTIFIED',
        partnerId: null,
      },
      orderBy: { createdAt: 'desc' },
      include: {
        items: { include: { product: { select: { name: true } } } },
        city: { select: { name: true } },
      },
      take: 20,
    });

    const active = await this.prisma.order.findMany({
      where: {
        partnerId,
        status: {
          in: ['PARTNER_ACCEPTED', 'ITEMS_SOURCED', 'OUT_FOR_DELIVERY'],
        },
      },
      orderBy: { updatedAt: 'desc' },
      include: {
        items: { include: { product: { select: { name: true } } } },
        city: { select: { name: true } },
      },
    });

    return { data: { available: orders, active, isOnline: partner.isOnline } };
  }

  async accept(partnerId: string, orderId: string) {
    const partner = await this.prisma.partner.findUniqueOrThrow({
      where: { id: partnerId },
      select: { cityId: true, isActive: true },
    });

    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
    });
    if (!order || order.cityId !== partner.cityId) {
      throw new NotFoundException({
        code: 'ORDER_NOT_FOUND',
        message: 'Order not found',
      });
    }

    if (order.status !== 'PARTNER_NOTIFIED' || order.partnerId) {
      throw new BadRequestException({
        code: 'ORDER_INVALID_TRANSITION',
        message: 'Order is no longer available',
      });
    }

    await this.prisma.order.update({
      where: { id: orderId },
      data: { partnerId },
    });

    await this.status.transition(orderId, 'PARTNER_ACCEPTED', {
      actorType: 'partner',
      actorId: partnerId,
      note: 'Partner accepted order',
    });

    await this.notifications.partnerAccepted(orderId);

    return { data: { accepted: true } };
  }

  async decline(partnerId: string, orderId: string) {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
    });
    if (!order || order.status !== 'PARTNER_NOTIFIED') {
      throw new BadRequestException({
        code: 'ORDER_INVALID_TRANSITION',
        message: 'Cannot decline this order',
      });
    }

    await this.status.transition(orderId, 'CANCELLED', {
      actorType: 'partner',
      actorId: partnerId,
      note: 'Partner declined — reassign needed',
    });

    return { data: { declined: true } };
  }

  async updateStatus(
    partnerId: string,
    orderId: string,
    status: 'ITEMS_SOURCED' | 'OUT_FOR_DELIVERY',
  ) {
    const order = await this.requirePartnerOrder(partnerId, orderId);

    await this.status.transition(orderId, status, {
      actorType: 'partner',
      actorId: partnerId,
    });

    if (status === 'OUT_FOR_DELIVERY') {
      const otp = String(randomInt(100000, 999999));
      const salt = this.config.get<string>('KYC_HASH_SALT') ?? 'dev';
      const hash = createHash('sha256')
        .update(otp + salt)
        .digest('hex');
      await this.prisma.order.update({
        where: { id: orderId },
        data: { deliveryOtpHash: hash },
      });
      await this.sms.sendDeliveryOtp(
        order.recipientPhone,
        otp,
        order.orderNumber,
      );
      await this.notifications.outForDelivery(orderId);
    }

    return { data: { status } };
  }

  async deliver(
    partnerId: string,
    orderId: string,
    deliveryOtp: string,
    deliveryProofPublicId: string,
  ) {
    const order = await this.requirePartnerOrder(partnerId, orderId);

    if (order.status !== 'OUT_FOR_DELIVERY') {
      throw new BadRequestException({
        code: 'ORDER_INVALID_TRANSITION',
        message: 'Order must be out for delivery',
      });
    }

    const salt = this.config.get<string>('KYC_HASH_SALT') ?? 'dev';
    const hash = createHash('sha256')
      .update(deliveryOtp + salt)
      .digest('hex');
    if (hash !== order.deliveryOtpHash) {
      throw new BadRequestException({
        code: 'AUTH_INVALID_OTP',
        message: 'Invalid delivery OTP from recipient',
      });
    }

    const payout = await this.computePayout(orderId);

    await this.prisma.order.update({
      where: { id: orderId },
      data: {
        deliveryProofPublicId,
        deliveryProofPhoto: deliveryProofPublicId,
        deliveryOtpVerifiedAt: new Date(),
        deliveredAt: new Date(),
        partnerPayout: payout,
      },
    });

    await this.status.transition(orderId, 'DELIVERED', {
      actorType: 'partner',
      actorId: partnerId,
      note: 'Delivered with photo proof + recipient OTP',
    });

    await this.escrow.scheduleRelease(orderId);
    await this.notifications.delivered(orderId);

    return { data: { delivered: true, partnerPayout: payout } };
  }

  async setOnline(partnerId: string, isOnline: boolean) {
    await this.prisma.partner.update({
      where: { id: partnerId },
      data: { isOnline, lastSeenAt: new Date() },
    });
    return { data: { isOnline } };
  }

  async earnings(partnerId: string) {
    const payouts = await this.prisma.payout.findMany({
      where: { partnerId },
      orderBy: { createdAt: 'desc' },
      take: 20,
    });

    const pending = await this.prisma.order.findMany({
      where: {
        partnerId,
        status: 'DELIVERED',
        partnerPaidAt: null,
        hasDispute: false,
      },
      select: {
        id: true,
        orderNumber: true,
        partnerPayout: true,
        deliveredAt: true,
      },
    });

    return { data: { payouts, pending } };
  }

  private async requirePartnerOrder(partnerId: string, orderId: string) {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
    });
    if (!order || order.partnerId !== partnerId) {
      throw new ForbiddenException({
        code: 'AUTH_UNAUTHORIZED',
        message: 'Not your order',
      });
    }
    return order;
  }

  private async computePayout(orderId: string) {
    const order = await this.prisma.order.findUniqueOrThrow({
      where: { id: orderId },
      include: {
        items: {
          include: { variant: { select: { partnerCost: true } } },
        },
      },
    });

    return calculatePartnerPayout(
      order.items.map((i) => ({
        quantity: i.quantity,
        partnerCost: i.variant?.partnerCost ?? Math.floor(i.unitPrice * 0.7),
      })),
      order.deliveryFee,
    );
  }
}
