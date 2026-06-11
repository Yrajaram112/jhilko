import { z } from 'zod';

export const adminManualStatusSchema = z.object({
  status: z.string().min(1),
  note: z.string().min(3).max(500),
});

export const adminSuspendPartnerSchema = z.object({
  suspended: z.boolean(),
  note: z.string().max(500).optional(),
});

export const adminBroadcastSchema = z.object({
  segment: z.enum(['all', 'city']),
  cityId: z.string().optional(),
  channel: z.enum(['sms', 'push']),
  title: z.string().min(1).max(100),
  body: z.string().min(1).max(500),
});

export const adminSettingSchema = z.object({
  key: z.string().min(1),
  value: z.string(),
});
