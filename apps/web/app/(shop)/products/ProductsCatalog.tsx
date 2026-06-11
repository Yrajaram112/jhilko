'use client';

import { ProductGrid } from '@/components/products/ProductGrid';
import { SkeletonProductCard } from '@/components/products/SkeletonProductCard';
import type { ProductListItem } from '@/components/products/ProductCard';
import { apiGet } from '@/lib/api';
import { useCityStore } from '@/stores/cityStore';
import { useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';

interface Category {
  slug: string;
  name: string;
  icon: string | null;
}

export function ProductsCatalog() {
  const searchParams = useSearchParams();
  const cityFromUrl = searchParams.get('city');
  const { city: storedCity, setCity } = useCityStore();
  const citySlug = cityFromUrl ?? storedCity?.slug ?? 'butwal';
  const [category, setCategory] = useState<string | undefined>();
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(t);
  }, [search]);

  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const res = await apiGet<Category[]>('/categories');
      return res.data ?? [];
    },
  });

  const { data: products, isPending } = useQuery({
    queryKey: ['products', citySlug, category, debouncedSearch],
    queryFn: async () => {
      const res = await apiGet<ProductListItem[]>('/products', {
        city: citySlug,
        category,
        search: debouncedSearch || undefined,
      });
      return res.data ?? [];
    },
  });

  const { data: cities = [] } = useQuery({
    queryKey: ['cities'],
    queryFn: async () => {
      const res = await apiGet<{ slug: string; name: string; nameNe: string }[]>('/cities', {
        active: 'true',
      });
      return res.data ?? [];
    },
  });

  return (
    <div className="px-4 py-6">
      <h1 className="text-2xl font-bold">Explore gifts</h1>

      <select
        className="mt-3 w-full rounded-2xl border border-gray-200 px-4 py-2.5"
        value={citySlug}
        onChange={(e) => {
          const c = cities.find((x) => x.slug === e.target.value);
          if (c) setCity(c);
        }}
      >
        {cities.map((c) => (
          <option key={c.slug} value={c.slug}>
            {c.name}
          </option>
        ))}
      </select>

      <input
        type="search"
        placeholder="Search gifts..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="mt-3 w-full rounded-2xl border border-gray-200 px-4 py-2.5"
      />

      <div className="mt-4 flex gap-2 overflow-x-auto pb-2">
        <button
          type="button"
          onClick={() => setCategory(undefined)}
          className={`shrink-0 rounded-full px-4 py-1.5 text-sm font-medium ${
            !category ? 'bg-brand-primary text-white' : 'bg-gray-100'
          }`}
        >
          All
        </button>
        {categories.map((cat) => (
          <button
            key={cat.slug}
            type="button"
            onClick={() => setCategory(cat.slug)}
            className={`shrink-0 rounded-full px-4 py-1.5 text-sm font-medium ${
              category === cat.slug ? 'bg-brand-primary text-white' : 'bg-gray-100'
            }`}
          >
            {cat.icon} {cat.name}
          </button>
        ))}
      </div>

      <div className="mt-6">
        {isPending ? (
          <div className="grid grid-cols-2 gap-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <SkeletonProductCard key={i} />
            ))}
          </div>
        ) : (
          <ProductGrid products={products ?? []} city={citySlug} />
        )}
      </div>
    </div>
  );
}
