'use client';

import { apiGet } from '@/lib/api';
import { useQuery } from '@tanstack/react-query';

export default function AdminSettingsPage() {
  const { data: rates, isPending } = useQuery({
    queryKey: ['admin-rates'],
    queryFn: async () => {
      const res = await apiGet<Record<string, number>>('/admin/settings/exchange-rates');
      return res.data ?? { NPR: 1 };
    },
  });

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold">Settings</h2>
      <div className="glass-card p-4">
        <h3 className="font-medium">Exchange rates (display only — settlement in NPR)</h3>
        {isPending ? (
          <p className="mt-2 text-sm text-text-muted">Loading…</p>
        ) : (
          <ul className="mt-3 space-y-1 text-sm">
            {Object.entries(rates ?? {})
              .filter(([key]) => key !== 'updatedAt')
              .map(([currency, rate]) => (
                <li key={currency} className="flex justify-between">
                  <span>{currency}</span>
                  <span>Rs. {rate} / 1 {currency}</span>
                </li>
              ))}
          </ul>
        )}
      </div>
      <p className="text-sm text-text-muted">
        Commission rates and broadcast notifications are configured via API. Use the finance dashboard
        for payout reconciliation.
      </p>
    </div>
  );
}
