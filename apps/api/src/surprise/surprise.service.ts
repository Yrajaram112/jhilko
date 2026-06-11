import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { SurpriseConfirmInput } from '@jhilko/shared';
import { PrismaService } from '../prisma/prisma.service';
import { SmsService } from '../notifications/sms.service';
import { SurpriseQueueService } from '../queues/surprise-queue.service';

@Injectable()
export class SurpriseService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly sms: SmsService,
    private readonly surpriseQueue: SurpriseQueueService,
  ) {}

  async getByToken(token: string) {
    const order = await this.prisma.order.findFirst({
      where: { surpriseToken: token, isSurprise: true },
      select: {
        id: true,
        orderNumber: true,
        recipientName: true,
        isSurprise: true,
        surpriseConfirmedAt: true,
        city: { select: { name: true } },
      },
    });

    if (!order) {
      throw new NotFoundException({
        code: 'ORDER_NOT_FOUND',
        message: 'Surprise link not found or expired',
      });
    }

    return { data: order };
  }

  async confirm(token: string, input: SurpriseConfirmInput) {
    const order = await this.prisma.order.findFirst({
      where: { surpriseToken: token, isSurprise: true },
    });

    if (!order) {
      throw new NotFoundException({
        code: 'ORDER_NOT_FOUND',
        message: 'Surprise link not found',
      });
    }

    if (order.surpriseConfirmedAt) {
      throw new BadRequestException({
        code: 'VALIDATION_ERROR',
        message: 'Address already confirmed',
      });
    }

    const updated = await this.prisma.order.update({
      where: { id: order.id },
      data: {
        recipientAddress: input.recipientAddress,
        recipientLat: input.recipientLat,
        recipientLng: input.recipientLng,
        recipientLandmark: input.recipientLandmark,
        surpriseConfirmedAt: new Date(),
      },
    });

    await this.sms.sendSurpriseConfirmed(order.senderPhone, order.orderNumber);
    await this.surpriseQueue.cancelFallback(order.id);

    return {
      data: {
        orderNumber: updated.orderNumber,
        confirmed: true,
      },
    };
  }
}
