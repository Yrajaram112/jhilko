'use client';

import { motion } from 'motion/react';

const STATUS_PROGRESS: Record<string, number> = {
  PLACED: 10,
  PAYMENT_PENDING: 15,
  PAYMENT_CONFIRMED: 25,
  PARTNER_NOTIFIED: 35,
  PARTNER_ACCEPTED: 50,
  ITEMS_SOURCED: 65,
  OUT_FOR_DELIVERY: 85,
  DELIVERED: 100,
  DELIVERY_FAILED: 0,
};

export function DeliveryRing({
  progress,
  status,
}: {
  progress?: number;
  status: string;
}) {
  const pct = progress ?? STATUS_PROGRESS[status] ?? 20;
  const r = 44;
  const circ = 2 * Math.PI * r;
  const color =
    status === 'DELIVERED'
      ? '#1D9E75'
      : status === 'DELIVERY_FAILED'
        ? '#E24B4A'
        : '#FF4D6D';

  return (
    <div className="relative mx-auto flex h-28 w-28 items-center justify-center">
      <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full -rotate-90">
        <circle cx="50" cy="50" r={r} fill="none" stroke="#f3f4f6" strokeWidth="7" />
        <motion.circle
          cx="50"
          cy="50"
          r={r}
          fill="none"
          stroke={color}
          strokeWidth="7"
          strokeLinecap="round"
          strokeDasharray={circ}
          initial={{ strokeDashoffset: circ }}
          animate={{ strokeDashoffset: circ - (pct / 100) * circ }}
          transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
        />
      </svg>
      <span className="text-2xl">
        {status === 'DELIVERED' ? '✅' : status === 'OUT_FOR_DELIVERY' ? '🛵' : '🎁'}
      </span>
    </div>
  );
}
