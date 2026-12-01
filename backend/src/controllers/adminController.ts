import { Response, NextFunction } from 'express';
import { User } from '../models/User';
import { DealerProfile } from '../models/DealerProfile';
import { ProductCode } from '../models/ProductCode';
import { PointsTransaction } from '../models/PointsTransaction';
import { Redemption } from '../models/Redemption';
import { dashboardService } from '../services/dashboardService';
import { productService } from '../services/productService';
import { codeService } from '../services/codeService';
import { rewardService } from '../services/rewardService';
import { fraudService } from '../services/fraudService';
import { AuthRequest } from '../types';
import { NotFoundError } from '../utils/errors';
import { generateSecureCode } from '../utils/crypto';

export const adminController = {
  // ── Dashboard ──
  async getDashboard(_req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const data = await dashboardService.getAdminDashboard();
      res.json(data);
    } catch (err) {
      next(err);
    }
  },

  // ── Customers ──
  async getCustomers(_req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const users = await User.find({ role: 'CUSTOMER' }).sort({ createdAt: -1 }).lean();

      const customers = await Promise.all(
        users.map(async (u: any) => {
          const totalEarnedResult = await PointsTransaction.aggregate([
            { $match: { customerId: u._id, type: 'EARNED' } },
            { $group: { _id: null, total: { $sum: '$points' } } },
          ]);
          const verifiedCount = await ProductCode.countDocuments({
            redeemedBy: u._id,
            status: 'REDEEMED',
          });
          const redeemedRewards = await Redemption.countDocuments({ customerId: u._id });

          return {
            id: u._id.toString(),
            name: u.name,
            email: u.email,
            phone: u.phone || '',
            status: u.status,
            pointsBalance: u.pointsBalance || 0,
            totalPointsEarned: totalEarnedResult[0]?.total || 0,
            verifiedPurchasesCount: verifiedCount,
            redeemedRewardsCount: redeemedRewards,
            lastActive: u.updatedAt?.toISOString() || u.createdAt?.toISOString(),
            createdAt: u.createdAt?.toISOString(),
          };
        })
      );

      res.json(customers);
    } catch (err) {
      next(err);
    }
  },

  async getCustomerById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const user = await User.findById(req.params.id);
      if (!user || user.role !== 'CUSTOMER') throw new NotFoundError('Customer not found');
      res.json(user.toJSON());
    } catch (err) {
      next(err);
    }
  },

  async updateCustomerStatus(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const user = await User.findByIdAndUpdate(
        req.params.id,
        { status: req.body.status },
        { new: true }
      );
      if (!user) throw new NotFoundError('Customer not found');
      res.json(user.toJSON());
    } catch (err) {
      next(err);
    }
  },

  // ── Dealers ──
  async getDealers(_req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const users = await User.find({ role: 'DEALER' }).sort({ createdAt: -1 }).lean();

      const dealers = await Promise.all(
        users.map(async (u: any) => {
          const profile = await DealerProfile.findOne({ userId: u._id }).lean() as any;

          const distributions = await (await import('../models/Distribution')).Distribution.find({ dealerId: u._id });
          const totalDistributed = distributions.reduce((sum: number, d: any) => sum + d.quantity, 0);
          const verifiedCodes = await ProductCode.countDocuments({ dealerId: u._id, status: 'REDEEMED' });

          return {
            id: u._id.toString(),
            name: u.name,
            businessName: profile?.businessName || '',
            dealerCode: profile?.dealerCode || '',
            email: u.email,
            phone: u.phone || profile?.contactNumber || '',
            territory: profile?.territory || '',
            status: profile?.status || 'PENDING',
            totalBoxesDistributed: totalDistributed,
            totalBoxesVerified: verifiedCodes,
            verificationRatePercentage: totalDistributed > 0
              ? Math.round((verifiedCodes / totalDistributed) * 1000) / 10
              : 0,
            commissionBalance: profile?.commissionBalance || 0,
            joinedAt: u.createdAt?.toISOString(),
          };
        })
      );

      res.json(dealers);
    } catch (err) {
      next(err);
    }
  },

  async createDealer(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { name, email, phone, businessName, territory, dealerCode, password } = req.body;

      const user = new User({
        name,
        email,
        passwordHash: password,
        phone,
        role: 'DEALER',
      });
      await user.save();

      const code = dealerCode || `DLR-${generateSecureCode(6)}`;
      const profile = await DealerProfile.create({
        userId: user._id,
        businessName,
        dealerCode: code.toUpperCase(),
        contactNumber: phone,
        territory,
        status: 'ACTIVE',
      });

      res.status(201).json({
        id: user._id.toString(),
        name: user.name,
        businessName: profile.businessName,
        dealerCode: profile.dealerCode,
        email: user.email,
        phone: user.phone || '',
        territory: profile.territory || '',
        status: profile.status,
        totalBoxesDistributed: 0,
        totalBoxesVerified: 0,
        verificationRatePercentage: 0,
        commissionBalance: 0,
        joinedAt: user.createdAt.toISOString(),
      });
    } catch (err) {
      next(err);
    }
  },

  async getDealerById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const user = await User.findById(req.params.id);
      if (!user || user.role !== 'DEALER') throw new NotFoundError('Dealer not found');

      const profile = await DealerProfile.findOne({ userId: user._id });
      res.json({
        id: user._id.toString(),
        name: user.name,
        businessName: profile?.businessName || '',
        dealerCode: profile?.dealerCode || '',
        email: user.email,
        phone: user.phone || '',
        territory: profile?.territory || '',
        status: profile?.status || 'PENDING',
      });
    } catch (err) {
      next(err);
    }
  },

  async updateDealer(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const user = await User.findByIdAndUpdate(
        req.params.id,
        { name: req.body.name, phone: req.body.phone },
        { new: true }
      );
      if (!user) throw new NotFoundError('Dealer not found');

      if (req.body.businessName || req.body.territory) {
        await DealerProfile.findOneAndUpdate(
          { userId: user._id },
          { businessName: req.body.businessName, territory: req.body.territory },
          { new: true }
        );
      }

      res.json(user.toJSON());
    } catch (err) {
      next(err);
    }
  },

  async updateDealerStatus(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const profile = await DealerProfile.findOneAndUpdate(
        { userId: req.params.id },
        { status: req.body.status },
        { new: true }
      );
      if (!profile) throw new NotFoundError('Dealer not found');
      res.json(profile.toJSON());
    } catch (err) {
      next(err);
    }
  },

  // ── Products ──
  async getProducts(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const products = await productService.getAllProducts({
        status: req.query.status as string,
        category: req.query.category as string,
      });
      res.json(products);
    } catch (err) {
      next(err);
    }
  },

  async createProduct(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const product = await productService.createProduct(req.body);
      res.status(201).json(product);
    } catch (err) {
      next(err);
    }
  },

  async getProductById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const product = await productService.getProductById(req.params.id as string);
      res.json(product);
    } catch (err) {
      next(err);
    }
  },

  async updateProduct(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const product = await productService.updateProduct(req.params.id as string, req.body);
      res.json(product);
    } catch (err) {
      next(err);
    }
  },

  async deleteProduct(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const result = await productService.deleteProduct(req.params.id as string);
      res.json(result);
    } catch (err) {
      next(err);
    }
  },

  // ── Codes ──
  async getCodes(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const codes = await codeService.getAllCodes({
        status: req.query.status as string,
        productId: req.query.productId as string,
        batchId: req.query.batchId as string,
      });
      res.json(codes);
    } catch (err) {
      next(err);
    }
  },

  async generateCodes(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { productId, quantity, batchNumber } = req.body;
      const result = await codeService.generateCodes(productId, quantity, batchNumber);
      res.status(201).json({
        generatedCount: result.generatedCount,
        batchNumber: result.batchNumber,
      });
    } catch (err) {
      next(err);
    }
  },

  async getCodeById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const code = await codeService.getCodeById(req.params.id as string);
      res.json(code);
    } catch (err) {
      next(err);
    }
  },

  async updateCodeStatus(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const code = await codeService.updateCodeStatus(req.params.id as string, req.body.status);
      res.json(code);
    } catch (err) {
      next(err);
    }
  },

  async exportBatch(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const batch = await codeService.exportBatch(req.params.batchId as string);
      res.json(batch);
    } catch (err) {
      next(err);
    }
  },

  // ── Rewards ──
  async getRewards(_req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const rewards = await rewardService.getAllRewards();
      res.json(rewards);
    } catch (err) {
      next(err);
    }
  },

  async createReward(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const reward = await rewardService.createReward(req.body);
      res.status(201).json(reward);
    } catch (err) {
      next(err);
    }
  },

  async updateReward(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const reward = await rewardService.updateReward(req.params.id as string, req.body);
      res.json(reward);
    } catch (err) {
      next(err);
    }
  },

  async deleteReward(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const result = await rewardService.deleteReward(req.params.id as string);
      res.json(result);
    } catch (err) {
      next(err);
    }
  },

  // ── Fraud Alerts ──
  async getFraudAlerts(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const alerts = await fraudService.getFraudAlerts({
        status: req.query.status as string,
        severity: req.query.severity as string,
      });
      res.json(alerts);
    } catch (err) {
      next(err);
    }
  },

  async updateFraudAlertStatus(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const alert = await fraudService.updateFraudAlertStatus(req.params.id as string, req.body.status);
      res.json(alert);
    } catch (err) {
      next(err);
    }
  },

  // ── Reports ──
  async getReports(_req: AuthRequest, res: Response, next: NextFunction) {
    try {
      // Customer growth (last 5 months)
      const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      const customerGrowth: Array<{ month: string; customers: number }> = [];

      for (let i = 4; i >= 0; i--) {
        const date = new Date();
        date.setMonth(date.getMonth() - i);
        const monthEnd = new Date(date.getFullYear(), date.getMonth() + 1, 1);
        const count = await User.countDocuments({
          role: 'CUSTOMER',
          createdAt: { $lt: monthEnd },
        });
        customerGrowth.push({ month: monthNames[date.getMonth()], customers: count });
      }

      // Points distribution by category
      const pointDistribution = await PointsTransaction.aggregate([
        { $match: { type: 'EARNED' } },
        {
          $lookup: {
            from: 'productcodes',
            let: { refId: '$referenceId' },
            pipeline: [{ $match: { $expr: { $eq: ['$uniqueCode', '$$refId'] } } }],
            as: 'code',
          },
        },
        { $unwind: { path: '$code', preserveNullAndEmptyArrays: true } },
        {
          $lookup: {
            from: 'products',
            localField: 'code.productId',
            foreignField: '_id',
            as: 'product',
          },
        },
        { $unwind: { path: '$product', preserveNullAndEmptyArrays: true } },
        {
          $group: {
            _id: { $ifNull: ['$product.category', 'Other'] },
            points: { $sum: '$points' },
          },
        },
        { $project: { category: '$_id', points: 1, _id: 0 } },
      ]);

      // Product performance
      const productPerformance = await ProductCode.aggregate([
        { $match: { status: 'REDEEMED' } },
        {
          $lookup: {
            from: 'products',
            localField: 'productId',
            foreignField: '_id',
            as: 'product',
          },
        },
        { $unwind: '$product' },
        {
          $group: {
            _id: '$product.name',
            boxesVerified: { $sum: 1 },
          },
        },
        { $project: { product: '$_id', boxesVerified: 1, _id: 0 } },
        { $sort: { boxesVerified: -1 } },
        { $limit: 10 },
      ]);

      res.json({
        customerGrowth,
        pointDistribution: pointDistribution.length > 0 ? pointDistribution : [{ category: 'General', points: 0 }],
        productPerformance: productPerformance.length > 0 ? productPerformance : [{ product: 'No data', boxesVerified: 0 }],
      });
    } catch (err) {
      next(err);
    }
  },
};
