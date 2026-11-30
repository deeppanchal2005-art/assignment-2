import { User } from '../models/User';
import { Product } from '../models/Product';
import { ProductCode } from '../models/ProductCode';
import { PointsTransaction } from '../models/PointsTransaction';
import { Reward } from '../models/Reward';
import { Redemption } from '../models/Redemption';
import { FraudLog } from '../models/FraudLog';
import { DealerProfile } from '../models/DealerProfile';
import { NotFoundError } from '../utils/errors';

export const dashboardService = {
  async getAdminDashboard() {
    const [
      totalCustomers,
      totalDealers,
      totalProducts,
      totalGeneratedQRCodes,
      totalVerifiedPurchases,
      totalRewardsRedeemed,
      pendingFraudAlerts,
    ] = await Promise.all([
      User.countDocuments({ role: 'CUSTOMER' }),
      User.countDocuments({ role: 'DEALER' }),
      Product.countDocuments(),
      ProductCode.countDocuments(),
      ProductCode.countDocuments({ status: 'REDEEMED' }),
      Redemption.countDocuments(),
      FraudLog.countDocuments({ status: 'OPEN' }),
    ]);

    // Total points issued
    const pointsIssuedResult = await PointsTransaction.aggregate([
      { $match: { type: 'EARNED' } },
      { $group: { _id: null, total: { $sum: '$points' } } },
    ]);
    const totalPointsIssued = pointsIssuedResult[0]?.total || 0;

    // Monthly purchases (last 5 months)
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const monthlyPurchases: Array<{ month: string; verifications: number; points: number }> = [];

    for (let i = 4; i >= 0; i--) {
      const date = new Date();
      date.setMonth(date.getMonth() - i);
      const monthStart = new Date(date.getFullYear(), date.getMonth(), 1);
      const monthEnd = new Date(date.getFullYear(), date.getMonth() + 1, 1);

      const verifications = await ProductCode.countDocuments({
        status: 'REDEEMED',
        redeemedAt: { $gte: monthStart, $lt: monthEnd },
      });

      const pointsResult = await PointsTransaction.aggregate([
        { $match: { type: 'EARNED', createdAt: { $gte: monthStart, $lt: monthEnd } } },
        { $group: { _id: null, total: { $sum: '$points' } } },
      ]);

      monthlyPurchases.push({
        month: monthNames[date.getMonth()],
        verifications,
        points: pointsResult[0]?.total || 0,
      });
    }

    // Rewards analytics by category
    const rewardsAnalytics = await Redemption.aggregate([
      {
        $lookup: {
          from: 'rewards',
          localField: 'rewardId',
          foreignField: '_id',
          as: 'reward',
        },
      },
      { $unwind: { path: '$reward', preserveNullAndEmptyArrays: true } },
      {
        $group: {
          _id: '$reward.category',
          redemptions: { $sum: 1 },
          value: { $sum: '$pointsUsed' },
        },
      },
      {
        $project: {
          category: { $ifNull: ['$_id', 'OTHER'] },
          redemptions: 1,
          value: 1,
          _id: 0,
        },
      },
    ]);

    // Recent activity
    const recentVerifications = await ProductCode.find({ status: 'REDEEMED' })
      .sort({ redeemedAt: -1 })
      .limit(3)
      .populate('redeemedBy', 'name')
      .populate('productId', 'name')
      .lean();

    const recentRedemptions = await Redemption.find()
      .sort({ createdAt: -1 })
      .limit(3)
      .populate('customerId', 'name')
      .lean();

    const recentActivity: any[] = [];

    for (const v of recentVerifications as any[]) {
      recentActivity.push({
        id: v._id.toString(),
        type: 'VERIFICATION',
        title: `Product Verified: ${v.productId?.name || 'Unknown'}`,
        subtitle: `by ${v.redeemedBy?.name || 'Unknown Customer'}`,
        timestamp: v.redeemedAt?.toISOString() || new Date().toISOString(),
        badgeVariant: 'success',
      });
    }

    for (const r of recentRedemptions as any[]) {
      recentActivity.push({
        id: r._id.toString(),
        type: 'REDEMPTION',
        title: `Reward Redeemed: ${r.rewardTitle}`,
        subtitle: `by ${r.customerId?.name || 'Unknown Customer'}`,
        timestamp: r.createdAt?.toISOString() || new Date().toISOString(),
        badgeVariant: 'info',
      });
    }

    // Sort by timestamp
    recentActivity.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

    return {
      metrics: {
        totalCustomers,
        totalDealers,
        totalProducts,
        totalGeneratedQRCodes,
        totalVerifiedPurchases,
        totalPointsIssued,
        totalRewardsRedeemed,
        pendingFraudAlerts,
      },
      monthlyPurchases,
      rewardsAnalytics: rewardsAnalytics.length > 0 ? rewardsAnalytics : [
        { category: 'ELECTRONICS', redemptions: 0, value: 0 },
      ],
      recentActivity: recentActivity.slice(0, 5),
    };
  },

  async getCustomerDashboard(customerId: string) {
    const user = await User.findById(customerId);
    if (!user) throw new NotFoundError('Customer not found');

    const totalVerifiedPurchases = await ProductCode.countDocuments({
      redeemedBy: customerId,
      status: 'REDEEMED',
    });

    const availableRewardsCount = await Reward.countDocuments({
      status: 'AVAILABLE',
      stock: { $gt: 0 },
    });

    // Calculate tier
    const totalEarnedResult = await PointsTransaction.aggregate([
      { $match: { customerId: user._id, type: 'EARNED' } },
      { $group: { _id: null, total: { $sum: '$points' } } },
    ]);
    const totalEarned = totalEarnedResult[0]?.total || 0;

    let tierName = 'Bronze Tier Member';
    let pointsToNextTier = 500 - totalEarned;
    if (totalEarned >= 5000) { tierName = 'Platinum Tier Member'; pointsToNextTier = 0; }
    else if (totalEarned >= 1500) { tierName = 'Gold Tier Member'; pointsToNextTier = 5000 - totalEarned; }
    else if (totalEarned >= 500) { tierName = 'Silver Tier Member'; pointsToNextTier = 1500 - totalEarned; }

    // Recent activity
    const recentTransactions = await PointsTransaction.find({ customerId })
      .sort({ createdAt: -1 })
      .limit(5)
      .lean();

    const recentActivity = recentTransactions.map((t: any) => ({
      id: t._id.toString(),
      type: t.type === 'EARNED' ? 'EARNED' : 'REDEEMED',
      title: t.description || (t.type === 'EARNED' ? 'Points Earned' : 'Points Redeemed'),
      points: t.points,
      date: t.createdAt?.toISOString() || new Date().toISOString(),
    }));

    return {
      pointsBalance: user.pointsBalance,
      totalVerifiedPurchases,
      availableRewardsCount,
      pointsToNextTier: Math.max(0, pointsToNextTier),
      tierName,
      recentActivity,
    };
  },
};
