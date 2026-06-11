'use client';

import { formatNpr } from '@/lib/utils';
import { useCartStore } from '@/stores/cartStore';
import Image from 'next/image';
import Link from 'next/link';

export default function CartPage() {
  const { items, subtotal, updateQuantity, updateNote, removeItem } = useCartStore();
  const total = subtotal();

  if (items.length === 0) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center p-6 text-center">
        <p className="text-4xl">🛒</p>
        <h1 className="mt-4 text-xl font-bold">Your cart is empty</h1>
        <Link
          href="/products"
          className="mt-6 rounded-full bg-brand-primary px-6 py-3 font-semibold text-white"
        >
          Explore gifts
        </Link>
      </div>
    );
  }

  return (
    <div className="px-4 py-6">
      <h1 className="text-2xl font-bold">Your cart</h1>

      <ul className="mt-6 space-y-4">
        {items.map((item) => (
          <li key={item.variantId} className="glass-card flex gap-3 p-3">
            {item.imageUrl && (
              <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl">
                <Image src={item.imageUrl} alt={item.name} fill className="object-cover" />
              </div>
            )}
            <div className="min-w-0 flex-1">
              <p className="font-medium leading-tight">{item.name}</p>
              <p className="text-sm text-text-muted">{item.variantName}</p>
              <p className="mt-1 font-semibold text-brand-primary">
                {formatNpr(item.unitPrice * item.quantity)}
              </p>
              <div className="mt-2 flex items-center gap-2">
                <button
                  type="button"
                  className="rounded-full border px-2 py-0.5"
                  onClick={() => updateQuantity(item.variantId, item.quantity - 1)}
                >
                  −
                </button>
                <span>{item.quantity}</span>
                <button
                  type="button"
                  className="rounded-full border px-2 py-0.5"
                  onClick={() => updateQuantity(item.variantId, item.quantity + 1)}
                >
                  +
                </button>
                <button
                  type="button"
                  className="ml-auto text-sm text-red-500"
                  onClick={() => removeItem(item.variantId)}
                >
                  Remove
                </button>
              </div>
              <input
                type="text"
                placeholder="Custom note (optional)"
                value={item.customNote ?? ''}
                onChange={(e) => updateNote(item.variantId, e.target.value)}
                className="mt-2 w-full rounded-xl border border-gray-200 px-3 py-1.5 text-sm"
              />
            </div>
          </li>
        ))}
      </ul>

      <div className="mt-8 glass-card p-4">
        <div className="flex justify-between text-lg font-semibold">
          <span>Subtotal</span>
          <span>{formatNpr(total)}</span>
        </div>
        <p className="mt-1 text-sm text-text-muted">Delivery fee calculated at checkout</p>
        <Link
          href="/checkout"
          className="mt-4 block w-full rounded-full bg-brand-primary py-3.5 text-center font-semibold text-white"
        >
          Proceed to checkout
        </Link>
      </div>
    </div>
  );
}
