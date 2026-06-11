'use client';

import { OrderTracker } from '@/components/tracking/OrderTracker';
import { PushPrompt } from '@/components/pwa/PushPrompt';
import { apiGet } from '@/lib/api';
import { useQuery } from '@tanstack/react-query';
import { useParams, useSearchParams } from 'next/navigation';

interface OrderDetail {
  id: string;
  orderNumber: string;
  status: string;
  paymentStatus: string;
  total: number;
  subtotal: number;
  deliveryFee: number;
  recipientName: string;
  city: { name: string };
  items: { quantity: number; product: { name: string } }[];
}

export default function OrderDetailPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const id = params.id as string;
  const guestPhone =
    searchParams.get('phone') ??
    (typeof window !== 'undefined'
      ? sessionStorage.getItem('jhilko-guest-phone') ?? undefined
      : undefined);

  const { data: order, isPending } = useQuery({
    queryKey: ['order', id, guestPhone],
    refetchInterval: 30_000,
    queryFn: async () => {
      const res = await apiGet<OrderDetail>(`/orders/${id}`, {
        phone: guestPhone,
      });
      return res.data!;
    },
  });

  if (isPending || !order) {
    return <div className="p-6 animate-pulse">Loading order...</div>;
  }

  return (
    <div className="px-4 py-6">
      <h1 className="text-2xl font-bold">Order #{order.orderNumber}</h1>
      <div className="mt-6">
        <PushPrompt />
        <OrderTracker order={order} guestPhone={guestPhone} />
      </div>
    </div>
  );
}
