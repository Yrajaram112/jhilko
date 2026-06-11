import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Terms of Service — Jhilko',
  description: 'Terms governing use of the Jhilko gift delivery platform.',
};

export default function TermsPage() {
  return (
    <article className="mx-auto max-w-2xl px-4 py-10">
      <Link href="/" className="text-brand-primary">
        ← Back home
      </Link>
      <h1 className="mt-4 text-3xl font-bold">Terms of Service</h1>
      <p className="mt-2 text-text-muted">Last updated: June 2026</p>
      <div className="mt-6 space-y-4 text-sm leading-relaxed text-gray-700">
        <p>
          By using Jhilko you agree to these terms. Jhilko connects senders with vetted local partners
          who source and deliver gifts within the recipient&apos;s city.
        </p>
        <p>
          Prices are shown in NPR. Payment is held in escrow until delivery is confirmed. Refunds follow
          our delivery failure and dispute policy.
        </p>
        <p>
          Surprise deliveries require recipient address confirmation via SMS link. If the recipient does
          not respond within 6 hours, the sender may provide the address directly.
        </p>
        <p>Governing law: Nepal. Disputes: Kathmandu District Court.</p>
      </div>
    </article>
  );
}
