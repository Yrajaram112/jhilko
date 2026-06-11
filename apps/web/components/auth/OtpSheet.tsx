'use client';

import { useAuthStore } from '@/stores/authStore';
import { AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';
import { useState } from 'react';

interface OtpSheetProps {
  open: boolean;
  onClose: () => void;
}

export function OtpSheet({ open, onClose }: OtpSheetProps) {
  const { sendOtp, verifyOtp } = useAuthStore();
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSend = async () => {
    setLoading(true);
    setError('');
    try {
      await sendOtp(phone);
      setStep('otp');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to send OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async () => {
    setLoading(true);
    setError('');
    try {
      await verifyOtp(phone, code);
      onClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Invalid OTP');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.div
            className="fixed bottom-0 inset-x-0 z-50 max-h-[92svh] overflow-auto rounded-t-[28px] bg-white p-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))]"
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 32, stiffness: 340 }}
            drag="y"
            dragConstraints={{ top: 0 }}
            dragElastic={0.2}
            onDragEnd={(_, info) => {
              if (info.offset.y > 80 || info.velocity.y > 500) onClose();
            }}
          >
            <div className="mx-auto mb-4 h-1 w-9 rounded-full bg-gray-200" />
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold">Login with phone</h2>
              <button type="button" onClick={onClose} aria-label="Close">
                <X className="h-5 w-5 text-gray-500" />
              </button>
            </div>

            {step === 'phone' ? (
              <div className="space-y-4">
                <p className="text-sm text-text-secondary">
                  We&apos;ll send a 6-digit code via SMS. Dev mode logs OTP to the API console.
                </p>
                <input
                  type="tel"
                  placeholder="98XXXXXXXX"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full rounded-2xl border border-gray-200 px-4 py-3 text-base outline-none focus:border-brand-primary"
                />
                {error && <p className="text-sm text-red-500">{error}</p>}
                <button
                  type="button"
                  disabled={loading || phone.length < 10}
                  onClick={() => void handleSend()}
                  className="w-full rounded-full bg-brand-primary py-3 font-medium text-white disabled:opacity-50"
                >
                  {loading ? 'Sending...' : 'Send OTP'}
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <p className="text-sm text-text-secondary">Enter the code sent to {phone}</p>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  placeholder="000000"
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
                  className="w-full rounded-2xl border border-gray-200 px-4 py-3 text-center text-2xl tracking-[0.5em] outline-none focus:border-brand-primary"
                />
                {error && <p className="text-sm text-red-500">{error}</p>}
                <button
                  type="button"
                  disabled={loading || code.length !== 6}
                  onClick={() => void handleVerify()}
                  className="w-full rounded-full bg-brand-primary py-3 font-medium text-white disabled:opacity-50"
                >
                  {loading ? 'Verifying...' : 'Verify & Login'}
                </button>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
