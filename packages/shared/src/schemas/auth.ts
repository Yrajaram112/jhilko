import { z } from 'zod';

const nepalPhoneRegex = /^\+977[9][6-9]\d{8}$/;

export const phoneSchema = z
  .string()
  .min(10)
  .transform((v) => {
    const digits = v.replace(/\D/g, '');
    if (digits.startsWith('977')) return `+${digits}`;
    if (digits.length === 10) return `+977${digits}`;
    return v.startsWith('+') ? v : `+977${digits}`;
  })
  .pipe(z.string().regex(nepalPhoneRegex, 'Enter a valid Nepal phone number (98XXXXXXXX)'));

export const sendOtpSchema = z.object({
  phone: phoneSchema,
});

export const verifyOtpSchema = z.object({
  phone: phoneSchema,
  code: z.string().length(6).regex(/^\d{6}$/),
});

export const guestAuthSchema = z
  .object({
    phone: z.string().optional(),
    email: z.string().email().optional(),
    name: z.string().min(1).max(100).optional(),
  })
  .refine((d) => d.phone || d.email, { message: 'Phone or email is required' });

export type SendOtpInput = z.infer<typeof sendOtpSchema>;
export type VerifyOtpInput = z.infer<typeof verifyOtpSchema>;
export type GuestAuthInput = z.infer<typeof guestAuthSchema>;
