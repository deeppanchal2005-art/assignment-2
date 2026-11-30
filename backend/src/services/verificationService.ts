import { ProductCode } from '../models/ProductCode';
import { Product } from '../models/Product';
import { User } from '../models/User';
import { PointsTransaction } from '../models/PointsTransaction';
import { FraudLog } from '../models/FraudLog';
import { NotFoundError, ValidationError, AppError } from '../utils/errors';
import { verifyPin } from '../utils/crypto';
import { VerificationResultType } from '../types';

const MAX_FAILED_ATTEMPTS = 5;

export const verificationService = {
  async verifyProduct(
    customerId: string,
    qrCode: string,
    secretPin: string,
    _dealerCode?: string
  ): Promise<VerificationResultType> {
    // 1. Find the product code
    const code = await ProductCode.findOne({
      uniqueCode: qrCode.trim().toUpperCase(),
    }).select('+pinHash');

    if (!code) {
      // Don't reveal whether code or PIN is wrong
      throw new ValidationError('Invalid product code or PIN');
    }

    // 2. Check code status
    if (code.status === 'REDEEMED') {
      throw new ValidationError('This QR code has already been verified and redeemed.');
    }

    if (code.status === 'BLOCKED' || code.status === 'DISABLED') {
      throw new ValidationError('This product code has been suspended due to security verification failure.');
    }

    if (code.status === 'EXPIRED') {
      throw new ValidationError('This product code has expired.');
    }

    // 3. Check failed attempts
    if (code.failedAttempts >= MAX_FAILED_ATTEMPTS) {
      // Auto-block the code
      await ProductCode.findByIdAndUpdate(code._id, { status: 'BLOCKED' });

      await FraudLog.create({
        userId: customerId,
        productCodeId: code._id,
        eventType: 'REPEATED_INVALID_PIN',
        description: `Code ${code.uniqueCode} blocked after ${MAX_FAILED_ATTEMPTS} failed PIN attempts`,
        severity: 'HIGH',
        qrCode: code.uniqueCode,
      });

      throw new ValidationError('This product code has been suspended due to security verification failure.');
    }

    // 4. Verify PIN
    const isPinValid = await verifyPin(secretPin.trim(), code.pinHash);

    if (!isPinValid) {
      // Increment failed attempts
      code.failedAttempts += 1;
      code.lastFailedAttempt = new Date();
      await code.save();

      // Log fraud if attempts >= 3
      if (code.failedAttempts >= 3) {
        const user = await User.findById(customerId);
        await FraudLog.create({
          userId: customerId,
          productCodeId: code._id,
          eventType: 'REPEATED_INVALID_PIN',
          description: `${code.failedAttempts} failed PIN attempts for code ${code.uniqueCode}`,
          severity: code.failedAttempts >= 4 ? 'HIGH' : 'MEDIUM',
          customerEmail: user?.email,
          qrCode: code.uniqueCode,
        });
      }

      throw new ValidationError('Invalid product code or PIN');
    }

    // 5. Atomically mark as redeemed (prevents race conditions)
    const updatedCode = await ProductCode.findOneAndUpdate(
      { _id: code._id, status: 'ACTIVE' },
      {
        status: 'REDEEMED',
        redeemedBy: customerId,
        redeemedAt: new Date(),
      },
      { new: true }
    );

    if (!updatedCode) {
      throw new ValidationError('This QR code has already been verified and redeemed.');
    }

    // 6. Get product details
    const product = await Product.findById(code.productId);
    if (!product) {
      throw new AppError('Product not found for this code', 500);
    }

    const pointsEarned = code.pointsValue || product.pointsPerUnit;

    // 7. Update customer points balance
    const user = await User.findByIdAndUpdate(
      customerId,
      { $inc: { pointsBalance: pointsEarned } },
      { new: true }
    );

    if (!user) {
      throw new NotFoundError('Customer not found');
    }

    // 8. Create points transaction
    const transaction = await PointsTransaction.create({
      customerId,
      type: 'EARNED',
      points: pointsEarned,
      referenceId: code.uniqueCode,
      description: `Verified Box: ${product.name}`,
      balanceAfter: user.pointsBalance,
    });

    // 9. Return result matching frontend VerificationResult shape
    return {
      success: true,
      message: `Product verified successfully! ${pointsEarned} loyalty points added to your balance.`,
      pointsEarned,
      product: {
        id: product._id.toString(),
        name: product.name,
        sku: product.sku,
        category: product.category,
      },
      transactionId: transaction._id.toString(),
      verifiedAt: new Date().toISOString(),
    };
  },
};
