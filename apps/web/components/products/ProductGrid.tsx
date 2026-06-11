'use client';

import { ProductCard, type ProductListItem } from './ProductCard';

export function ProductGrid({ products, city }: { products: ProductListItem[]; city: string }) {
  return (
    <div className="grid grid-cols-2 gap-3">
      {products.map((p, i) => (
        <ProductCard key={p.slug} product={p} city={city} index={i} />
      ))}
    </div>
  );
}
