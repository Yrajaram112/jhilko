import {
  BadRequestException,
  ForbiddenException,
  Inject,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { CACHE_TTL } from '@jhilko/shared';
import type Redis from 'ioredis';
import type { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { REDIS_CLIENT } from '../redis/redis.constants';
import { NotificationQueueService } from '../notifications/notification-queue.service';
import { OrderStatusService } from '../orders/order-status.service';
import { EsewaGateway } from './gateways/esewa.gateway';
import { KhaltiGateway } from './gateways/khalti.gateway';
import { SurpriseQueueService } from '../queues/surprise-queue.service';

@Injectable()
export class PaymentsService {
  private readonly logger = new Logger(PaymentsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly status: OrderStatusService,
    private readonly esewa: EsewaGateway,
    private readonly khalti: KhaltiGateway,
    private readonly notifications: NotificationQueueService,
    private readonly surpriseQueue: SurpriseQueueService,
    @Inject(REDIS_CLIENT) private readonly redis: Redis,
  ) {}

  async initiate(orderId: string, method: 'esewa' | 'khalti') {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      include: { payment: true, user: { select: { email: true } } },
    });

    if (!order) {
      throw new NotFoundException({
        code: 'ORDER_NOT_FOUND',
        message: 'Order not found',
      });
    }

    if (order.paymentStatus === 'CONFIRMED') {
      throw new BadRequestException({
        code: 'PAYMENT_ALREADY_COMPLETED',
        message: 'This order has already been paid for',
      });
    }

    if (order.status !== 'PLACED' && order.status !== 'PAYMENT_PENDING') {
      throw new BadRequestException({
        code: 'ORDER_PAYMENT_REQUIRED',
        message: 'Order is not eligible for payment',
      });
    }

    if (order.status === 'PLACED') {
      await this.status.transition(orderId, 'PAYMENT_PENDING', {
        note: `Payment initiated via ${method}`,
      });
    }

    await this.prisma.payment.update({
      where: { orderId },
      data: { gateway: method, status: 'PROCESSING' },
    });

    const payload = {
      id: order.id,
      orderNumber: order.orderNumber,
      total: order.total,
      subtotal: order.subtotal,
      deliveryFee: order.deliveryFee,
      senderName: order.senderName,
      senderPhone: order.senderPhone,
      guestEmail: order.user?.email,
    };

    if (method === 'esewa') {
      const result = this.esewa.initiate(payload);
      return { data: result };
    }

    const result = await this.khalti.initiate(payload);
    return { data: result };
  }

  async confirmCod(orderId: string) {
    await this.confirmPayment({
      gateway: 'cod',
      ref: `cod-${orderId}`,
      orderId,
    });
  }

  async confirmPayment(dto: {
    gateway: string;
    ref: string;
    orderId: string;
    expectedAmountPaisa?: number;
    gatewayResponse?: Record<string, unknown>;
  }) {
    const processedKey = `payment:processed:${dto.ref}`;
    const already = await this.redis.get(processedKey);
    if (already) {
      this.logger.log(`Duplicate payment ref ignored: ${dto.ref}`);
      return { data: { duplicate: true } };
    }

    const order = await this.prisma.order.findUnique({
      where: { id: dto.orderId },
      include: { payment: true },
    });

    if (!order) {
      throw new NotFoundException({
        code: 'ORDER_NOT_FOUND',
        message: 'Order not found',
      });
    }

    if (dto.expectedAmountPaisa !== undefined) {
      const expectedNpr = dto.expectedAmountPaisa / 100;
      if (expectedNpr !== order.total) {
        this.logger.warn(
          `Amount mismatch for ${dto.orderId}: expected ${order.total}, got ${expectedNpr}`,
        );
        throw new BadRequestException({
          code: 'PAYMENT_WEBHOOK_INVALID',
          message: 'Payment amount does not match order total',
        });
      }
    }

    if (order.paymentStatus === 'CONFIRMED') {
      await this.redis.set(processedKey, '1', 'EX', CACHE_TTL.IDEMPOTENCY);
      return { data: { duplicate: true } };
    }

    await this.redis.set(processedKey, '1', 'EX', CACHE_TTL.IDEMPOTENCY);

    const now = new Date();
    const codNote =
      dto.gateway === 'cod' ? 'COD — collect on delivery' : undefined;

    await this.prisma.$transaction(async (tx) => {
      await tx.payment.update({
        where: { orderId: dto.orderId },
        data: {
          status: 'CONFIRMED',
          gateway: dto.gateway,
          gatewayRef: dto.ref,
          gatewayResponse: dto.gatewayResponse as
            | Prisma.InputJsonValue
            | undefined,
          verifiedAt: now,
        },
      });

      await tx.order.update({
        where: { id: dto.orderId },
        data: {
          paymentStatus: 'CONFIRMED',
          paymentGatewayRef: dto.ref,
          paymentVerifiedAt: now,
        },
      });
    });

    if (order.status === 'PLACED' || order.status === 'PAYMENT_PENDING') {
      await this.status.transition(dto.orderId, 'PAYMENT_CONFIRMED', {
        note: codNote ?? `Confirmed via ${dto.gateway}`,
        metadata: { gatewayRef: dto.ref },
      });
    }

    await this.status.transition(dto.orderId, 'PARTNER_NOTIFIED', {
      note: 'Awaiting local partner acceptance',
    });

    await this.notifications.paymentConfirmed(dto.orderId);
    await this.notifications.partnerNotified(dto.orderId);

    await this.surpriseQueue.cancelFallback(dto.orderId);

    return { data: { confirmed: true } };
  }

  async handleEsewaWebhook(decoded: Record<string, string>) {
    if (!this.esewa.verifyCallback(decoded)) {
      this.logger.warn(
        `eSewa signature mismatch for order ${decoded.transaction_uuid}`,
      );
      throw new ForbiddenException({
        code: 'PAYMENT_WEBHOOK_INVALID',
        message: 'Invalid eSewa signature',
      });
    }

    if (decoded.status !== 'COMPLETE') {
      return { data: { received: true, status: decoded.status } };
    }

    return this.confirmPayment({
      gateway: 'esewa',
      ref: decoded.transaction_code ?? decoded.transaction_uuid,
      orderId: decoded.transaction_uuid,
      gatewayResponse: decoded,
    });
  }

  async handleKhaltiReturn(pidx: string, orderId: string) {
    const lookup = await this.khalti.lookup(pidx);

    if (lookup.status !== 'Completed') {
      this.logger.warn(
        `Khalti lookup not completed: ${pidx} → ${lookup.status}`,
      );
      return { data: { received: true, status: lookup.status } };
    }

    if (lookup.purchase_order_id && lookup.purchase_order_id !== orderId) {
      this.logger.warn('Khalti order id mismatch — ignoring tampered redirect');
      throw new BadRequestException({
        code: 'PAYMENT_WEBHOOK_INVALID',
        message: 'Order mismatch',
      });
    }

    return this.confirmPayment({
      gateway: 'khalti',
      ref: lookup.transaction_id ?? pidx,
      orderId,
      expectedAmountPaisa: lookup.total_amount,
      gatewayResponse: lookup,
    });
  }

  scheduleSurpriseFallback(orderId: string) {
    return this.surpriseQueue.scheduleFallback(orderId);
  }
}
