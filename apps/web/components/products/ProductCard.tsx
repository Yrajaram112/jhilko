'use client';

import { formatNpr, cn } from '@/lib/utils';
import { motion } from 'motion/react';
import Image from 'next/image';
import Link from 'next/link';

export interface ProductListItem {
  slug: string;
  name: string;
  nameNe: string | null;
  isFeatured: boolean;
  images: { url: string; alt: string | null }[];
  variants: { basePrice: number }[];
}

export function ProductCard({
  product,
  city,
  index = 0,
}: {
  product: ProductListItem;
  city: string;
  index?: number;
}) {
  const price = product.variants[0]?.basePrice ?? 0;
  const image = product.images[0]?.url;

  return (
    <motion.div
      initial={{ opacity: 0, y: 22, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: 'spring', damping: 22, stiffness: 260, delay: index * 0.055 }}
    >
      <Link
        href={`/products/${product.slug}?city=${city}`}
        className={cn(
          'block overflow-hidden rounded-2xl border border-white/30 bg-surface-card shadow-sm',
          'transition-shadow hover:shadow-md',
        )}
      >
        <div className="relative aspect-square bg-gray-100">
          {image && (
            <Image src={image} alt={product.name} fill className="object-cover" sizes="50vw" />
          )}
          {product.isFeatured && (
            <span className="absolute left-2 top-2 rounded-full bg-brand-primary px-2 py-0.5 text-xs font-medium text-white">
              Featured
            </span>
          )}
        </div>
        <div className="p-3">
          <h3 className="line-clamp-2 text-sm font-medium text-foreground">{product.name}</h3>
          {product.nameNe && (
            <p className="mt-0.5 text-xs text-text-muted">{product.nameNe}</p>
          )}
          <p className="mt-2 text-base font-semibold text-brand-primary">{formatNpr(price)}</p>
        </div>
      </Link>
    </motion.div>
  );
}
