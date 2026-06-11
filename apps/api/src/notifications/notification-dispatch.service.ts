import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NOTIFICATION_EVENTS, type NotificationEvent } from '@jhilko/shared';
import { PrismaService } from '../prisma/prisma.service';
import { EmailService } from './email.service';
import { PushService } from './push.service';
import { SmsService } from './sms.service';

export interface NotificationJob {
  event: NotificationEvent;
  orderId: string;
}

@Injectable()
export class NotificationDispatchService {
  private readonly logger = new Logger(NotificationDispatchService.name);
  private readonly appUrl: string;

  constructor(
    private readonly prisma: PrismaService,
    private readonly sms: SmsService,
    private readonly push: PushService,
    private readonly email: EmailService,
    config: ConfigService,
  ) {
    this.appUrl = config.get('NEXT_PUBLIC_APP_URL') ?? 'http://localhost:3000';
  }

  async dispatch(job: NotificationJob) {
    const order = await this.prisma.order.findUnique({
      where: { id: job.orderId },
      include: {
        user: { select: { id: true, email: true } },
        partner: { select: { name: true, phone: true } },
        city: { select: { id: true } },
      },
    });

    if (!order) {
      this.logger.warn(`Notification skipped — order ${job.orderId} not found`);
      return;
    }

    const trackingUrl = `${this.appUrl}/orders/${order.id}`;

    switch (job.event) {
      case NOTIFICATION_EVENTS.ORDER_PLACED:
        await this.sms.sendOrderPlaced(order.senderPhone, order.orderNumber);
        await this.record(
          order,
          'order_placed',
          'Order confirmed',
          `Order #${order.orderNumber} placed`,
        );
        break;

      case NOTIFICATION_EVENTS.PAYMENT_CONFIRMED:
        await this.sms.sendPaymentConfirmed(
          order.senderPhone,
          order.orderNumber,
        );
        if (!order.isSurprise) {
          await this.sms.sendRecipientAlert(
            order.recipientPhone,
            order.recipientName,
            order.orderNumber,
          );
        }
        if (order.user?.email) {
          await this.email.sendPaymentReceipt(order.user.email, {
            orderNumber: order.orderNumber,
            recipientName: order.recipientName,
            total: order.total,
            senderMessage: order.senderMessage,
            trackingUrl,
          });
        }
        await this.push.sendToUser(order.userId, {
          title: 'Payment confirmed',
          body: `Order #${order.orderNumber} is being prepared.`,
          data: { orderId: order.id, action: 'VIEW_TRACKING' },
        });
        await this.record(
          order,
          'payment_confirmed',
          'Payment confirmed',
          `Order #${order.orderNumber} paid`,
        );
        break;

      case NOTIFICATION_EVENTS.PARTNER_ACCEPTED:
        await this.sms.sendMessage(
          order.senderPhone,
          `Jhilko: Partner accepted order #${order.orderNumber}. Delivery soon!`,
        );
        await this.push.sendToUser(order.userId, {
          title: 'Partner accepted',
          body: `${order.partner?.name ?? 'Your partner'} will deliver soon.`,
          data: { orderId: order.id, action: 'VIEW_TRACKING' },
        });
        await this.record(
          order,
          'partner_accepted',
          'Partner accepted',
          `Order #${order.orderNumber} accepted`,
        );
        break;

      case NOTIFICATION_EVENTS.OUT_FOR_DELIVERY:
        await this.sms.sendMessage(
          order.senderPhone,
          `Jhilko: Order #${order.orderNumber} is OUT FOR DELIVERY! Track: ${trackingUrl}`,
        );
        await this.sms.sendMessage(
          order.recipientPhone,
          `Jhilko: Someone sent you a gift! Delivery arriving soon. Order #${order.orderNumber}`,
        );
        await this.push.sendToUser(order.userId, {
          title: 'Delivery on the way! 🛵',
          body: `Order #${order.orderNumber} is heading to ${order.recipientName}`,
          data: { orderId: order.id, action: 'VIEW_TRACKING' },
        });
        await this.record(
          order,
          'out_for_delivery',
          'Out for delivery',
          `Order #${order.orderNumber} en route`,
        );
        break;

      case NOTIFICATION_EVENTS.DELIVERED:
        await this.sms.sendDelivered(order.senderPhone, order.orderNumber);
        await this.push.sendToUser(order.userId, {
          title: 'Delivered! 🎉',
          body: `Order #${order.orderNumber} was delivered successfully.`,
          data: { orderId: order.id, action: 'VIEW_TRACKING' },
        });
        await this.record(
          order,
          'delivered',
          'Delivered',
          `Order #${order.orderNumber} delivered`,
        );
        break;

      case NOTIFICATION_EVENTS.PARTNER_NOTIFIED: {
        const partners = await this.prisma.partner.findMany({
          where: {
            cityId: order.city.id,
            isActive: true,
            isOnline: true,
          },
          select: { phone: true },
        });
        for (const p of partners) {
          await this.sms.sendMessage(
            p.phone,
            `Jhilko: New order in your city! #${order.orderNumber} — check your dashboard.`,
          );
        }
        break;
      }
    }
  }

  private async record(
    order: { id: string; userId: string | null; partnerId: string | null },
    type: string,
    title: string,
    body: string,
  ) {
    await this.prisma.notification.create({
      data: {
        userId: order.userId,
        partnerId: order.partnerId,
        type,
        title,
        body,
        sentVia: ['sms', 'push'],
        data: { orderId: order.id },
      },
    });
  }
}
