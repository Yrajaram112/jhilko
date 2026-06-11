'use client';

import { useAdminStore } from '@/stores/adminStore';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

export default function AdminLoginPage() {
  const { admin, login } = useAdminStore();
  const router = useRouter();
  const [email, setEmail] = useState('admin@jhilko.com.np');
  const [password, setPassword] = useState('Admin123!Jhilko');
  const [totpCode, setTotpCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  if (admin) {
    router.replace('/admin/dashboard');
    return null;
  }

  async function handleLogin() {
    setLoading(true);
    setError(null);
    try {
      await login(email, password, totpCode || undefined);
      router.push('/admin/dashboard');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Login failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <h1 className="text-2xl font-bold">Jhilko Admin</h1>
      <p className="mt-1 text-sm text-text-muted">Operations console</p>
      <input
        className="mt-6 w-full rounded-xl border px-3 py-2.5"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Email"
      />
      <input
        type="password"
        className="mt-3 w-full rounded-xl border px-3 py-2.5"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="Password"
      />
      <input
        className="mt-3 w-full rounded-xl border px-3 py-2.5"
        value={totpCode}
        onChange={(e) => setTotpCode(e.target.value)}
        placeholder="TOTP code (if enabled)"
      />
      {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
      <button
        type="button"
        className="mt-4 w-full rounded-full bg-brand-primary py-3 font-semibold text-white disabled:opacity-60"
        disabled={loading}
        onClick={() => void handleLogin()}
      >
        {loading ? 'Signing in…' : 'Sign in'}
      </button>
    </div>
  );
}
