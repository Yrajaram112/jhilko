import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'About — Jhilko',
  description: 'Send love anywhere in Nepal. City-to-city gift delivery with local partners.',
};

export default function AboutPage() {
  return (
    <article className="mx-auto max-w-2xl px-4 py-10">
      <Link href="/" className="text-brand-primary">
        ← Home
      </Link>
      <h1 className="mt-4 text-3xl font-bold">About Jhilko</h1>
      <p className="mt-4 text-lg text-gray-700">
        Jhilko (झिल्को — &quot;spark&quot;) lets anyone in Nepal send meaningful gifts — cakes, flowers,
        sweets, hampers — to someone in any city, fulfilled by a vetted local partner in that city.
      </p>
      <p className="mt-4 text-gray-600">
        Unlike diaspora-focused services, we specialize in domestic Nepal-to-Nepal delivery: Dharan to
        Dang, Butwal to Palpa, and growing every month.
      </p>
      <Link
        href="/cities"
        className="mt-8 inline-block rounded-full bg-brand-primary px-6 py-3 font-semibold text-white"
      >
        See covered cities
      </Link>
    </article>
  );
}
