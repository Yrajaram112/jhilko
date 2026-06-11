'use client';

import { formatNpr } from '@/lib/utils';
import { apiGet } from '@/lib/api';
import { useCityStore } from '@/stores/cityStore';
import { useQuery } from '@tanstack/react-query';
import Image from 'next/image';
import { useParams, useSearchParams } from 'next/navigation';
import { useCartStore } from '@/stores/cartStore';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

interface ProductDetail {
  id: string;
  slug: string;
  name: string;
  nameNe: string | null;
  description: string | null;
  images: { url: string; alt: string | null }[];
  variants: { id: string; name: string; basePrice: number }[];
  category: { name: string };
}

export default function ProductDetailPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const slug = params.slug as string;
  const citySlug = searchParams.get('city') ?? useCityStore.getState().city?.slug ?? 'butwal';
  const router = useRouter();
  const { addItem, setCitySlug } = useCartStore();
  const [variantId, setVariantId] = useState<string | null>(null);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  const { data: product, isPending } = useQuery({
    queryKey: ['product', slug, citySlug],
    queryFn: async () => {
      const res = await apiGet<ProductDetail>(`/products/${slug}`, { city: citySlug });
      return res.data!;
    },
  });

  const variant = product?.variants.find((v) => v.id === variantId) ?? product?.variants[0];
  const price = variant?.basePrice ?? 0;

  if (isPending) {
    return <div className="p-6 animate-pulse text-text-muted">Loading...</div>;
  }

  if (!product) {
    return <div className="p-6">Product not found</div>;
  }

  return (
    <div className="pb-8">
      <div className="relative aspect-square bg-gray-100">
        {product.images[0] && (
          <Image
            src={product.images[0].url}
            alt={product.name}
            fill
            className="object-cover"
            priority
          />
        )}
      </div>

      <div className="p-4">
        <p className="text-sm text-text-muted">{product.category.name}</p>
        <h1 className="mt-1 text-2xl font-bold">{product.name}</h1>
        {product.nameNe && <p className="font-nepali text-text-secondary">{product.nameNe}</p>}
        <p className="mt-2 text-2xl font-semibold text-brand-primary">{formatNpr(price)}</p>
        {product.description && (
          <p className="mt-4 text-sm text-text-secondary">{product.description}</p>
        )}

        {product.variants.length > 1 && (
          <div className="mt-6">
            <p className="text-sm font-medium">Variant</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {product.variants.map((v) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setVariantId(v.id)}
                  className={`rounded-full border px-4 py-2 text-sm ${
                    (variantId ?? product.variants[0].id) === v.id
                      ? 'border-brand-primary bg-brand-primary/10 text-brand-primary'
                      : 'border-gray-200'
                  }`}
                >
                  {v.name} — {formatNpr(v.basePrice)}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="mt-6 flex items-center gap-4">
          <span className="text-sm font-medium">Quantity</span>
          <div className="flex items-center gap-3 rounded-full border border-gray-200 px-2">
            <button
              type="button"
              className="px-3 py-1 text-lg"
              onClick={() => setQty((q) => Math.max(1, q - 1))}
            >
              −
            </button>
            <span className="w-6 text-center">{qty}</span>
            <button
              type="button"
              className="px-3 py-1 text-lg"
              onClick={() => setQty((q) => q + 1)}
            >
              +
            </button>
          </div>
        </div>

        <button
          type="button"
          className="mt-8 w-full rounded-full bg-brand-primary py-4 font-semibold text-white"
          onClick={() => {
            if (!product || !variant) return;
            setCitySlug(citySlug);
            addItem({
              productId: product.id,
              variantId: variant.id,
              slug: product.slug,
              name: product.name,
              imageUrl: product.images[0]?.url,
              variantName: variant.name,
              unitPrice: variant.basePrice,
              quantity: qty,
            });
            setAdded(true);
            setTimeout(() => router.push('/cart'), 600);
          }}
        >
          {added ? 'Added! →' : `Add to cart — ${formatNpr(price * qty)}`}
        </button>
      </div>
    </div>
  );
}
