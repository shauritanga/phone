import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8)
});

export const customerSchema = z.object({
  fullName: z.string().min(2),
  phoneNumber: z.string().min(5),
  email: z.string().email().optional().or(z.literal("")),
  nationalId: z.string().optional(),
  address: z.string().optional(),
  hasDeviceLockConsent: z.boolean().default(false),
  consentSignedAt: z.string().optional(),
  consentReference: z.string().optional()
});

export const deviceSchema = z.object({
  customerId: z.string().min(1),
  imei: z.string().min(5),
  serialNumber: z.string().min(2),
  brand: z.string().min(2),
  model: z.string().min(1)
});

export const planSchema = z.object({
  customerId: z.string().min(1),
  deviceId: z.string().min(1),
  totalAmount: z.coerce.number().min(0),
  depositAmount: z.coerce.number().min(0),
  monthlyAmount: z.coerce.number().min(0),
  durationMonths: z.coerce.number().int().min(1),
  startDate: z.string().min(1),
  endDate: z.string().min(1)
});

export const paymentSchema = z.object({
  customerId: z.string().min(1),
  planId: z.string().min(1),
  scheduleId: z.string().optional(),
  amount: z.coerce.number().min(0.01),
  paymentMethod: z.string().min(2),
  referenceNumber: z.string().min(2),
  paidAt: z.string().min(1)
});

export const reasonSchema = z.object({
  reason: z.string().min(3)
});
