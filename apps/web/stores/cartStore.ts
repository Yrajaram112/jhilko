'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface CartItem {
  productId: string;
  variantId: string;
  slug: string;
  name: string;
  imageUrl?: string;
  variantName: string;
  unitPrice: number;
  quantity: number;
  customNote?: string;
}

interface CartState {
  citySlug: string | null;
  items: CartItem[];
  setCitySlug: (slug: string) => void;
  addItem: (item: CartItem) => void;
  updateQuantity: (variantId: string, quantity: number) => void;
  updateNote: (variantId: string, note: string) => void;
  removeItem: (variantId: string) => void;
  clear: () => void;
  subtotal: () => number;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      citySlug: null,
      items: [],
      setCitySlug: (slug) => set({ citySlug: slug }),
      addItem: (item) =>
        set((state) => {
          const existing = state.items.find((i) => i.variantId === item.variantId);
          if (existing) {
            return {
              items: state.items.map((i) =>
                i.variantId === item.variantId
                  ? { ...i, quantity: i.quantity + item.quantity }
                  : i,
              ),
            };
          }
          return { items: [...state.items, item] };
        }),
      updateQuantity: (variantId, quantity) =>
        set((state) => ({
          items:
            quantity < 1
              ? state.items.filter((i) => i.variantId !== variantId)
              : state.items.map((i) =>
                  i.variantId === variantId ? { ...i, quantity } : i,
                ),
        })),
      updateNote: (variantId, note) =>
        set((state) => ({
          items: state.items.map((i) =>
            i.variantId === variantId ? { ...i, customNote: note } : i,
          ),
        })),
      removeItem: (variantId) =>
        set((state) => ({
          items: state.items.filter((i) => i.variantId !== variantId),
        })),
      clear: () => set({ items: [] }),
      subtotal: () =>
        get().items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0),
    }),
    { name: 'jhilko-cart' },
  ),
);
