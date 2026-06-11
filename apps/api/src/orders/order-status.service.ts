import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { isValidOrderTransition, type OrderStatus } from '@jhilko/shared';
import type { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class OrderStatusService {
  constructor(private readonly prisma: PrismaService) {}

  async transition(
    orderId: string,
    toStatus: OrderStatus,
    options?: {
      note?: string;
      actorType?: string;
      actorId?: string;
      metadata?: Record<string, unknown>;
    },
  ) {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      select: { id: true, status: true },
    });

    if (!order) {
      throw new NotFoundException({
        code: 'ORDER_NOT_FOUND',
        message: 'Order not found',
      });
    }

    const fromStatus = order.status;
    if (!isValidOrderTransition(fromStatus, toStatus)) {
      throw new BadRequestException({
        code: 'ORDER_INVALID_TRANSITION',
        message: `Cannot transition from ${fromStatus} to ${toStatus}`,
      });
    }

    return this.prisma.$transaction(async (tx) => {
      const updated = await tx.order.update({
        where: { id: orderId },
        data: { status: toStatus },
      });

      await tx.orderStatusEvent.create({
        data: {
          orderId,
          status: toStatus,
          note: options?.note,
          actorType: options?.actorType ?? 'system',
          actorId: options?.actorId,
          metadata: options?.metadata as Prisma.InputJsonValue | undefined,
        },
      });

      return updated;
    });
  }
}
