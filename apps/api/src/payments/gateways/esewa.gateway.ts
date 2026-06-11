import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createHmac } from 'crypto';
import type {
  PaymentGatewayAdapter,
  PaymentInitiateResult,
} from '../payment-gateway.interface';

@Injectable()
export class EsewaGateway implements PaymentGatewayAdapter {
  constructor(private readonly config: ConfigService) {}

  initiate(order: {
    id: string;
    total: number;
    subtotal: number;
    deliveryFee: number;
  }): PaymentInitiateResult {
    const merchantId = this.config.getOrThrow<string>('ESEWA_MERCHANT_ID');
    const appUrl =
      this.config.get<string>('NEXT_PUBLIC_APP_URL') ?? 'http://localhost:3000';
    const isProd = this.config.get<string>('NODE_ENV') === 'production';

    const params = {
      amount: order.subtotal,
      tax_amount: 0,
      total_amount: order.total,
      transaction_uuid: order.id,
      product_code: merchantId,
      product_service_charge: 0,
      product_delivery_charge: order.deliveryFee,
      success_url: `${appUrl}/checkout/success?orderId=${order.id}`,
      failure_url: `${appUrl}/checkout/failed?orderId=${order.id}`,
    };

    const signedFieldNames = 'total_amount,transaction_uuid,product_code';
    const message = `${signedFieldNames
      .split(',')
      .map((f) => `${f}=${params[f as keyof typeof params]}`)
      .join(',')}`;
    const signature = createHmac(
      'sha256',
      this.config.getOrThrow<string>('ESEWA_SECRET_KEY'),
    )
      .update(message)
      .digest('base64');

    return {
      gateway: 'esewa',
      esewa: {
        url: isProd
          ? 'https://epay.esewa.com.np/api/epay/main/v2/form'
          : 'https://rc-epay.esewa.com.np/api/epay/main/v2/form',
        params: {
          ...params,
          signed_field_names: signedFieldNames,
          signature,
        },
      },
    };
  }

  verifyCallback(decoded: Record<string, string>): boolean {
    const signedFields = decoded.signed_field_names?.split(',') ?? [];
    const message = signedFields.map((f) => `${f}=${decoded[f]}`).join(',');
    const expected = createHmac(
      'sha256',
      this.config.getOrThrow<string>('ESEWA_SECRET_KEY'),
    )
      .update(message)
      .digest('base64');
    return expected === decoded.signature;
  }
}
