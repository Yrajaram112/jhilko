import Link from 'next/link';

export default async function CheckoutFailedPage({
  searchParams,
}: {
  searchParams: Promise<{ orderId?: string }>;
}) {
  const params = await searchParams;

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
      <p className="text-5xl">😔</p>
      <h1 className="mt-4 text-2xl font-bold">Payment failed</h1>
      <p className="mt-2 max-w-sm text-text-secondary">
        Your payment could not be completed. No money was charged if the gateway declined.
      </p>
      {params.orderId && (
        <Link
          href={`/orders/${params.orderId}`}
          className="mt-6 text-brand-primary underline"
        >
          View order status
        </Link>
      )}
      <Link
        href="/checkout"
        className="mt-4 rounded-full bg-brand-primary px-6 py-3 font-semibold text-white"
      >
        Try again
      </Link>
    </div>
  );
}
