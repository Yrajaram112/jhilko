export interface PaymentInitiateResult {
  gateway: 'esewa' | 'khalti';
  esewa?: {
    url: string;
    params: Record<string, string | number>;
  };
  khalti?: {
    paymentUrl: string;
    pidx: string;
  };
}

export interface PaymentGatewayAdapter {
  initiate(order: {
    id: string;
    orderNumber: string;
    total: number;
    subtotal: number;
    deliveryFee: number;
    senderName: string;
    senderPhone: string;
    guestEmail?: string | null;
  }): PaymentInitiateResult | Promise<PaymentInitiateResult>;
}
