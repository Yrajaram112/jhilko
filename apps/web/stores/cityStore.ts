'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface SelectedCity {
  slug: string;
  name: string;
  nameNe: string;
}

interface CityState {
  city: SelectedCity | null;
  setCity: (city: SelectedCity) => void;
}

export const useCityStore = create<CityState>()(
  persist(
    (set) => ({
      city: null,
      setCity: (city) => set({ city }),
    }),
    { name: 'jhilko-city' },
  ),
);
