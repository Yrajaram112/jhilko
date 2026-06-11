import { z } from 'zod';
import { phoneSchema } from './auth.js';

export const orderItemSchema = z.object({
  productId: z.string().min(1),
  variantId: z.string().optional(),
  quantity: z.number().int().min(1).max(20),
  customNote: z.string().max(200).optional(),
});

export const deliverySlotSchema = z.enum(['morning', 'afternoon', 'evening']);

export const paymentMethodSchema = z.enum(['esewa', 'khalti', 'cod']);

export const createOrderSchema = z.object({
  citySlug: z.string().min(1),
  items: z.array(orderItemSchema).min(1).max(20),
  recipientName: z.string().min(1).max(100),
  recipientPhone: phoneSchema,
  recipientAddress: z.string().max(500).optional(),
  recipientLat: z.number().min(-90).max(90).optional(),
  recipientLng: z.number().min(-180).max(180).optional(),
  recipientLandmark: z.string().max(200).optional(),
  deliveryNote: z.string().max(500).optional(),
  senderName: z.string().min(1).max(100),
  senderPhone: phoneSchema,
  senderMessage: z.string().max(500).optional(),
  isSurprise: z.boolean().default(false),
  deliveryDate: z.string().optional(),
  deliverySlot: deliverySlotSchema.optional(),
  promoCode: z.string().max(32).optional(),
  paymentMethod: paymentMethodSchema,
});

export const initiatePaymentSchema = z.object({
  paymentMethod: z.enum(['esewa', 'khalti']),
});

export const surpriseConfirmSchema = z.object({
  recipientAddress: z.string().min(5).max(500),
  recipientLat: z.number().min(-90).max(90).optional(),
  recipientLng: z.number().min(-180).max(180).optional(),
  recipientLandmark: z.string().max(200).optional(),
});

export type CreateOrderInput = z.infer<typeof createOrderSchema>;
export type OrderItemInput = z.infer<typeof orderItemSchema>;
export type InitiatePaymentInput = z.infer<typeof initiatePaymentSchema>;
export type SurpriseConfirmInput = z.infer<typeof surpriseConfirmSchema>;
