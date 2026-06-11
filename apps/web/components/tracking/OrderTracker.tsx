'use client';

import { DeliveryRing } from '@/components/tracking/DeliveryRing';
import { LiveMap } from '@/components/tracking/LiveMap';
import { PartnerCard } from '@/components/tracking/PartnerCard';
import { StatusTimeline } from '@/components/tracking/StatusTimeline';
import { formatNpr } from '@/lib/utils';
import { useOrderTracking } from '@/hooks/useOrderTracking';

interface OrderDetail {
  id: string;
  orderNumber: string;
  status: string;
  total: number;
  subtotal: number;
  deliveryFee: number;
  recipientName: string;
  city: { name: string };
  items: { quantity: number; product: { name: string } }[];
}

export function OrderTracker({
  order,
  guestPhone,
}: {
  order: OrderDetail;
  guestPhone?: string;
}) {
  const { location, etaMinutes, partner, recipient, connected } = useOrderTracking(
    order.id,
    guestPhone,
  );

  const showMap =
    order.status === 'OUT_FOR_DELIVERY' ||
    order.status === 'DELIVERED' ||
    !!location;

  return (
    <div className="space-y-6">
      <div className="text-center">
        <DeliveryRing status={order.status} />
        {etaMinutes != null && order.status === 'OUT_FOR_DELIVERY' && (
          <p className="mt-2 text-sm font-medium text-brand-primary">
            ETA ~{etaMinutes} min
          </p>
        )}
        <p className="mt-1 text-xs text-text-muted">
          {connected ? '● Live tracking' : '○ Polling for updates'}
        </p>
      </div>

      {showMap && (
        <LiveMap partnerLocation={location} recipientLocation={recipient} />
      )}

      {partner && (
        <PartnerCard
          name={partner.name}
          profilePhoto={partner.profilePhoto}
          avgRating={partner.avgRating}
          maskedPhone={partner.maskedPhone}
        />
      )}

      <div className="glass-card p-4">
        <StatusTimeline status={order.status} />
      </div>

      <div className="glass-card space-y-2 p-4 text-sm">
        <div className="flex justify-between">
          <span>Subtotal</span>
          <span>{formatNpr(order.subtotal)}</span>
        </div>
        <div className="flex justify-between">
          <span>Delivery</span>
          <span>{formatNpr(order.deliveryFee)}</span>
        </div>
        <div className="flex justify-between font-semibold">
          <span>Total</span>
          <span className="text-brand-primary">{formatNpr(order.total)}</span>
        </div>
      </div>

      <div>
        <h2 className="font-semibold">Items</h2>
        <ul className="mt-2 space-y-2">
          {order.items.map((item, i) => (
            <li key={i} className="text-sm text-text-secondary">
              {item.quantity}× {item.product.name}
            </li>
          ))}
        </ul>
        <p className="mt-4 text-sm">
          Delivering to <strong>{order.recipientName}</strong> · {order.city.name}
        </p>
      </div>
    </div>
  );
}
