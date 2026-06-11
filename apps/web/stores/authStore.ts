'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { apiPost, setAccessToken } from '@/lib/api';

interface AuthUser {
  id: string;
  phone: string | null;
  email: string | null;
  name: string | null;
  isGuest: boolean;
}

interface AuthState {
  user: AuthUser | null;
  accessToken: string | null;
  setSession: (user: AuthUser, accessToken: string) => void;
  logout: () => Promise<void>;
  sendOtp: (phone: string) => Promise<void>;
  verifyOtp: (phone: string, code: string) => Promise<void>;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      accessToken: null,
      setSession: (user, accessToken) => {
        setAccessToken(accessToken);
        set({ user, accessToken });
      },
      logout: async () => {
        try {
          await apiPost('/auth/logout');
        } catch {
          // ignore
        }
        setAccessToken(null);
        set({ user: null, accessToken: null });
      },
      sendOtp: async (phone) => {
        await apiPost('/auth/send-otp', { phone });
      },
      verifyOtp: async (phone, code) => {
        const res = await apiPost<{ accessToken: string; user: AuthUser }>('/auth/verify-otp', {
          phone,
          code,
        });
        if (res.data) get().setSession(res.data.user, res.data.accessToken);
      },
    }),
    {
      name: 'jhilko-auth',
      partialize: (s) => ({ user: s.user, accessToken: s.accessToken }),
      onRehydrateStorage: () => (state) => {
        if (state?.accessToken) setAccessToken(state.accessToken);
      },
    },
  ),
);
