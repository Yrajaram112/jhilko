export const NOTIFICATION_EVENTS = {
  ORDER_PLACED: 'order_placed',
  PAYMENT_CONFIRMED: 'payment_confirmed',
  PARTNER_ACCEPTED: 'partner_accepted',
  OUT_FOR_DELIVERY: 'out_for_delivery',
  DELIVERED: 'delivered',
  PARTNER_NOTIFIED: 'partner_notified',
} as const;

export type NotificationEvent =
  (typeof NOTIFICATION_EVENTS)[keyof typeof NOTIFICATION_EVENTS];
