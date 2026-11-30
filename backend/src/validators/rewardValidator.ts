import { z } from 'zod';

export const createRewardSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().optional(),
  pointsRequired: z.number().positive('Points required must be positive'),
  category: z.enum(['ELECTRONICS', 'VOUCHERS', 'MERCHANDISE', 'DISCOUNT', 'CASHBACK']),
  stock: z.number().int().min(0, 'Stock cannot be negative'),
  status: z.enum(['AVAILABLE', 'OUT_OF_STOCK', 'DISCONTINUED']).optional(),
  imageUrl: z.string().url().optional().or(z.literal('')),
  validUntil: z.string().optional(),
});

export const updateRewardSchema = createRewardSchema.partial();

export const redeemRewardSchema = z.object({
  shippingAddress: z.string().optional(),
});
