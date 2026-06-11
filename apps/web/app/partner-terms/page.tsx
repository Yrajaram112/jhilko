import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Partner Terms — Jhilko',
  description: 'Terms for Jhilko delivery partners.',
};

export default function PartnerTermsPage() {
  return (
    <article className="mx-auto max-w-2xl px-4 py-10">
      <Link href="/become-partner" className="text-brand-primary">
        ← Become a partner
      </Link>
      <h1 className="mt-4 text-3xl font-bold">Partner Agreement Summary</h1>
      <div className="mt-6 space-y-4 text-sm leading-relaxed text-gray-700">
        <p>Partners must complete KYC, maintain professional conduct, and upload delivery photo proof.</p>
        <p>Payouts are released after delivery confirmation and a 2-hour dispute window.</p>
        <p>Partners may not solicit Jhilko customers for off-platform transactions.</p>
        <p>Repeated failed deliveries or ratings below 2.0 may result in suspension.</p>
        <p>
          Full agreement is presented during onboarding. Questions:{' '}
          <a href="mailto:partners@jhilko.com.np">partners@jhilko.com.np</a>
        </p>
      </div>
    </article>
  );
}
