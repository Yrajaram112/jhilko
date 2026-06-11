'use client';

import { apiPost, setAccessToken } from '@/lib/api';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: string;
}

interface AdminState {
  admin: AdminUser | null;
  accessToken: string | null;
  login: (email: string, password: string, totpCode?: string) => Promise<void>;
  logout: () => void;
}

export const useAdminStore = create<AdminState>()(
  persist(
    (set) => ({
      admin: null,
      accessToken: null,
      login: async (email, password, totpCode) => {
        const res = await apiPost<{ accessToken: string; admin: AdminUser }>(
          '/admin/auth/login',
          { email, password, totpCode },
        );
        if (res.data) {
          setAccessToken(res.data.accessToken);
          set({ admin: res.data.admin, accessToken: res.data.accessToken });
        }
      },
      logout: () => {
        setAccessToken(null);
        set({ admin: null, accessToken: null });
      },
    }),
    {
      name: 'jhilko-admin',
      partialize: (s) => ({ admin: s.admin, accessToken: s.accessToken }),
      onRehydrateStorage: () => (state) => {
        if (state?.accessToken) setAccessToken(state.accessToken);
      },
    },
  ),
);
