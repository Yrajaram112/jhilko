import { Suspense } from 'react';
import { SkeletonProductCard } from '@/components/products/SkeletonProductCard';
import { ProductsCatalog } from './ProductsCatalog';

function ProductsLoading() {
  return (
    <div className="px-4 py-6">
      <div className="h-8 w-40 animate-pulse rounded-full bg-gray-200" />
      <div className="mt-3 h-11 animate-pulse rounded-2xl bg-gray-100" />
      <div className="mt-6 grid grid-cols-2 gap-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <SkeletonProductCard key={i} />
        ))}
      </div>
    </div>
  );
}

export default function ProductsPage() {
  return (
    <Suspense fallback={<ProductsLoading />}>
      <ProductsCatalog />
    </Suspense>
  );
}
