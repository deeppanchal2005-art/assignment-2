import { z } from 'zod';

export const generateCodesSchema = z.object({
  productId: z.string().min(1, 'Product ID is required'),
  quantity: z.number().int().positive().max(1000, 'Maximum 1000 codes per batch'),
  batchNumber: z.string().min(1, 'Batch number is required'),
});

export const verifyProductSchema = z.object({
  qrCode: z.string().min(1, 'QR code is required'),
  secretPin: z.string().min(4, 'PIN must be at least 4 characters'),
  dealerCode: z.string().optional(),
});
