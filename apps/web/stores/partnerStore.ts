'use client';

import { api, apiPost, setAccessToken } from '@/lib/api';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface PartnerUser {
  id: string;
  name: string;
  email: string | null;
  phone: string;
  kycStatus: string;
  isActive: boolean;
  isOnline: boolean;
  city: { name: string; slug: string };
}

interface PartnerState {
  partner: PartnerUser | null;
  accessToken: string | null;
  setSession: (partner: PartnerUser, token: string) => void;
  logout: () => void;
  login: (email: string, password: string) => Promise<void>;
  sendOtp: (phone: string) => Promise<void>;
  verifyPhone: (phone: string, code: string) => Promise<void>;
  register: (data: {
    phone: string;
    email: string;
    password: string;
    name: string;
    citySlug: string;
  }) => Promise<void>;
}

export const usePartnerStore = create<PartnerState>()(
  persist(
    (set, get) => ({
      partner: null,
      accessToken: null,
      setSession: (partner, accessToken) => {
        setAccessToken(accessToken);
        set({ partner, accessToken });
      },
      logout: () => {
        setAccessToken(null);
        set({ partner: null, accessToken: null });
      },
      login: async (email, password) => {
        const res = await apiPost<{ accessToken: string; partner: PartnerUser }>(
          '/partners/auth/login',
          { email, password },
        );
        if (res.data) get().setSession(res.data.partner, res.data.accessToken);
      },
      sendOtp: async (phone) => {
        await apiPost('/partners/auth/send-otp', { phone });
      },
      verifyPhone: async (phone, code) => {
        await apiPost('/partners/auth/verify-phone', { phone, code });
      },
      register: async (data) => {
        const res = await apiPost<{ accessToken: string; partner: PartnerUser }>(
          '/partners/auth/register',
          data,
        );
        if (res.data) get().setSession(res.data.partner, res.data.accessToken);
      },
    }),
    {
      name: 'jhilko-partner',
      partialize: (s) => ({ partner: s.partner, accessToken: s.accessToken }),
      onRehydrateStorage: () => (state) => {
        if (state?.accessToken) setAccessToken(state.accessToken);
      },
    },
  ),
);

export async function partnerUpload(
  file: File,
  docType: string,
  token: string,
): Promise<string> {
  const form = new FormData();
  form.append('file', file);
  form.append('docType', docType);
  const res = await api.post<{ success: boolean; data?: { publicId: string } }>(
    '/upload/kyc',
    form,
    {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'multipart/form-data',
      },
    },
  );
  if (!res.data.success || !res.data.data?.publicId) {
    throw new Error('Upload failed');
  }
  return res.data.data.publicId;
}
