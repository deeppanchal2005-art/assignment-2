import { User } from '../models/User';
import { PointsTransaction } from '../models/PointsTransaction';
import { NotFoundError } from '../utils/errors';

const getTier = (totalEarned: number): { tierName: string; pointsToNextTier: number } => {
  if (totalEarned >= 5000) return { tierName: 'Platinum Tier Member', pointsToNextTier: 0 };
  if (totalEarned >= 1500) return { tierName: 'Gold Tier Member', pointsToNextTier: 5000 - totalEarned };
  if (totalEarned >= 500) return { tierName: 'Silver Tier Member', pointsToNextTier: 1500 - totalEarned };
  return { tierName: 'Bronze Tier Member', pointsToNextTier: 500 - totalEarned };
};

export const pointsService = {
  async getPointsBalance(customerId: string) {
    const user = await User.findById(customerId);
    if (!user) {
      throw new NotFoundError('Customer not found');
    }

    // Calculate total earned for tier
    const totalEarnedResult = await PointsTransaction.aggregate([
      { $match: { customerId: user._id, type: 'EARNED' } },
      { $group: { _id: null, total: { $sum: '$points' } } },
    ]);

    const totalEarned = totalEarnedResult[0]?.total || 0;
    const { tierName } = getTier(totalEarned);

    return {
      pointsBalance: user.pointsBalance,
      tier: tierName,
    };
  },

  async getTransactionHistory(customerId: string) {
    const transactions = await PointsTransaction.find({ customerId })
      .sort({ createdAt: -1 })
      .lean();

    return transactions.map((t: any) => ({
      id: t._id.toString(),
      type: t.type,
      amount: t.points,
      description: t.description,
      referenceId: t.referenceId,
      createdAt: t.createdAt?.toISOString(),
      balanceAfter: t.balanceAfter,
    }));
  },
};
