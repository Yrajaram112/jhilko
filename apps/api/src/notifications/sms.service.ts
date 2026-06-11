import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class SmsService {
  private readonly logger = new Logger(SmsService.name);

  constructor(private readonly config: ConfigService) {}

  async sendOtp(phone: string, code: string): Promise<void> {
    const token = this.config.get<string>('SPARROW_SMS_TOKEN');
    const message = `Tapainko OTP: ${code}. 5 minute samma valid cha. — Jhilko`;

    if (!token) {
      this.logger.log(`[DEV OTP] ${phone} → ${code}`);
      return;
    }

    await this.send(phone, message);
  }

  async sendOrderPlaced(phone: string, orderNumber: string) {
    await this.send(
      phone,
      `Jhilko: Tapainko order #${orderNumber} place bhayo! Status herna: jhilko.com.np/orders`,
    );
  }

  async sendPaymentConfirmed(phone: string, orderNumber: string) {
    await this.send(
      phone,
      `Jhilko: Payment confirmed for order #${orderNumber}. Hamro partner le chittai process garnecha.`,
    );
  }

  async sendRecipientAlert(phone: string, name: string, orderNumber: string) {
    await this.send(
      phone,
      `${name}, tapainlai euta gift pathiyeko cha! 🎁 Order #${orderNumber} — Jhilko`,
    );
  }

  async sendSurpriseInvite(phone: string, link: string) {
    await this.send(
      phone,
      `Kasailai tapailai surprise pathayo! 🎁 Address confirm garna: ${link}`,
    );
  }

  async sendSurpriseConfirmed(senderPhone: string, orderNumber: string) {
    await this.send(
      senderPhone,
      `Jhilko: Recipient le address confirm garyo! ✅ Order #${orderNumber}`,
    );
  }

  async sendDeliveryOtp(phone: string, otp: string, orderNumber: string) {
    await this.send(
      phone,
      `Jhilko delivery OTP: ${otp}. Order #${orderNumber}. Partner lai yo code dinuhos.`,
    );
  }

  async sendDelivered(phone: string, orderNumber: string) {
    await this.send(phone, `Jhilko: Order #${orderNumber} deliver bhayo! 🎉`);
  }

  async sendPartnerKycResult(phone: string, approved: boolean, note?: string) {
    const msg = approved
      ? 'Jhilko: Tapainko partner KYC approve bhayo! Dashboard ma login garnuhos.'
      : `Jhilko: KYC reject bhayo.${note ? ` Karan: ${note}` : ''}`;
    await this.send(phone, msg);
  }

  async sendSurpriseFallback(senderPhone: string, orderNumber: string) {
    await this.send(
      senderPhone,
      `Jhilko: Surprise order #${orderNumber} — recipient le 6 ghanta ma address confirm garena. Tapainle address provide garna saknuhuncha.`,
    );
  }

  async sendMessage(phone: string, message: string) {
    await this.send(phone, message);
  }

  private async send(phone: string, message: string) {
    const token = this.config.get<string>('SPARROW_SMS_TOKEN');
    if (!token) {
      this.logger.log(`[DEV SMS] ${phone} → ${message}`);
      return;
    }

    await fetch('https://api.sparrowsms.com/v2/sms/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        token,
        from: 'Jhilko',
        to: phone.replace('+', ''),
        text: message,
      }),
    });
  }
}
