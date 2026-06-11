import { z } from 'zod';
import { phoneSchema } from './auth.js';

export const partnerRegisterSchema = z.object({
  phone: phoneSchema,
  email: z.email(),
  password: z.string().min(8).max(128),
  name: z.string().min(1).max(100),
  citySlug: z.string().min(1),
});

export const partnerLoginSchema = z.object({
  email: z.email(),
  password: z.string().min(1),
});

export const partnerKycSubmitSchema = z.object({
  citizenshipNumber: z.string().min(5).max(30),
  dateOfBirth: z.string(),
  permanentAddress: z.string().min(5).max(500),
  bankName: z.string().min(1).max(100),
  bankAccountNumber: z.string().min(5).max(30),
  bankBranch: z.string().min(1).max(100),
  emergencyContactName: z.string().min(1).max(100),
  emergencyContactPhone: phoneSchema,
  citizenshipFrontPublicId: z.string().min(1),
  citizenshipBackPublicId: z.string().min(1),
  selfiePublicId: z.string().min(1),
  agreementAccepted: z.literal(true),
});

export const partnerOrderStatusSchema = z.object({
  status: z.enum(['ITEMS_SOURCED', 'OUT_FOR_DELIVERY']),
});

export const partnerDeliverSchema = z.object({
  deliveryOtp: z.string().length(6).regex(/^\d{6}$/),
  deliveryProofPublicId: z.string().min(1),
});

export type PartnerRegisterInput = z.infer<typeof partnerRegisterSchema>;
export type PartnerLoginInput = z.infer<typeof partnerLoginSchema>;
export type PartnerKycSubmitInput = z.infer<typeof partnerKycSubmitSchema>;
