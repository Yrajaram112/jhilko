import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Resend } from 'resend';

interface OrderEmailData {
  orderNumber: string;
  recipientName: string;
  total: number;
  senderMessage: string | null;
  trackingUrl: string;
}

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);
  private readonly resend: Resend | null;
  private readonly from: string;

  constructor(private readonly config: ConfigService) {
    const key = this.config.get<string>('RESEND_API_KEY');
    this.resend = key ? new Resend(key) : null;
    this.from = this.config.get<string>('EMAIL_FROM') ?? 'orders@jhilko.com.np';
  }

  async sendPaymentReceipt(to: string, order: OrderEmailData) {
    const html = this.renderReceipt(order);
    const subject = `Jhilko order #${order.orderNumber} confirmed`;

    if (!this.resend) {
      this.logger.log(`[DEV EMAIL] ${to} — ${subject}`);
      return;
    }

    await this.resend.emails.send({
      from: this.from,
      to,
      subject,
      html,
    });
  }

  private renderReceipt(order: OrderEmailData) {
    const messageBlock = order.senderMessage
      ? `<p style="font-style:italic;border-left:3px solid #FF4D6D;padding-left:12px;">"${order.senderMessage}"</p>`
      : '';

    return `<!DOCTYPE html>
<html><body style="font-family:system-ui,sans-serif;color:#0A0A0B;max-width:560px;margin:0 auto;">
  <div style="background:linear-gradient(135deg,#FF4D6D,#FFB830);padding:24px;border-radius:16px 16px 0 0;">
    <h1 style="color:white;margin:0;">Jhilko 🎁</h1>
    <p style="color:rgba(255,255,255,0.9);margin:8px 0 0;">Send love anywhere in Nepal</p>
  </div>
  <div style="padding:24px;border:1px solid #eee;border-top:none;border-radius:0 0 16px 16px;">
    <h2>Order #${order.orderNumber} confirmed</h2>
    <p>Delivering to <strong>${order.recipientName}</strong></p>
    <p>Total: <strong>Rs. ${order.total.toLocaleString('en-NP')}</strong></p>
    ${messageBlock}
    <p><a href="${order.trackingUrl}" style="display:inline-block;background:#FF4D6D;color:white;padding:12px 24px;border-radius:999px;text-decoration:none;">Track your gift</a></p>
  </div>
</body></html>`;
  }
}
