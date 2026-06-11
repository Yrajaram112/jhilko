import Link from 'next/link';

export default function OfflinePage() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-6 text-center">
      <p className="text-5xl">📡</p>
      <h1 className="mt-4 text-2xl font-bold">You are offline</h1>
      <p className="mt-2 text-text-muted">
        Check your connection and try again. Your cart is saved locally.
      </p>
      <Link
        href="/"
        className="mt-6 rounded-full bg-brand-primary px-6 py-3 text-white"
      >
        Go home
      </Link>
    </div>
  );
}
