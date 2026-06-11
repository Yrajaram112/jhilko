import { z } from 'zod';

export const applyPromoSchema = z.object({
  code: z.string().min(3).max(32),
  citySlug: z.string().min(1),
  subtotal: z.number().int().min(0),
  deliveryFee: z.number().int().min(0),
});

export const createPromoSchema = z.object({
  code: z.string().min(3).max(32).transform((c) => c.toUpperCase()),
  description: z.string().max(200).optional(),
  discountType: z.enum(['PERCENT', 'FIXED']),
  discountValue: z.number().int().min(1),
  minOrderValue: z.number().int().min(0).optional(),
  maxDiscount: z.number().int().min(0).optional(),
  usageLimit: z.number().int().min(1).optional(),
  perUserLimit: z.number().int().min(1).optional(),
  validFrom: z.string(),
  validUntil: z.string(),
  isActive: z.boolean().default(true),
  applicableCities: z.array(z.string()).default([]),
});

export const updatePromoSchema = createPromoSchema.partial().extend({
  code: z.string().min(3).max(32).transform((c) => c.toUpperCase()).optional(),
});

export type ApplyPromoInput = z.infer<typeof applyPromoSchema>;
export type CreatePromoInput = z.infer<typeof createPromoSchema>;
