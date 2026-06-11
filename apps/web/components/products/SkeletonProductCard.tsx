export function SkeletonProductCard() {
  return (
    <div className="overflow-hidden rounded-2xl border border-gray-100 bg-gray-50">
      <div className="h-44 animate-pulse bg-gradient-to-r from-gray-100 via-gray-200 to-gray-100 bg-[length:200%] [animation:shimmer_1.4s_ease_infinite]" />
      <div className="space-y-2 p-3">
        <div className="h-3.5 animate-pulse rounded-full bg-gray-200" />
        <div className="h-3 w-2/3 animate-pulse rounded-full bg-gray-100" />
        <div className="mt-1 h-5 w-1/3 animate-pulse rounded-full bg-gray-100" />
      </div>
    </div>
  );
}
