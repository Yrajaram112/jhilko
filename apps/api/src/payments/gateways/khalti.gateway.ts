import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type {
  PaymentGatewayAdapter,
  PaymentInitiateResult,
} from '../payment-gateway.interface';

@Injectable()
export class KhaltiGateway implements PaymentGatewayAdapter {
  constructor(private readonly config: ConfigService) {}

  async initiate(order: {
    id: string;
    orderNumber: string;
    total: number;
    senderName: string;
    senderPhone: string;
    guestEmail?: string | null;
  }): Promise<PaymentInitiateResult> {
    const appUrl =
      this.config.get<string>('NEXT_PUBLIC_APP_URL') ?? 'http://localhost:3000';
    const isProd = this.config.get<string>('NODE_ENV') === 'production';
    const baseUrl = isProd ? 'https://khalti.com' : 'https://a.khalti.com';

    const res = await fetch(`${baseUrl}/api/v2/epayment/initiate/`, {
      method: 'POST',
      headers: {
        Authorization: `Key ${this.config.getOrThrow<string>('KHALTI_SECRET_KEY')}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        return_url: `${appUrl}/checkout/success?orderId=${order.id}`,
        website_url: appUrl,
        amount: order.total * 100,
        purchase_order_id: order.id,
        purchase_order_name: `Jhilko Order #${order.orderNumber}`,
        customer_info: {
          name: order.senderName,
          email: order.guestEmail ?? 'guest@jhilko.com.np',
          phone: order.senderPhone,
        } as const,
      }),
    });

    const data = (await res.json()) as {
      payment_url?: string;
      pidx?: string;
      detail?: string;
    };

    if (!res.ok || !data.payment_url || !data.pidx) {
      throw new Error(data.detail ?? 'Khalti initiation failed');
    }

    return {
      gateway: 'khalti',
      khalti: { paymentUrl: data.payment_url, pidx: data.pidx },
    };
  }

  async lookup(pidx: string) {
    const isProd = this.config.get<string>('NODE_ENV') === 'production';
    const baseUrl = isProd ? 'https://khalti.com' : 'https://a.khalti.com';

    const res = await fetch(`${baseUrl}/api/v2/epayment/lookup/`, {
      method: 'POST',
      headers: {
        Authorization: `Key ${this.config.getOrThrow<string>('KHALTI_SECRET_KEY')}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ pidx }),
    });

    return res.json() as Promise<{
      status: string;
      transaction_id?: string;
      total_amount?: number;
      purchase_order_id?: string;
    }>;
  }
}
