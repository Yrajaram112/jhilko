'use client';

import { LocationPicker } from '@/components/checkout/LocationPicker';
import { apiGet, apiPost } from '@/lib/api';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'motion/react';
import { useParams } from 'next/navigation';
import { useState } from 'react';

export default function SurprisePage() {
  const params = useParams();
  const token = params.token as string;
  const [address, setAddress] = useState('');
  const [landmark, setLandmark] = useState('');
  const [coords, setCoords] = useState<{ lat?: number; lng?: number }>({});
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const { data, isPending } = useQuery({
    queryKey: ['surprise', token],
    queryFn: async () => {
      const res = await apiGet<{
        orderNumber: string;
        recipientName: string;
        surpriseConfirmedAt: string | null;
        city: { name: string };
      }>(`/surprise/${token}`);
      return res.data!;
    },
  });

  async function confirm() {
    if (!address.trim()) {
      setError('Please enter your delivery address');
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await apiPost(`/surprise/${token}/confirm`, {
        recipientAddress: address,
        recipientLandmark: landmark || undefined,
        recipientLat: coords.lat,
        recipientLng: coords.lng,
      });
      setDone(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not confirm address');
    } finally {
      setSubmitting(false);
    }
  }

  if (isPending) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center p-6">
        <p className="animate-pulse text-text-muted">Loading surprise...</p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="p-6 text-center">
        <p className="text-4xl">🎁</p>
        <h1 className="mt-4 text-xl font-bold">Link not found</h1>
      </div>
    );
  }

  if (data.surpriseConfirmedAt || done) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex min-h-[70vh] flex-col items-center justify-center p-6 text-center"
      >
        <p className="text-5xl">✅</p>
        <h1 className="mt-4 text-2xl font-bold">Address confirmed!</h1>
        <p className="mt-2 text-text-secondary">
          Your surprise gift is on its way to {data.city.name}. 🎁
        </p>
      </motion.div>
    );
  }

  return (
    <div className="px-4 py-8">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <p className="text-5xl text-center">🎁</p>
        <h1 className="mt-4 text-center text-2xl font-bold">
          Someone sent you a surprise!
        </h1>
        <p className="mt-2 text-center text-text-secondary">
          Hi {data.recipientName}, confirm where we should deliver your gift in{' '}
          {data.city.name}.
        </p>
      </motion.div>

      <div className="mt-8">
        <LocationPicker
          address={address}
          landmark={landmark}
          lat={coords.lat}
          lng={coords.lng}
          onAddressChange={setAddress}
          onLandmarkChange={setLandmark}
          onCoordsChange={(lat, lng) => setCoords({ lat, lng })}
        />
      </div>

      {error && <p className="mt-4 text-sm text-red-600">{error}</p>}

      <button
        type="button"
        disabled={submitting}
        onClick={() => void confirm()}
        className="mt-8 w-full rounded-full bg-brand-primary py-4 font-semibold text-white disabled:opacity-60"
      >
        {submitting ? 'Confirming...' : 'Confirm my address'}
      </button>
    </div>
  );
}
