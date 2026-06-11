'use client';

import { OtpSheet } from '@/components/auth/OtpSheet';
import { ProductGrid } from '@/components/products/ProductGrid';
import { apiGet } from '@/lib/api';
import { useCityStore, type SelectedCity } from '@/stores/cityStore';
import { useAuthStore } from '@/stores/authStore';
import type { ProductListItem } from '@/components/products/ProductCard';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'motion/react';
import Link from 'next/link';
import { useState } from 'react';

const OCCASIONS = [
  { emoji: '🎂', label: 'Birthday' },
  { emoji: '💕', label: "Valentine's" },
  { emoji: '🙏', label: 'Dashain' },
  { emoji: '💍', label: 'Anniversary' },
  { emoji: '🎁', label: 'Just Because' },
];

export function LandingPage() {
  const { city, setCity } = useCityStore();
  const user = useAuthStore((s) => s.user);
  const [otpOpen, setOtpOpen] = useState(false);

  const { data: cities = [] } = useQuery({
    queryKey: ['cities'],
    queryFn: async () => {
      const res = await apiGet<SelectedCity[]>('/cities', { active: 'true' });
      return res.data ?? [];
    },
  });

  const selected = city ?? cities[0] ?? null;

  const { data: featured } = useQuery({
    queryKey: ['products', selected?.slug, 'featured'],
    enabled: !!selected,
    queryFn: async () => {
      const res = await apiGet<ProductListItem[]>('/products', {
        city: selected!.slug,
        limit: 4,
      });
      return res.data ?? [];
    },
  });

  return (
    <>
      <div className="min-h-screen">
        <section className="gradient-hero px-6 pb-12 pt-10 text-white">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: 'spring', damping: 28, stiffness: 220 }}
          >
            <p className="font-nepali text-sm opacity-90">झिल्को · Jhilko</p>
            <h1 className="mt-2 text-4xl font-bold leading-tight sm:text-5xl">
              Send love anywhere in Nepal.
            </h1>
            <p className="mt-3 max-w-md text-white/90">
              Local partners in every city. Same-day delivery — not shipped from Kathmandu.
            </p>

            <div className="mt-6">
              <label className="text-sm font-medium text-white/80">Deliver to city</label>
              <select
                className="mt-1 w-full max-w-xs rounded-2xl border-0 bg-white/95 px-4 py-3 text-foreground"
                value={selected?.slug ?? ''}
                onChange={(e) => {
                  const c = cities.find((x) => x.slug === e.target.value);
                  if (c) setCity(c);
                }}
              >
                {cities.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.name} ({c.nameNe})
                  </option>
                ))}
              </select>
            </div>

            <Link
              href={selected ? `/products?city=${selected.slug}` : '/products'}
              className="mt-4 inline-block rounded-full bg-white px-6 py-3 font-semibold text-brand-primary"
            >
              Send a Gift Today →
            </Link>
          </motion.div>
        </section>

        <section className="px-6 py-10">
          <h2 className="text-xl font-bold">How it works</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            {[
              { icon: '🛍️', title: 'Choose a gift', desc: 'Browse cakes, flowers, hampers & more' },
              { icon: '📍', title: 'Pick a city', desc: 'Delivered locally, not from KTM' },
              { icon: '🎁', title: 'We deliver', desc: 'Same-day surprise to their door' },
            ].map((step) => (
              <div key={step.title} className="glass-card p-4">
                <span className="text-2xl">{step.icon}</span>
                <h3 className="mt-2 font-semibold">{step.title}</h3>
                <p className="mt-1 text-sm text-text-secondary">{step.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {featured && featured.length > 0 && selected && (
          <section className="px-6 pb-10">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xl font-bold">Featured in {selected.name}</h2>
              <Link href={`/products?city=${selected.slug}`} className="text-sm text-brand-primary">
                See all
              </Link>
            </div>
            <ProductGrid products={featured} city={selected.slug} />
          </section>
        )}

        <section className="px-6 pb-10">
          <h2 className="text-xl font-bold">Occasions</h2>
          <div className="mt-4 flex gap-3 overflow-x-auto pb-2">
            {OCCASIONS.map((o) => (
              <div
                key={o.label}
                className="flex min-w-[100px] flex-col items-center rounded-2xl bg-white p-4 shadow-sm"
              >
                <span className="text-2xl">{o.emoji}</span>
                <span className="mt-2 text-sm font-medium">{o.label}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="mx-6 mb-10 rounded-3xl bg-brand-accent/10 p-6 text-center">
          <h2 className="text-lg font-bold">Become a Jhilko Partner</h2>
          <p className="mt-2 text-sm text-text-secondary">
            Earn NPR 10,000–25,000/month delivering gifts in your city.
          </p>
          <Link href="/become-partner" className="mt-4 inline-block text-brand-primary font-medium">
            Apply now →
          </Link>
        </section>

        <footer className="border-t px-6 py-8 text-center text-sm text-text-muted">
          <p>Made with ❤️ in Nepal</p>
          <p className="mt-1">jhilko.com.np</p>
          {!user && (
            <button
              type="button"
              onClick={() => setOtpOpen(true)}
              className="mt-4 text-brand-primary"
            >
              Login with phone
            </button>
          )}
        </footer>
      </div>
      <OtpSheet open={otpOpen} onClose={() => setOtpOpen(false)} />
    </>
  );
}
