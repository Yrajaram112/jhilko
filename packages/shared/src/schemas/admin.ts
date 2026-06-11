import { z } from 'zod';

export const adminLoginSchema = z.object({
  email: z.email(),
  password: z.string().min(1),
  totpCode: z.string().length(6).regex(/^\d{6}$/).optional(),
});

export const kycReviewSchema = z.object({
  note: z.string().max(500).optional(),
});

export const assignPartnerSchema = z.object({
  partnerId: z.string().min(1),
});

export const refundInitiateSchema = z.object({
  note: z.string().max(500).optional(),
});

export type AdminLoginInput = z.infer<typeof adminLoginSchema>;
