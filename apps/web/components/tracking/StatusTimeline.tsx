'use client';

import { motion } from 'motion/react';

const STEPS = [
  { key: 'PLACED', label: 'Order placed' },
  { key: 'PAYMENT_CONFIRMED', label: 'Payment confirmed' },
  { key: 'PARTNER_NOTIFIED', label: 'Partner notified' },
  { key: 'PARTNER_ACCEPTED', label: 'Partner accepted' },
  { key: 'OUT_FOR_DELIVERY', label: 'Out for delivery' },
  { key: 'DELIVERED', label: 'Delivered' },
] as const;

const STATUS_ORDER = STEPS.map((s) => s.key);

export function StatusTimeline({ status }: { status: string }) {
  const currentIdx = STATUS_ORDER.indexOf(status as (typeof STATUS_ORDER)[number]);

  return (
    <ol className="space-y-4">
      {STEPS.map((step, idx) => {
        const done = currentIdx >= idx && currentIdx !== -1;
        const active = STATUS_ORDER[currentIdx] === step.key;
        return (
          <motion.li
            key={step.key}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: idx * 0.06 }}
            className="flex items-center gap-3"
          >
            <span
              className={`flex h-8 w-8 items-center justify-center rounded-full text-sm ${
                done
                  ? 'bg-brand-primary text-white'
                  : 'border border-gray-200 text-text-muted'
              } ${active ? 'ring-2 ring-brand-primary/30' : ''}`}
            >
              {done ? '✓' : idx + 1}
            </span>
            <span className={done ? 'font-medium' : 'text-text-muted'}>{step.label}</span>
          </motion.li>
        );
      })}
    </ol>
  );
}
