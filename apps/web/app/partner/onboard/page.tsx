'use client';

import { partnerUpload, usePartnerStore } from '@/stores/partnerStore';
import { apiGet } from '@/lib/api';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

const STEPS = ['Phone', 'Account', 'Documents', 'Bank & Agreement'];

export default function PartnerOnboardPage() {
  const router = useRouter();
  const { sendOtp, verifyPhone, register, accessToken } = usePartnerStore();
  const [step, setStep] = useState(0);
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    citySlug: 'butwal',
    citizenshipNumber: '',
    dateOfBirth: '',
    permanentAddress: '',
    bankName: '',
    bankAccountNumber: '',
    bankBranch: '',
    emergencyContactName: '',
    emergencyContactPhone: '',
  });
  const [docs, setDocs] = useState({
    front: '',
    back: '',
    selfie: '',
  });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const { data: cities = [] } = useQuery({
    queryKey: ['cities'],
    queryFn: async () => {
      const res = await apiGet<{ slug: string; name: string }[]>('/cities', { active: 'true' });
      return res.data ?? [];
    },
  });

  async function submitKyc() {
    if (!accessToken) return;
    setLoading(true);
    setError(null);
    try {
      const { apiPost } = await import('@/lib/api');
      await apiPost('/partners/kyc/submit', {
        ...form,
        citizenshipFrontPublicId: docs.front,
        citizenshipBackPublicId: docs.back,
        selfiePublicId: docs.selfie,
        agreementAccepted: true as const,
      });
      router.push('/partner/dashboard');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'KYC submit failed');
    } finally {
      setLoading(false);
    }
  }

  async function uploadDoc(file: File, type: 'citizenship_front' | 'citizenship_back' | 'selfie') {
    if (!accessToken) throw new Error('Not logged in');
    const id = await partnerUpload(file, type, accessToken);
    setDocs((d) => ({
      ...d,
      [type === 'citizenship_front' ? 'front' : type === 'citizenship_back' ? 'back' : 'selfie']: id,
    }));
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-8">
      <h1 className="text-2xl font-bold">Become a Jhilko partner</h1>
      <p className="mt-1 text-sm text-text-muted">Step {step + 1} of {STEPS.length}: {STEPS[step]}</p>

      <div className="mt-4 flex gap-1">
        {STEPS.map((_, i) => (
          <div
            key={i}
            className={`h-1 flex-1 rounded-full ${i <= step ? 'bg-brand-primary' : 'bg-gray-200'}`}
          />
        ))}
      </div>

      {step === 0 && (
        <div className="mt-8 space-y-3">
          <input
            placeholder="Phone (98XXXXXXXX)"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full rounded-2xl border px-4 py-3"
          />
          <button
            type="button"
            className="w-full rounded-full bg-gray-100 py-3"
            onClick={() => void sendOtp(phone)}
          >
            Send OTP
          </button>
          <input
            placeholder="6-digit OTP"
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
            className="w-full rounded-2xl border px-4 py-3"
          />
          <button
            type="button"
            className="w-full rounded-full bg-brand-primary py-3 text-white"
            onClick={async () => {
              await verifyPhone(phone, otp);
              setStep(1);
            }}
          >
            Verify phone
          </button>
        </div>
      )}

      {step === 1 && (
        <div className="mt-8 space-y-3">
          {(['name', 'email', 'password'] as const).map((field) => (
            <input
              key={field}
              type={field === 'password' ? 'password' : 'text'}
              placeholder={field}
              value={form[field]}
              onChange={(e) => setForm({ ...form, [field]: e.target.value })}
              className="w-full rounded-2xl border px-4 py-3 capitalize"
            />
          ))}
          <select
            value={form.citySlug}
            onChange={(e) => setForm({ ...form, citySlug: e.target.value })}
            className="w-full rounded-2xl border px-4 py-3"
          >
            {cities.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
          <button
            type="button"
            className="w-full rounded-full bg-brand-primary py-3 text-white"
            onClick={async () => {
              await register({ phone, ...form });
              setStep(2);
            }}
          >
            Create account
          </button>
        </div>
      )}

      {step === 2 && (
        <div className="mt-8 space-y-4">
          {(
            [
              ['Citizenship front', 'citizenship_front', 'front'],
              ['Citizenship back', 'citizenship_back', 'back'],
              ['Selfie with ID', 'selfie', 'selfie'],
            ] as const
          ).map(([label, type, key]) => (
            <label key={type} className="block glass-card p-4">
              <span className="font-medium">{label}</span>
              <input
                type="file"
                accept="image/*"
                capture="environment"
                className="mt-2 w-full text-sm"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) void uploadDoc(f, type);
                }}
              />
              {docs[key] && <p className="mt-1 text-xs text-green-600">Uploaded ✓</p>}
            </label>
          ))}
          <button
            type="button"
            disabled={!docs.front || !docs.back || !docs.selfie}
            className="w-full rounded-full bg-brand-primary py-3 text-white disabled:opacity-50"
            onClick={() => setStep(3)}
          >
            Continue
          </button>
        </div>
      )}

      {step === 3 && (
        <div className="mt-8 space-y-3">
          <input
            placeholder="Citizenship number"
            value={form.citizenshipNumber}
            onChange={(e) => setForm({ ...form, citizenshipNumber: e.target.value })}
            className="w-full rounded-2xl border px-4 py-3"
          />
          <input
            type="date"
            value={form.dateOfBirth}
            onChange={(e) => setForm({ ...form, dateOfBirth: e.target.value })}
            className="w-full rounded-2xl border px-4 py-3"
          />
          <textarea
            placeholder="Permanent address"
            value={form.permanentAddress}
            onChange={(e) => setForm({ ...form, permanentAddress: e.target.value })}
            className="w-full rounded-2xl border px-4 py-3"
          />
          <input
            placeholder="Bank name"
            value={form.bankName}
            onChange={(e) => setForm({ ...form, bankName: e.target.value })}
            className="w-full rounded-2xl border px-4 py-3"
          />
          <input
            placeholder="Account number"
            value={form.bankAccountNumber}
            onChange={(e) => setForm({ ...form, bankAccountNumber: e.target.value })}
            className="w-full rounded-2xl border px-4 py-3"
          />
          <input
            placeholder="Branch"
            value={form.bankBranch}
            onChange={(e) => setForm({ ...form, bankBranch: e.target.value })}
            className="w-full rounded-2xl border px-4 py-3"
          />
          <input
            placeholder="Emergency contact name"
            value={form.emergencyContactName}
            onChange={(e) => setForm({ ...form, emergencyContactName: e.target.value })}
            className="w-full rounded-2xl border px-4 py-3"
          />
          <input
            placeholder="Emergency contact phone"
            value={form.emergencyContactPhone}
            onChange={(e) => setForm({ ...form, emergencyContactPhone: e.target.value })}
            className="w-full rounded-2xl border px-4 py-3"
          />
          <label className="flex items-start gap-2 text-sm">
            <input type="checkbox" className="mt-1" required />
            I agree to the Jhilko partner agreement (Nepal law, photo proof, payout terms).
          </label>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <button
            type="button"
            disabled={loading}
            className="w-full rounded-full bg-brand-primary py-3 text-white"
            onClick={() => void submitKyc()}
          >
            {loading ? 'Submitting...' : 'Submit KYC'}
          </button>
        </div>
      )}
    </div>
  );
}
