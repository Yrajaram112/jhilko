'use client';

import { apiGet, apiPost } from '@/lib/api';
import { formatNpr } from '@/lib/utils';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';

export default function AdminOrdersPage() {
  const [statusFilter, setStatusFilter] = useState('');

  const { data: orders = [], isPending, refetch } = useQuery({
    queryKey: ['admin-orders', statusFilter],
    queryFn: async () => {
      const qs = statusFilter ? `?status=${statusFilter}` : '';
      const res = await apiGet<
        {
          id: string;
          orderNumber: string;
          status: string;
          total: number;
          paymentStatus: string;
          city: { name: string };
          partner: { name: string } | null;
          payment: { gateway: string; status: string } | null;
        }[]
      >(`/admin/orders${qs}`);
      return res.data ?? [];
    },
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-bold">Orders</h2>
        <select
          className="rounded-lg border px-3 py-2 text-sm"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="">All statuses</option>
          <option value="PLACED">Placed</option>
          <option value="PAYMENT_CONFIRMED">Paid</option>
          <option value="OUT_FOR_DELIVERY">Out for delivery</option>
          <option value="DELIVERED">Delivered</option>
          <option value="DELIVERY_FAILED">Failed</option>
        </select>
      </div>

      {isPending ? (
        <p className="text-sm text-text-muted">Loading orders…</p>
      ) : (
        <div className="overflow-x-auto rounded-xl bg-white shadow">
          <table className="w-full min-w-[800px] text-sm">
            <thead>
              <tr className="border-b bg-gray-50 text-left">
                <th className="p-3">Order</th>
                <th className="p-3">Status</th>
                <th className="p-3">Payment</th>
                <th className="p-3">City</th>
                <th className="p-3">Total</th>
                <th className="p-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id} className="border-b">
                  <td className="p-3">#{o.orderNumber}</td>
                  <td className="p-3">{o.status}</td>
                  <td className="p-3">
                    {o.payment?.gateway ?? '—'} ({o.paymentStatus})
                  </td>
                  <td className="p-3">{o.city.name}</td>
                  <td className="p-3">{formatNpr(o.total)}</td>
                  <td className="space-x-2 p-3">
                    <button
                      type="button"
                      className="text-orange-600"
                      onClick={async () => {
                        await apiPost(`/admin/orders/${o.id}/refund`, { note: 'Customer request' });
                        void refetch();
                      }}
                    >
                      Refund
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
