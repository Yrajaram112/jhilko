'use client';

import { OtpSheet } from '@/components/auth/OtpSheet';
import { useAuthStore } from '@/stores/authStore';
import { useState } from 'react';

export default function ProfilePage() {
  const { user, logout } = useAuthStore();
  const [otpOpen, setOtpOpen] = useState(false);

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold">Profile</h1>
      {user ? (
        <div className="mt-6 glass-card p-4">
          <p className="font-medium">{user.name ?? 'Jhilko user'}</p>
          {user.phone && <p className="text-sm text-text-secondary">{user.phone}</p>}
          {user.email && <p className="text-sm text-text-secondary">{user.email}</p>}
          <button
            type="button"
            onClick={() => void logout()}
            className="mt-4 text-sm text-brand-primary"
          >
            Log out
          </button>
        </div>
      ) : (
        <div className="mt-6">
          <p className="text-text-secondary">Login to save your orders and addresses.</p>
          <button
            type="button"
            onClick={() => setOtpOpen(true)}
            className="mt-4 rounded-full bg-brand-primary px-6 py-3 font-medium text-white"
          >
            Login with phone
          </button>
        </div>
      )}
      <OtpSheet open={otpOpen} onClose={() => setOtpOpen(false)} />
    </div>
  );
}
