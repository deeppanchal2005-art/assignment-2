import { z } from 'zod';

export const createDealerSchema = z.object({
  name: z.string().min(2, 'Name is required'),
  email: z.string().email('Invalid email address'),
  phone: z.string().min(1, 'Phone is required'),
  businessName: z.string().min(1, 'Business name is required'),
  territory: z.string().optional(),
  dealerCode: z.string().optional(),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

export const updateDealerSchema = z.object({
  name: z.string().min(2).optional(),
  phone: z.string().optional(),
  businessName: z.string().optional(),
  territory: z.string().optional(),
});

export const updateDealerStatusSchema = z.object({
  status: z.enum(['ACTIVE', 'INACTIVE', 'PENDING']),
});
