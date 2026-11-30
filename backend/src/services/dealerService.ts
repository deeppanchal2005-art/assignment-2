import { User } from '../models/User';
import { DealerProfile } from '../models/DealerProfile';
import { Distribution } from '../models/Distribution';
import { ProductCode } from '../models/ProductCode';
import { NotFoundError } from '../utils/errors';

export const dealerService = {
  async getDealerDashboard(userId: string) {
    const profile = await DealerProfile.findOne({ userId });
    if (!profile) throw new NotFoundError('Dealer profile not found');

    const distributions = await Distribution.find({ dealerId: userId });
    const totalDistributed = distributions.reduce((sum, d) => sum + d.quantity, 0);

    const verifiedCodes = await ProductCode.countDocuments({
      dealerId: userId,
      status: 'REDEEMED',
    });

    const totalCodes = await ProductCode.countDocuments({ dealerId: userId });
    const verificationRate = totalCodes > 0 ? (verifiedCodes / totalCodes) * 100 : 0;

    // Get unique retailer names
    const retailers = await Distribution.distinct('retailerName', { dealerId: userId });

    // Monthly distributions (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const monthlyDistributions: Array<{ month: string; distributed: number; verified: number }> = [];

    for (let i = 5; i >= 0; i--) {
      const date = new Date();
      date.setMonth(date.getMonth() - i);
      const monthStart = new Date(date.getFullYear(), date.getMonth(), 1);
      const monthEnd = new Date(date.getFullYear(), date.getMonth() + 1, 1);

      const distCount = await Distribution.aggregate([
        { $match: { dealerId: { $eq: userId }, dispatchedDate: { $gte: monthStart, $lt: monthEnd } } },
        { $group: { _id: null, total: { $sum: '$quantity' } } },
      ]);

      monthlyDistributions.push({
        month: monthNames[date.getMonth()],
        distributed: distCount[0]?.total || 0,
        verified: 0,
      });
    }

    // Recent dispatches
    const recentDists = await Distribution.find({ dealerId: userId })
      .sort({ dispatchedDate: -1 })
      .limit(5)
      .lean();

    return {
      metrics: {
        totalDistributedBoxes: totalDistributed,
        verifiedBoxes: verifiedCodes,
        verificationRate: Math.round(verificationRate * 10) / 10,
        activeRetailers: retailers.length,
        dealerIncentivePoints: profile.commissionBalance,
      },
      monthlyDistributions,
      recentDispatches: recentDists.map((d: any) => ({
        id: d._id.toString(),
        productName: d.productName || 'Unknown Product',
        batchNumber: d.batchId || '',
        boxes: d.quantity,
        dispatchDate: d.dispatchedDate?.toISOString()?.split('T')[0] || '',
        status: d.status,
      })),
    };
  },

  async getDealerProfile(userId: string) {
    const user = await User.findById(userId);
    if (!user) throw new NotFoundError('User not found');

    const profile = await DealerProfile.findOne({ userId });
    if (!profile) throw new NotFoundError('Dealer profile not found');

    const distributions = await Distribution.find({ dealerId: userId });
    const totalDistributed = distributions.reduce((sum, d) => sum + d.quantity, 0);

    const verifiedCodes = await ProductCode.countDocuments({
      dealerId: userId,
      status: 'REDEEMED',
    });

    return {
      id: user._id.toString(),
      name: user.name,
      businessName: profile.businessName,
      dealerCode: profile.dealerCode,
      email: user.email,
      phone: user.phone || profile.contactNumber || '',
      territory: profile.territory || '',
      status: profile.status,
      totalBoxesDistributed: totalDistributed,
      totalBoxesVerified: verifiedCodes,
      verificationRatePercentage: totalDistributed > 0
        ? Math.round((verifiedCodes / totalDistributed) * 1000) / 10
        : 0,
      commissionBalance: profile.commissionBalance,
      joinedAt: user.createdAt.toISOString(),
    };
  },

  async getInventory(userId: string) {
    const distributions = await Distribution.find({ dealerId: userId }).lean();

    // Group by product/batch
    const inventoryMap = new Map<string, any>();

    for (const dist of distributions as any[]) {
      const key = `${dist.productName}-${dist.batchId}`;
      if (!inventoryMap.has(key)) {
        inventoryMap.set(key, {
          sku: dist.batchId || 'N/A',
          productName: dist.productName || 'Unknown',
          batchNumber: dist.batchId || '',
          boxesInWarehouse: 0,
          boxesDispatched: dist.quantity,
          boxesVerified: 0,
          verificationRate: 0,
        });
      } else {
        const existing = inventoryMap.get(key);
        existing.boxesDispatched += dist.quantity;
      }
    }

    return Array.from(inventoryMap.values());
  },

  async getDistributions(userId: string) {
    const distributions = await Distribution.find({ dealerId: userId })
      .sort({ dispatchedDate: -1 })
      .lean();

    return distributions.map((d: any) => ({
      id: d._id.toString(),
      batchNumber: d.batchId || '',
      productName: d.productName || 'Unknown Product',
      retailerName: d.retailerName || '',
      quantity: d.quantity,
      dispatchedDate: d.dispatchedDate?.toISOString()?.split('T')[0] || '',
      status: d.status,
    }));
  },

  async recordDistribution(userId: string, data: {
    batchNumber: string;
    productName: string;
    retailerName: string;
    quantity: number;
  }) {
    const distribution = await Distribution.create({
      dealerId: userId,
      productName: data.productName,
      batchId: data.batchNumber,
      quantity: data.quantity,
      retailerName: data.retailerName,
      status: 'IN_TRANSIT',
    });

    return distribution.toJSON();
  },

  async getPerformance(userId: string) {
    const distributions = await Distribution.find({ dealerId: userId });
    const currentMonth = new Date();
    const monthStart = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1);

    const currentMonthDists = distributions.filter(
      (d) => d.dispatchedDate >= monthStart
    );
    const currentMonthAchieved = currentMonthDists.reduce((sum, d) => sum + d.quantity, 0);

    const monthlyTarget = 1000;
    const completionPercentage = Math.min(
      Math.round((currentMonthAchieved / monthlyTarget) * 100),
      100
    );

    let bonusTier = 'Standard Dealer';
    if (currentMonthAchieved >= 1000) bonusTier = 'Tier 1 Platinum Dealer';
    else if (currentMonthAchieved >= 800) bonusTier = 'Tier 2 Gold Dealer';
    else if (currentMonthAchieved >= 500) bonusTier = 'Tier 3 Silver Dealer';

    return {
      monthlyTargetBoxes: monthlyTarget,
      currentMonthAchieved,
      completionPercentage,
      bonusTier,
      tierThresholds: [
        { tier: 'Silver', volume: 500, commissionPerBox: '$1.00' },
        { tier: 'Gold', volume: 800, commissionPerBox: '$1.50' },
        { tier: 'Platinum', volume: 1000, commissionPerBox: '$2.00' },
      ],
    };
  },
};
