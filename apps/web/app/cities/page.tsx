import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Covered Cities — Jhilko',
  description: 'Cities where Jhilko local partners deliver gifts same-day.',
};

const CITIES = [
  { slug: 'butwal', name: 'Butwal', nameNe: 'बुटवल' },
  { slug: 'dharan', name: 'Dharan', nameNe: 'धरान' },
  { slug: 'biratnagar', name: 'Biratnagar', nameNe: 'विराटनगर' },
];

export default function CitiesPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <Link href="/" className="text-brand-primary">
        ← Home
      </Link>
      <h1 className="mt-4 text-3xl font-bold">Covered cities</h1>
      <p className="mt-2 text-text-muted">More cities launching soon. Partners deliver locally — not from Kathmandu.</p>
      <ul className="mt-8 space-y-3">
        {CITIES.map((c) => (
          <li key={c.slug}>
            <Link
              href={`/products?city=${c.slug}`}
              className="glass-card flex items-center justify-between p-4 no-underline"
            >
              <span>
                <span className="font-semibold text-gray-900">{c.name}</span>
                <span className="ml-2 text-text-muted">{c.nameNe}</span>
              </span>
              <span className="text-brand-primary">Browse gifts →</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
