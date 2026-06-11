'use client';

import { OtpSheet } from '@/components/auth/OtpSheet';
import { apiGet } from '@/lib/api';
import { formatNpr } from '@/lib/utils';
import { useAuthStore } from '@/stores/authStore';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { useState } from 'react';

interface OrderSummary {
  id: string;
  orderNumber: string;
  status: string;
  total: number;
  createdAt: string;
  city: { name: string };
}

export default function OrdersPage() {
  const { user } = useAuthStore();
  const [otpOpen, setOtpOpen] = useState(false);

  const { data: orders, isPending } = useQuery({
    queryKey: ['orders'],
    enabled: !!user,
    queryFn: async () => {
      const res = await apiGet<OrderSummary[]>('/orders');
      return res.data ?? [];
    },
  });

  if (!user) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center p-6 text-center">
        <p className="text-4xl">📦</p>
        <h1 className="mt-4 text-xl font-bold">Sign in to view orders</h1>
        <button
          type="button"
          onClick={() => setOtpOpen(true)}
          className="mt-6 rounded-full bg-brand-primary px-6 py-3 font-semibold text-white"
        >
          Login with OTP
        </button>
        <OtpSheet open={otpOpen} onClose={() => setOtpOpen(false)} />
      </div>
    );
  }

  if (isPending) {
    return <div className="p-6 animate-pulse">Loading orders...</div>;
  }

  if (!orders?.length) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center p-6 text-center">
        <p className="text-4xl">📦</p>
        <h1 className="mt-4 text-xl font-bold">No orders yet</h1>
        <Link href="/products" className="mt-6 text-brand-primary">
          Send your first gift
        </Link>
      </div>
    );
  }

  return (
    <div className="px-4 py-6">
      <h1 className="text-2xl font-bold">Your orders</h1>
      <ul className="mt-6 space-y-3">
        {orders.map((order) => (
          <li key={order.id}>
            <Link
              href={`/orders/${order.id}`}
              className="glass-card block p-4"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-semibold">#{order.orderNumber}</p>
                  <p className="text-sm text-text-muted">{order.city.name}</p>
                </div>
                <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium">
                  {order.status.replace(/_/g, ' ')}
                </span>
              </div>
              <p className="mt-2 font-medium text-brand-primary">
                {formatNpr(order.total)}
              </p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
