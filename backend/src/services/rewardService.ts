import mongoose from 'mongoose';
import { Reward } from '../models/Reward';
import { Redemption } from '../models/Redemption';
import { User } from '../models/User';
import { PointsTransaction } from '../models/PointsTransaction';
import { NotFoundError, ValidationError } from '../utils/errors';
import { generateSecureCode } from '../utils/crypto';

export const rewardService = {
  async getAllRewards() {
    const rewards = await Reward.find().sort({ createdAt: -1 });
    return rewards.map((r) => r.toJSON());
  },

  async getAvailableRewards() {
    const rewards = await Reward.find({
      status: 'AVAILABLE',
      stock: { $gt: 0 },
    }).sort({ pointsRequired: 1 });
    return rewards.map((r) => r.toJSON());
  },

  async getRewardById(id: string) {
    const reward = await Reward.findById(id);
    if (!reward) throw new NotFoundError('Reward not found');
    return reward.toJSON();
  },

  async createReward(data: {
    title: string;
    description?: string;
    pointsRequired: number;
    category: string;
    stock: number;
    status?: string;
    imageUrl?: string;
    validUntil?: string;
  }) {
    const reward = new Reward({
      ...data,
      validUntil: data.validUntil ? new Date(data.validUntil) : undefined,
    });
    await reward.save();
    return reward.toJSON();
  },

  async updateReward(id: string, data: any) {
    if (data.validUntil) {
      data.validUntil = new Date(data.validUntil);
    }

    const reward = await Reward.findByIdAndUpdate(id, data, {
      new: true,
      runValidators: true,
    });

    if (!reward) throw new NotFoundError('Reward not found');
    return reward.toJSON();
  },

  async deleteReward(id: string) {
    const reward = await Reward.findByIdAndDelete(id);
    if (!reward) throw new NotFoundError('Reward not found');
    return { success: true };
  },

  async redeemReward(customerId: string, rewardId: string, shippingAddress?: string) {
    // 1. Find reward
    const reward = await Reward.findById(rewardId);
    if (!reward) throw new NotFoundError('Reward not found');

    if (reward.status !== 'AVAILABLE') {
      throw new ValidationError('This reward is not currently available');
    }

    if (reward.stock <= 0) {
      throw new ValidationError('This reward is out of stock');
    }

    // 2. Check customer points
    const customer = await User.findById(customerId);
    if (!customer) throw new NotFoundError('Customer not found');

    if (customer.pointsBalance < reward.pointsRequired) {
      throw new ValidationError(
        `Insufficient points balance. You need ${reward.pointsRequired} points but have ${customer.pointsBalance}.`
      );
    }

    // 3. Atomically decrement stock
    const updatedReward = await Reward.findOneAndUpdate(
      { _id: rewardId, stock: { $gt: 0 } },
      { $inc: { stock: -1 } },
      { new: true }
    );

    if (!updatedReward) {
      throw new ValidationError('This reward is out of stock');
    }

    // Update status if stock is now 0
    if (updatedReward.stock === 0) {
      updatedReward.status = 'OUT_OF_STOCK';
      await updatedReward.save();
    }

    // 4. Deduct points
    const updatedCustomer = await User.findByIdAndUpdate(
      customerId,
      { $inc: { pointsBalance: -reward.pointsRequired } },
      { new: true }
    );

    if (!updatedCustomer) {
      // Rollback stock
      await Reward.findByIdAndUpdate(rewardId, { $inc: { stock: 1 } });
      throw new ValidationError('Failed to deduct points');
    }

    // 5. Generate voucher code for VOUCHERS category
    const voucherCode = reward.category === 'VOUCHERS'
      ? `VOUCH-${generateSecureCode(8)}`
      : undefined;

    // 6. Create redemption
    const redemption = await Redemption.create({
      customerId,
      rewardId,
      rewardTitle: reward.title,
      pointsUsed: reward.pointsRequired,
      status: 'PENDING',
      voucherCode,
      shippingAddress,
      redemptionCode: generateSecureCode(10),
    });

    // 7. Create points transaction
    await PointsTransaction.create({
      customerId,
      type: 'REDEEMED',
      points: -reward.pointsRequired,
      referenceId: redemption._id.toString(),
      description: `Redeemed Reward: ${reward.title}`,
      balanceAfter: updatedCustomer.pointsBalance,
    });

    return {
      success: true,
      redemption: redemption.toJSON(),
    };
  },
};
