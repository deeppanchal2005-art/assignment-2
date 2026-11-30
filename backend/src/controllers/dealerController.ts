import { Response, NextFunction } from 'express';
import { dealerService } from '../services/dealerService';
import { AuthRequest } from '../types';

export const dealerController = {
  async getDashboard(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const data = await dealerService.getDealerDashboard(req.user!.id);
      res.json(data);
    } catch (err) {
      next(err);
    }
  },

  async getProfile(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const profile = await dealerService.getDealerProfile(req.user!.id);
      res.json(profile);
    } catch (err) {
      next(err);
    }
  },

  async getInventory(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const inventory = await dealerService.getInventory(req.user!.id);
      res.json(inventory);
    } catch (err) {
      next(err);
    }
  },

  async getDistributions(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const distributions = await dealerService.getDistributions(req.user!.id);
      res.json(distributions);
    } catch (err) {
      next(err);
    }
  },

  async recordDistribution(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const distribution = await dealerService.recordDistribution(req.user!.id, req.body);
      res.status(201).json(distribution);
    } catch (err) {
      next(err);
    }
  },

  async getPerformance(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const performance = await dealerService.getPerformance(req.user!.id);
      res.json(performance);
    } catch (err) {
      next(err);
    }
  },
};
