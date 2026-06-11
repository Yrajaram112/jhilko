'use client';

import { StatusTimeline } from '@/components/tracking/StatusTimeline';
import { apiGet, apiGetRaw } from '@/lib/api';
import { clearIdempotencyKey } from '@/lib/idempotency';
import { formatNpr } from '@/lib/utils';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';

interface OrderDetail {
  id: string;
  orderNumber: string;
  status: string;
  paymentStatus: string;
  paymentVerifiedAt: string | null;
  total: number;
}

export function SuccessClient() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get('orderId');
  const guestPhone =
    searchParams.get('phone') ??
    (typeof window !== 'undefined'
      ? sessionStorage.getItem('jhilko-guest-phone') ?? undefined
      : undefined);
  const pidx = searchParams.get('pidx');
  const [khaltiVerified, setKhaltiVerified] = useState(!pidx);

  useEffect(() => {
    clearIdempotencyKey();
    sessionStorage.setItem('jhilko-first-order', '1');
  }, []);

  useEffect(() => {
    if (!pidx || !orderId) return;
    void apiGetRaw('/payments/khalti/return', {
      pidx,
      purchase_order_id: orderId,
    }).then(() => setKhaltiVerified(true));
  }, [pidx, orderId]);

  const { data: order, isPending } = useQuery({
    queryKey: ['order', orderId],
    enabled: !!orderId && khaltiVerified,
    refetchInterval: (query) => {
      const status = (query.state.data as OrderDetail | undefined)?.paymentStatus;
      return status === 'CONFIRMED' ? false : 10_000;
    },
    queryFn: async () => {
      const res = await apiGet<OrderDetail>(`/orders/${orderId}`, {
        phone: guestPhone,
      });
      return res.data!;
    },
  });

  if (!orderId) {
    return (
      <div className="p-6 text-center">
        <p>Missing order reference.</p>
        <Link href="/orders" className="mt-4 text-brand-primary">
          View orders
        </Link>
      </div>
    );
  }

  if (isPending || !order) {
    return <div className="p-6 animate-pulse">Verifying payment...</div>;
  }

  const paid = order.paymentStatus === 'CONFIRMED';

  return (
    <div className="px-4 py-8">
      <div className="text-center">
        <p className="text-5xl">{paid ? '🎉' : '⏳'}</p>
        <h1 className="mt-4 text-2xl font-bold">
          {paid ? 'Payment confirmed!' : 'Payment processing'}
        </h1>
        <p className="mt-2 text-text-secondary">Order #{order.orderNumber}</p>
        <p className="mt-1 text-lg font-semibold text-brand-primary">
          {formatNpr(order.total)}
        </p>
      </div>

      <div className="mt-8 glass-card p-4">
        <StatusTimeline status={order.status} />
      </div>

      <Link
        href={`/orders/${order.id}`}
        className="mt-8 block w-full rounded-full bg-brand-primary py-3.5 text-center font-semibold text-white"
      >
        Track order
      </Link>
    </div>
  );
}
