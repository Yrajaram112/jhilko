import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CloudinaryService } from '../upload/cloudinary.service';
import { OrderStatusService } from '../orders/order-status.service';
import { SmsService } from '../notifications/sms.service';

@Injectable()
export class AdminService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cloudinary: CloudinaryService,
    private readonly status: OrderStatusService,
    private readonly sms: SmsService,
  ) {}

  async kycQueue() {
    const partners = await this.prisma.partner.findMany({
      where: { kycStatus: 'UNDER_REVIEW' },
      orderBy: { updatedAt: 'asc' },
      select: {
        id: true,
        name: true,
        phone: true,
        email: true,
        city: { select: { name: true } },
        createdAt: true,
      },
    });
    return { data: partners };
  }

  async approveKyc(
    adminId: string,
    partnerId: string,
    note?: string,
    ip?: string,
  ) {
    const partner = await this.requirePartner(partnerId);
    if (partner.kycStatus !== 'UNDER_REVIEW') {
      throw new BadRequestException({
        code: 'VALIDATION_ERROR',
        message: 'Not under review',
      });
    }

    await this.prisma.$transaction(async (tx) => {
      await tx.partner.update({
        where: { id: partnerId },
        data: {
          kycStatus: 'APPROVED',
          isActive: true,
          kycVerifiedAt: new Date(),
          kycVerifiedBy: adminId,
          kycRejectionNote: note ?? null,
        },
      });
      await tx.auditLog.create({
        data: {
          adminId,
          action: 'APPROVED_KYC',
          entityType: 'partner',
          entityId: partnerId,
          after: { note },
          ipAddress: ip,
        },
      });
    });

    if (partner.phone) {
      await this.sms.sendPartnerKycResult(partner.phone, true);
    }

    return { data: { approved: true } };
  }

  async rejectKyc(
    adminId: string,
    partnerId: string,
    note?: string,
    ip?: string,
  ) {
    const partner = await this.requirePartner(partnerId);
    await this.prisma.$transaction(async (tx) => {
      await tx.partner.update({
        where: { id: partnerId },
        data: {
          kycStatus: 'REJECTED',
          isActive: false,
          kycRejectionNote: note ?? 'Rejected by admin',
        },
      });
      await tx.auditLog.create({
        data: {
          adminId,
          action: 'REJECTED_KYC',
          entityType: 'partner',
          entityId: partnerId,
          after: { note },
          ipAddress: ip,
        },
      });
    });

    if (partner.phone) {
      await this.sms.sendPartnerKycResult(partner.phone, false, note);
    }

    return { data: { rejected: true } };
  }

  async viewKycDoc(
    adminId: string,
    partnerId: string,
    docType: string,
    ip?: string,
  ) {
    const partner = await this.requirePartner(partnerId);
    const fieldMap: Record<string, string | null | undefined> = {
      citizenship_front: partner.citizenshipFrontPublicId,
      citizenship_back: partner.citizenshipBackPublicId,
      selfie: partner.selfiePublicId,
    };
    const publicId = fieldMap[docType];
    if (!publicId) {
      throw new NotFoundException({
        code: 'NOT_FOUND',
        message: 'Document not found',
      });
    }

    await this.prisma.auditLog.create({
      data: {
        adminId,
        action: 'VIEW_KYC_DOCUMENT',
        entityType: 'partner',
        entityId: partnerId,
        after: { docType },
        ipAddress: ip,
      },
    });

    return { data: { url: this.cloudinary.getSignedViewUrl(publicId) } };
  }

  async listOrders(status?: string, page = 1, limit = 20, cityId?: string) {
    const take = Math.min(limit, 50);
    const skip = (page - 1) * take;
    const where: { status?: never; cityId?: string } = {};
    if (status) where.status = status as never;
    if (cityId) where.cityId = cityId;

    const [orders, total] = await Promise.all([
      this.prisma.order.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take,
        include: {
          city: { select: { name: true } },
          partner: { select: { name: true } },
          payment: { select: { gateway: true, status: true } },
        },
      }),
      this.prisma.order.count({ where }),
    ]);

    return {
      data: orders,
      meta: { page, limit: take, total, hasMore: skip + orders.length < total },
    };
  }

  async assignPartner(adminId: string, orderId: string, partnerId: string) {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
    });
    const partner = await this.requirePartner(partnerId);

    if (!order) {
      throw new NotFoundException({
        code: 'ORDER_NOT_FOUND',
        message: 'Order not found',
      });
    }

    if (order.cityId !== partner.cityId) {
      throw new BadRequestException({
        code: 'VALIDATION_ERROR',
        message: 'Partner not in order city',
      });
    }

    await this.prisma.order.update({
      where: { id: orderId },
      data: { partnerId },
    });

    await this.prisma.auditLog.create({
      data: {
        adminId,
        action: 'ASSIGN_PARTNER',
        entityType: 'order',
        entityId: orderId,
        after: { partnerId },
      },
    });

    if (order.status === 'PARTNER_NOTIFIED') {
      await this.status.transition(orderId, 'PARTNER_ACCEPTED', {
        actorType: 'admin',
        actorId: adminId,
        note: 'Manually assigned by admin',
      });
    }

    return { data: { assigned: true } };
  }

  async initiateRefund(adminId: string, orderId: string, note?: string) {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
    });
    if (!order) {
      throw new NotFoundException({
        code: 'ORDER_NOT_FOUND',
        message: 'Order not found',
      });
    }

    await this.status.transition(orderId, 'REFUND_INITIATED', {
      actorType: 'admin',
      actorId: adminId,
      note: note ?? 'Refund initiated by admin',
    });

    await this.prisma.auditLog.create({
      data: {
        adminId,
        action: 'INITIATE_REFUND',
        entityType: 'order',
        entityId: orderId,
        after: { note },
      },
    });

    return { data: { refundInitiated: true } };
  }

  async manualStatus(
    adminId: string,
    orderId: string,
    status: string,
    note: string,
  ) {
    await this.status.transition(orderId, status as never, {
      actorType: 'admin',
      actorId: adminId,
      note,
    });

    await this.prisma.auditLog.create({
      data: {
        adminId,
        action: 'MANUAL_STATUS',
        entityType: 'order',
        entityId: orderId,
        after: { status, note },
      },
    });

    return { data: { updated: true } };
  }

  async suspendPartner(
    adminId: string,
    partnerId: string,
    suspended: boolean,
    note?: string,
  ) {
    await this.requirePartner(partnerId);
    await this.prisma.partner.update({
      where: { id: partnerId },
      data: {
        isActive: !suspended,
        kycStatus: suspended ? 'SUSPENDED' : 'APPROVED',
      },
    });

    await this.prisma.auditLog.create({
      data: {
        adminId,
        action: suspended ? 'SUSPEND_PARTNER' : 'UNSUSPEND_PARTNER',
        entityType: 'partner',
        entityId: partnerId,
        after: { note },
      },
    });

    return { data: { suspended } };
  }

  async auditLogs(page = 1, limit = 50) {
    const take = Math.min(limit, 100);
    const skip = (page - 1) * take;
    const [logs, total] = await Promise.all([
      this.prisma.auditLog.findMany({
        orderBy: { createdAt: 'desc' },
        skip,
        take,
      }),
      this.prisma.auditLog.count(),
    ]);
    return { data: logs, meta: { page, limit: take, total } };
  }

  async listPartners() {
    const partners = await this.prisma.partner.findMany({
      orderBy: { createdAt: 'desc' },
      include: { city: { select: { name: true } } },
      take: 100,
    });
    return { data: partners };
  }

  async saveSetting(key: string, value: string) {
    await this.prisma.setting.upsert({
      where: { key },
      create: { key, value },
      update: { value },
    });
    return { data: { saved: true, key } };
  }

  private async requirePartner(partnerId: string) {
    const partner = await this.prisma.partner.findUnique({
      where: { id: partnerId },
    });
    if (!partner) {
      throw new NotFoundException({
        code: 'PARTNER_NOT_FOUND',
        message: 'Partner not found',
      });
    }
    return partner;
  }
}
