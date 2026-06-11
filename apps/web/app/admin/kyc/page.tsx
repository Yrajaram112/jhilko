'use client';

import { apiGet, apiPost } from '@/lib/api';
import { useQuery, useQueryClient } from '@tanstack/react-query';

export default function AdminKycPage() {
  const queryClient = useQueryClient();

  const { data: kycQueue = [], isPending } = useQuery({
    queryKey: ['admin-kyc'],
    queryFn: async () => {
      const res = await apiGet<
        { id: string; name: string; phone: string; email: string | null; city: { name: string } }[]
      >('/admin/kyc/queue');
      return res.data ?? [];
    },
  });

  if (isPending) return <p className="text-sm text-text-muted">Loading KYC queue…</p>;

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold">KYC review queue</h2>
      <div className="overflow-x-auto rounded-xl bg-white shadow">
        <table className="w-full min-w-[640px] text-sm">
          <thead>
            <tr className="border-b bg-gray-50 text-left">
              <th className="p-3">Name</th>
              <th className="p-3">City</th>
              <th className="p-3">Phone</th>
              <th className="p-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {kycQueue.map((p) => (
              <tr key={p.id} className="border-b">
                <td className="p-3">{p.name}</td>
                <td className="p-3">{p.city.name}</td>
                <td className="p-3">{p.phone}</td>
                <td className="space-x-2 p-3">
                  <button
                    type="button"
                    className="text-green-600"
                    onClick={async () => {
                      await apiPost(`/admin/kyc/${p.id}/approve`, {});
                      void queryClient.invalidateQueries({ queryKey: ['admin-kyc'] });
                    }}
                  >
                    Approve
                  </button>
                  <button
                    type="button"
                    className="text-red-600"
                    onClick={async () => {
                      await apiPost(`/admin/kyc/${p.id}/reject`, { note: 'Documents unclear' });
                      void queryClient.invalidateQueries({ queryKey: ['admin-kyc'] });
                    }}
                  >
                    Reject
                  </button>
                  <button
                    type="button"
                    className="text-blue-600"
                    onClick={async () => {
                      const res = await apiGet<{ url: string }>(
                        `/admin/kyc/${p.id}/documents/citizenship_front`,
                      );
                      if (res.data?.url) window.open(res.data.url, '_blank');
                    }}
                  >
                    View ID
                  </button>
                </td>
              </tr>
            ))}
            {kycQueue.length === 0 && (
              <tr>
                <td colSpan={4} className="p-6 text-center text-text-muted">
                  No partners awaiting review
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
