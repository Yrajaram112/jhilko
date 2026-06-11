'use client';

import { api, apiGet, apiPost } from '@/lib/api';
import { formatNpr } from '@/lib/utils';
import { usePartnerGpsTracking } from '@/hooks/usePartnerGpsTracking';
import { usePartnerStore } from '@/stores/partnerStore';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import { useState } from 'react';

interface OrderCard {
  id: string;
  orderNumber: string;
  status: string;
  total: number;
  recipientName: string;
  recipientAddress: string | null;
  items: { quantity: number; product: { name: string } }[];
}

export default function PartnerDashboardPage() {
  const { partner, accessToken, login, logout } = usePartnerStore();
  const [email, setEmail] = useState('partner@jhilko.com.np');
  const [password, setPassword] = useState('Partner123!Jhilko');
  const [deliveryOtp, setDeliveryOtp] = useState('');
  const [activeOrderId, setActiveOrderId] = useState<string | null>(null);
  const queryClient = useQueryClient();

  const { data: feed, refetch } = useQuery({
    queryKey: ['partner-orders'],
    enabled: !!partner?.isActive,
    refetchInterval: 15_000,
    queryFn: async () => {
      const res = await apiGet<{
        available: OrderCard[];
        active: OrderCard[];
        isOnline: boolean;
      }>('/partners/orders');
      return res.data!;
    },
  });

  const deliveringId =
    feed?.active.find((o) => o.status === 'OUT_FOR_DELIVERY')?.id ?? null;
  usePartnerGpsTracking(deliveringId, !!deliveringId);

  const { data: earnings } = useQuery({
    queryKey: ['partner-earnings'],
    enabled: !!partner?.isActive,
    queryFn: async () => {
      const res = await apiGet<{
        payouts: { amount: number; status: string; paidAt: string | null }[];
        pending: { orderNumber: string; partnerPayout: number | null }[];
      }>('/partners/earnings');
      return res.data!;
    },
  });

  if (!partner) {
    return (
      <div className="mx-auto max-w-md px-4 py-12">
        <h1 className="text-2xl font-bold">Partner login</h1>
        <input
          className="mt-4 w-full rounded-2xl border px-4 py-3"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email"
        />
        <input
          type="password"
          className="mt-3 w-full rounded-2xl border px-4 py-3"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <button
          type="button"
          className="mt-4 w-full rounded-full bg-brand-primary py-3 text-white"
          onClick={() => void login(email, password)}
        >
          Login
        </button>
        <Link href="/partner/onboard" className="mt-4 block text-center text-brand-primary">
          New partner? Apply here
        </Link>
      </div>
    );
  }

  if (partner.kycStatus !== 'APPROVED' || !partner.isActive) {
    return (
      <div className="p-6 text-center">
        <p className="text-4xl">⏳</p>
        <h1 className="mt-4 text-xl font-bold">KYC {partner.kycStatus}</h1>
        <p className="mt-2 text-text-muted">We will notify you once approved.</p>
      </div>
    );
  }

  return (
    <div className="px-4 py-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold">Hi, {partner.name}</h1>
          <p className="text-sm text-text-muted">{partner.city.name}</p>
        </div>
        <button type="button" onClick={logout} className="text-sm text-text-muted">
          Logout
        </button>
      </div>

      <label className="mt-4 flex items-center gap-3 glass-card p-4">
        <input
          type="checkbox"
          checked={feed?.isOnline ?? false}
          onChange={(e) => void api.patch('/partners/online', { isOnline: e.target.checked })}
        />
        <span>Online — receive new orders</span>
      </label>

      <section className="mt-8">
        <h2 className="font-semibold">New orders</h2>
        <div className="mt-3 space-y-3">
          {feed?.available.map((o) => (
            <div key={o.id} className="glass-card p-4">
              <p className="font-semibold">#{o.orderNumber}</p>
              <p className="text-sm">{o.recipientName} — {formatNpr(o.total)}</p>
              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  className="flex-1 rounded-full bg-brand-primary py-2 text-sm text-white"
                  onClick={async () => {
                    await apiPost(`/partners/orders/${o.id}/accept`);
                    void refetch();
                    if ('vibrate' in navigator) navigator.vibrate([10, 50, 10]);
                  }}
                >
                  Accept
                </button>
                <button
                  type="button"
                  className="flex-1 rounded-full border py-2 text-sm"
                  onClick={async () => {
                    await apiPost(`/partners/orders/${o.id}/decline`);
                    void refetch();
                  }}
                >
                  Decline
                </button>
              </div>
            </div>
          ))}
          {!feed?.available.length && (
            <p className="text-sm text-text-muted">No new orders — stay online!</p>
          )}
        </div>
      </section>

      <section className="mt-8">
        <h2 className="font-semibold">Active deliveries</h2>
        <div className="mt-3 space-y-3">
          {feed?.active.map((o) => (
            <div key={o.id} className="glass-card p-4">
              <p className="font-semibold">#{o.orderNumber}</p>
              <p className="text-xs text-text-muted">{o.status.replace(/_/g, ' ')}</p>
              <p className="mt-1 text-sm">{o.recipientAddress ?? 'Surprise — address TBD'}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {o.status === 'PARTNER_ACCEPTED' && (
                  <button
                    type="button"
                    className="rounded-full bg-brand-primary px-4 py-2 text-sm text-white"
                    onClick={async () => {
                      await api.patch(`/partners/orders/${o.id}/status`, {
                        status: 'ITEMS_SOURCED',
                      });
                      void refetch();
                    }}
                  >
                    Items sourced
                  </button>
                )}
                {o.status === 'ITEMS_SOURCED' && (
                  <button
                    type="button"
                    className="rounded-full bg-brand-primary px-4 py-2 text-sm text-white"
                    onClick={async () => {
                      await api.patch(`/partners/orders/${o.id}/status`, {
                        status: 'OUT_FOR_DELIVERY',
                      });
                      void refetch();
                    }}
                  >
                    Out for delivery
                  </button>
                )}
                {o.status === 'OUT_FOR_DELIVERY' && (
                  <button
                    type="button"
                    className="rounded-full border px-4 py-2 text-sm"
                    onClick={() => setActiveOrderId(o.id)}
                  >
                    Complete delivery
                  </button>
                )}
              </div>
              {activeOrderId === o.id && (
                <div className="mt-4 space-y-2 border-t pt-4">
                  <input
                    placeholder="Recipient OTP (check their SMS)"
                    value={deliveryOtp}
                    onChange={(e) => setDeliveryOtp(e.target.value)}
                    className="w-full rounded-xl border px-3 py-2 text-sm"
                  />
                  <input
                    type="file"
                    accept="image/*"
                    capture="environment"
                    className="w-full text-sm"
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (!f || !accessToken) return;
                      const form = new FormData();
                      form.append('file', f);
                      const up = await api.post<{ success: boolean; data?: { publicId: string } }>(
                        '/upload/delivery-proof',
                        form,
                        {
                          headers: {
                            Authorization: `Bearer ${accessToken}`,
                            'Content-Type': 'multipart/form-data',
                          },
                        },
                      );
                      const proofId = up.data.data?.publicId;
                      if (!proofId) throw new Error('Upload failed');
                      await apiPost(`/partners/orders/${o.id}/deliver`, {
                        deliveryOtp,
                        deliveryProofPublicId: proofId,
                      });
                      setActiveOrderId(null);
                      setDeliveryOtp('');
                      void refetch();
                      void queryClient.invalidateQueries({ queryKey: ['partner-earnings'] });
                    }}
                  />
                  <p className="text-xs text-text-muted">Select photo to submit delivery proof + OTP</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      <section className="mt-8">
        <h2 className="font-semibold">Earnings</h2>
        <div className="mt-3 glass-card p-4 text-sm">
          <p className="font-medium">Pending release</p>
          {earnings?.pending.map((p) => (
            <p key={p.orderNumber} className="text-text-muted">
              #{p.orderNumber} — {formatNpr(p.partnerPayout ?? 0)}
            </p>
          ))}
          <p className="mt-4 font-medium">Payout history</p>
          {earnings?.payouts.map((p, i) => (
            <p key={i} className="text-text-muted">
              {formatNpr(p.amount)} — {p.status}
            </p>
          ))}
        </div>
      </section>
    </div>
  );
}
