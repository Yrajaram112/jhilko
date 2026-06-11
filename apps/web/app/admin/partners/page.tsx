'use client';

import { apiGet, apiPost } from '@/lib/api';
import { useQuery, useQueryClient } from '@tanstack/react-query';

export default function AdminPartnersPage() {
  const queryClient = useQueryClient();

  const { data: partners = [], isPending } = useQuery({
    queryKey: ['admin-partners'],
    queryFn: async () => {
      const res = await apiGet<
        {
          id: string;
          name: string;
          kycStatus: string;
          isActive: boolean;
          totalDeliveries: number;
          avgRating: number;
          successRate: number;
          city: { name: string };
        }[]
      >('/admin/partners');
      return res.data ?? [];
    },
  });

  if (isPending) return <p className="text-sm text-text-muted">Loading partners…</p>;

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold">Partners</h2>
      <div className="overflow-x-auto rounded-xl bg-white shadow">
        <table className="w-full min-w-[720px] text-sm">
          <thead>
            <tr className="border-b bg-gray-50 text-left">
              <th className="p-3">Name</th>
              <th className="p-3">City</th>
              <th className="p-3">KYC</th>
              <th className="p-3">Score</th>
              <th className="p-3">Active</th>
              <th className="p-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {partners.map((p) => {
              const score =
                p.successRate * 0.5 + (p.avgRating / 5) * 0.3 + Math.min(p.totalDeliveries / 50, 1) * 0.2;
              return (
                <tr key={p.id} className="border-b">
                  <td className="p-3">{p.name}</td>
                  <td className="p-3">{p.city.name}</td>
                  <td className="p-3">{p.kycStatus}</td>
                  <td className="p-3">{score.toFixed(2)}</td>
                  <td className="p-3">{p.isActive ? 'Yes' : 'No'}</td>
                  <td className="p-3">
                    <button
                      type="button"
                      className="text-red-600"
                      onClick={async () => {
                        await apiPost(`/admin/partners/${p.id}/suspend`, {
                          suspended: p.isActive,
                          note: 'Admin action',
                        });
                        void queryClient.invalidateQueries({ queryKey: ['admin-partners'] });
                      }}
                    >
                      {p.isActive ? 'Suspend' : 'Unsuspend'}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
