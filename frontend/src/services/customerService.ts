import apiClient from './api';
import {
  CustomerDashboardData,
  ProductVerificationRequest,
  VerificationResult,
  Reward,
  Redemption,
  Transaction,
  User,
} from '../types';
import {
  mockCustomerDashboardData,
  mockRewards,
  mockRedemptions,
  mockTransactions,
  mockProducts,
  mockQRCodes,
} from './mockData';

const isMockFallbackEnabled = import.meta.env.VITE_ENABLE_MOCK_FALLBACK !== 'false';

let currentRewards = [...mockRewards];
let currentRedemptions = [...mockRedemptions];
let currentTransactions = [...mockTransactions];
let currentPoints = 1450;

export const customerService = {
  async getDashboard(): Promise<CustomerDashboardData> {
    try {
      const res = await apiClient.get<CustomerDashboardData>('/customer/dashboard');
      return res.data;
    } catch (err) {
      if (isMockFallbackEnabled) {
        return {
          ...mockCustomerDashboardData,
          pointsBalance: currentPoints,
        };
      }
      throw err;
    }
  },

  async verifyProduct(data: ProductVerificationRequest): Promise<VerificationResult> {
    try {
      const res = await apiClient.post<VerificationResult>('/customer/verify-product', data);
      return res.data;
    } catch (err) {
      if (isMockFallbackEnabled) {
        // Validation check in mock mode
        const cleanedCode = data.qrCode.trim().toUpperCase();
        const cleanedPin = data.secretPin.trim();

        if (!cleanedPin || cleanedPin.length < 4) {
          throw new Error('Invalid Secret PIN. PIN must be at least 4 digits.');
        }

        // Simulate code check
        const foundCode = mockQRCodes.find((c) => c.code.toUpperCase() === cleanedCode);
        if (foundCode && foundCode.status === 'REDEEMED') {
          throw new Error('This QR code has already been verified and redeemed.');
        }
        if (foundCode && foundCode.status === 'BLOCKED') {
          throw new Error('This product code has been suspended due to security verification failure.');
        }

        const product = mockProducts.find((p) => p.id === foundCode?.productId) || mockProducts[0];
        const earned = foundCode?.pointsValue || product.pointsPerProduct || 200;

        currentPoints += earned;

        // Record transaction
        const newTx: Transaction = {
          id: `tx-${Date.now()}`,
          type: 'EARNED',
          amount: earned,
          description: `Verified Box: ${product.name}`,
          referenceId: cleanedCode,
          createdAt: new Date().toISOString(),
          balanceAfter: currentPoints,
        };
        currentTransactions = [newTx, ...currentTransactions];

        return {
          success: true,
          message: `Product verified successfully! ${earned} loyalty points added to your balance.`,
          pointsEarned: earned,
          product: {
            id: product.id,
            name: product.name,
            sku: product.sku,
            category: product.category,
          },
          transactionId: newTx.id,
          verifiedAt: new Date().toISOString(),
        };
      }
      throw err;
    }
  },

  async getPoints(): Promise<{ pointsBalance: number; tier: string }> {
    try {
      const res = await apiClient.get<{ pointsBalance: number; tier: string }>('/customer/points');
      return res.data;
    } catch (err) {
      if (isMockFallbackEnabled) {
        return { pointsBalance: currentPoints, tier: 'Gold Tier Member' };
      }
      throw err;
    }
  },

  async getTransactions(): Promise<Transaction[]> {
    try {
      const res = await apiClient.get<Transaction[]>('/customer/transactions');
      return res.data;
    } catch (err) {
      if (isMockFallbackEnabled) return currentTransactions;
      throw err;
    }
  },

  async getRewards(): Promise<Reward[]> {
    try {
      const res = await apiClient.get<Reward[]>('/customer/rewards');
      return res.data;
    } catch (err) {
      if (isMockFallbackEnabled) return currentRewards;
      throw err;
    }
  },

  async getRedemptions(): Promise<Redemption[]> {
    try {
      const res = await apiClient.get<Redemption[]>('/customer/purchases'); // maps to purchase/redemption history
      return res.data;
    } catch (err) {
      if (isMockFallbackEnabled) return currentRedemptions;
      throw err;
    }
  },

  async redeemReward(rewardId: string, shippingAddress?: string): Promise<{ success: boolean; redemption: Redemption }> {
    try {
      const res = await apiClient.post<{ success: boolean; redemption: Redemption }>(`/customer/rewards/${rewardId}/redeem`, { shippingAddress });
      return res.data;
    } catch (err) {
      if (isMockFallbackEnabled) {
        const reward = currentRewards.find((r) => r.id === rewardId);
        if (!reward) throw new Error('Reward not found');
        if (currentPoints < reward.pointsRequired) {
          throw new Error(`Insufficient points balance. You need ${reward.pointsRequired} points but have ${currentPoints}.`);
        }

        currentPoints -= reward.pointsRequired;

        const newRedemption: Redemption = {
          id: `red-${Date.now()}`,
          rewardId: reward.id,
          rewardTitle: reward.title,
          pointsSpent: reward.pointsRequired,
          customerId: 'usr-cust-1',
          customerName: 'Alex Rivera',
          status: 'PENDING',
          shippingAddress: shippingAddress || 'Default Customer Address',
          voucherCode: reward.category === 'VOUCHERS' ? `VOUCH-${Math.random().toString(36).substring(2, 9).toUpperCase()}` : undefined,
          requestedAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };

        currentRedemptions = [newRedemption, ...currentRedemptions];

        // Record transaction
        const newTx: Transaction = {
          id: `tx-${Date.now()}`,
          type: 'REDEEMED',
          amount: -reward.pointsRequired,
          description: `Redeemed Reward: ${reward.title}`,
          referenceId: newRedemption.id,
          createdAt: new Date().toISOString(),
          balanceAfter: currentPoints,
        };
        currentTransactions = [newTx, ...currentTransactions];

        return { success: true, redemption: newRedemption };
      }
      throw err;
    }
  },

  async getProfile(): Promise<User> {
    try {
      const res = await apiClient.get<User>('/customer/profile');
      return res.data;
    } catch (err) {
      if (isMockFallbackEnabled) {
        return {
          id: 'usr-cust-1',
          name: 'Alex Rivera',
          email: 'alex.rivera@example.com',
          phone: '+1 (555) 234-5678',
          role: 'CUSTOMER',
          pointsBalance: currentPoints,
          createdAt: '2025-02-10T14:30:00Z',
        };
      }
      throw err;
    }
  },

  async updateProfile(data: Partial<User>): Promise<User> {
    try {
      const res = await apiClient.put<User>('/customer/profile', data);
      return res.data;
    } catch (err) {
      if (isMockFallbackEnabled) {
        const cached = localStorage.getItem('auth_user');
        const user = cached ? JSON.parse(cached) : {};
        const updated = { ...user, ...data };
        localStorage.setItem('auth_user', JSON.stringify(updated));
        return updated;
      }
      throw err;
    }
  },
};
