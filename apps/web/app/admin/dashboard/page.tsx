'use client';

import { AnimatedNumber } from '@/components/ui/AnimatedNumber';
import { apiGet } from '@/lib/api';
import { formatNpr } from '@/lib/utils';
import { useQuery } from '@tanstack/react-query';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

interface DashboardData {
  orders: { today: number; week: number; month: number };
  revenue: { today: number; week: number; month: number };
  pendingKyc: number;
  failedDeliveries: number;
  topProducts: { name: string; quantity: number }[];
  ordersByCity: { name: string; count: number }[];
}

function KpiCard({ label, value, money }: { label: string; value: number; money?: boolean }) {
  return (
    <div className="glass-card p-4">
      <p className="text-sm text-text-muted">{label}</p>
      <p className="mt-2 text-2xl font-bold text-brand-primary">
        {money ? formatNpr(value) : <AnimatedNumber value={value} />}
      </p>
    </div>
  );
}

export default function AdminDashboardPage() {
  const { data, isPending } = useQuery({
    queryKey: ['admin-dashboard'],
    queryFn: async () => {
      const res = await apiGet<DashboardData>('/admin/dashboard');
      return res.data!;
    },
  });

  if (isPending || !data) {
    return <p className="text-sm text-text-muted">Loading dashboard…</p>;
  }

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold">Dashboard</h2>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard label="Orders today" value={data.orders.today} />
        <KpiCard label="Orders this week" value={data.orders.week} />
        <KpiCard label="Revenue today" value={data.revenue.today} money />
        <KpiCard label="Revenue this month" value={data.revenue.month} money />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="glass-card p-4">
          <p className="font-medium">Pending KYC</p>
          <p className="mt-2 text-3xl font-bold text-brand-accent">
            <AnimatedNumber value={data.pendingKyc} />
          </p>
        </div>
        <div className="glass-card p-4">
          <p className="font-medium">Failed deliveries (action needed)</p>
          <p className="mt-2 text-3xl font-bold text-red-500">
            <AnimatedNumber value={data.failedDeliveries} />
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="glass-card p-4">
          <h3 className="mb-4 font-semibold">Orders by city (30d)</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.ordersByCity}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="count" fill="#FF4D6D" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-card p-4">
          <h3 className="mb-4 font-semibold">Top products (30d)</h3>
          <ul className="space-y-2">
            {data.topProducts.map((p) => (
              <li key={p.name} className="flex justify-between text-sm">
                <span>{p.name}</span>
                <span className="font-medium">{p.quantity} sold</span>
              </li>
            ))}
            {data.topProducts.length === 0 && (
              <li className="text-sm text-text-muted">No orders yet</li>
            )}
          </ul>
        </div>
      </div>
    </div>
  );
}
