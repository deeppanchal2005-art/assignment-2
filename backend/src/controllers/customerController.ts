import { Response, NextFunction } from 'express';
import { dashboardService } from '../services/dashboardService';
import { verificationService } from '../services/verificationService';
import { pointsService } from '../services/pointsService';
import { rewardService } from '../services/rewardService';
import { User } from '../models/User';
import { Redemption } from '../models/Redemption';
import { AuthRequest } from '../types';
import { NotFoundError } from '../utils/errors';

export const customerController = {
  async getDashboard(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const data = await dashboardService.getCustomerDashboard(req.user!.id);
      res.json(data);
    } catch (err) {
      next(err);
    }
  },

  async verifyProduct(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const result = await verificationService.verifyProduct(
        req.user!.id,
        req.body.qrCode,
        req.body.secretPin,
        req.body.dealerCode
      );
      res.json(result);
    } catch (err) {
      next(err);
    }
  },

  async getPoints(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const result = await pointsService.getPointsBalance(req.user!.id);
      res.json(result);
    } catch (err) {
      next(err);
    }
  },

  async getTransactions(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const transactions = await pointsService.getTransactionHistory(req.user!.id);
      res.json(transactions);
    } catch (err) {
      next(err);
    }
  },

  async getPurchases(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const redemptions = await Redemption.find({ customerId: req.user!.id })
        .sort({ createdAt: -1 })
        .lean();

      const result = redemptions.map((r: any) => ({
        id: r._id.toString(),
        rewardId: r.rewardId.toString(),
        rewardTitle: r.rewardTitle,
        pointsSpent: r.pointsUsed,
        customerId: r.customerId.toString(),
        status: r.status,
        voucherCode: r.voucherCode,
        shippingAddress: r.shippingAddress,
        requestedAt: r.createdAt?.toISOString(),
        updatedAt: r.updatedAt?.toISOString(),
      }));

      res.json(result);
    } catch (err) {
      next(err);
    }
  },

  async getRewards(_req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const rewards = await rewardService.getAvailableRewards();
      res.json(rewards);
    } catch (err) {
      next(err);
    }
  },

  async redeemReward(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const result = await rewardService.redeemReward(
        req.user!.id,
        req.params.id as string,
        req.body.shippingAddress
      );
      res.json(result);
    } catch (err) {
      next(err);
    }
  },

  async getProfile(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const user = await User.findById(req.user!.id);
      if (!user) throw new NotFoundError('User not found');

      res.json({
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        pointsBalance: user.pointsBalance,
        createdAt: user.createdAt.toISOString(),
      });
    } catch (err) {
      next(err);
    }
  },

  async updateProfile(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const user = await User.findByIdAndUpdate(
        req.user!.id,
        {
          ...(req.body.name && { name: req.body.name }),
          ...(req.body.phone && { phone: req.body.phone }),
          ...(req.body.avatar && { avatar: req.body.avatar }),
        },
        { new: true, runValidators: true }
      );

      if (!user) throw new NotFoundError('User not found');

      res.json({
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        pointsBalance: user.pointsBalance,
        avatar: user.avatar,
        createdAt: user.createdAt.toISOString(),
      });
    } catch (err) {
      next(err);
    }
  },
};
