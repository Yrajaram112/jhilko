'use client';

import { apiGet, apiPost } from '@/lib/api';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';

export default function AdminPromosPage() {
  const queryClient = useQueryClient();
  const [code, setCode] = useState('DASHAIN10');
  const [discountValue, setDiscountValue] = useState('10');

  const { data: promos = [], isPending } = useQuery({
    queryKey: ['admin-promos'],
    queryFn: async () => {
      const res = await apiGet<
        {
          id: string;
          code: string;
          discountType: string;
          discountValue: number;
          usedCount: number;
          usageLimit: number | null;
          isActive: boolean;
        }[]
      >('/admin/promos');
      return res.data ?? [];
    },
  });

  async function createPromo() {
    const now = new Date();
    const until = new Date(now);
    until.setMonth(until.getMonth() + 3);
    await apiPost('/admin/promos', {
      code,
      discountType: 'PERCENT',
      discountValue: Number(discountValue),
      validFrom: now.toISOString(),
      validUntil: until.toISOString(),
      isActive: true,
      applicableCities: [],
    });
    void queryClient.invalidateQueries({ queryKey: ['admin-promos'] });
  }

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold">Promo codes</h2>

      <div className="glass-card space-y-3 p-4">
        <h3 className="font-medium">Create promo</h3>
        <div className="flex flex-wrap gap-2">
          <input
            className="rounded-lg border px-3 py-2 text-sm"
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder="CODE"
          />
          <input
            className="w-24 rounded-lg border px-3 py-2 text-sm"
            value={discountValue}
            onChange={(e) => setDiscountValue(e.target.value)}
            placeholder="% off"
          />
          <button
            type="button"
            className="rounded-full bg-brand-primary px-4 py-2 text-sm text-white"
            onClick={() => void createPromo()}
          >
            Create
          </button>
        </div>
      </div>

      {isPending ? (
        <p className="text-sm text-text-muted">Loading…</p>
      ) : (
        <div className="overflow-x-auto rounded-xl bg-white shadow">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-gray-50 text-left">
                <th className="p-3">Code</th>
                <th className="p-3">Discount</th>
                <th className="p-3">Used</th>
                <th className="p-3">Active</th>
              </tr>
            </thead>
            <tbody>
              {promos.map((p) => (
                <tr key={p.id} className="border-b">
                  <td className="p-3 font-mono">{p.code}</td>
                  <td className="p-3">
                    {p.discountType === 'PERCENT' ? `${p.discountValue}%` : `Rs. ${p.discountValue}`}
                  </td>
                  <td className="p-3">
                    {p.usedCount}
                    {p.usageLimit ? ` / ${p.usageLimit}` : ''}
                  </td>
                  <td className="p-3">{p.isActive ? 'Yes' : 'No'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
