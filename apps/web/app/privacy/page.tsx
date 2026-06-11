import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Privacy Policy — Jhilko',
  description: 'How Jhilko collects, uses, and protects your personal data.',
};

export default function PrivacyPage() {
  return (
    <article className="mx-auto max-w-2xl px-4 py-10 prose prose-sm">
      <Link href="/" className="text-brand-primary no-underline">
        ← Back home
      </Link>
      <h1 className="mt-4 text-3xl font-bold">Privacy Policy</h1>
      <p className="text-text-muted">Last updated: June 2026</p>
      <p>
        Jhilko (&quot;we&quot;, &quot;us&quot;) operates a city-to-city gift delivery platform in Nepal. This
        policy explains what data we collect when you place an order, register as a partner, or contact
        support.
      </p>
      <h2>Data we collect</h2>
      <ul>
        <li>Phone number, name, and delivery address for order fulfillment</li>
        <li>Payment confirmation references from eSewa, Khalti, or COD — never card numbers</li>
        <li>Partner KYC documents stored securely on Cloudinary (authenticated access only)</li>
        <li>Device push tokens if you opt in to notifications</li>
      </ul>
      <h2>How we use data</h2>
      <p>
        We use your information solely to deliver gifts, coordinate with local partners, send order
        updates via SMS/push, and comply with Nepali law. We do not sell personal data.
      </p>
      <h2>Contact</h2>
      <p>
        Questions? Email{' '}
        <a href="mailto:privacy@jhilko.com.np">privacy@jhilko.com.np</a> or use our{' '}
        <Link href="/contact">contact form</Link>.
      </p>
    </article>
  );
}
