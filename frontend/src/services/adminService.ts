import apiClient from './api';
import {
  AdminDashboardData,
  Customer,
  Dealer,
  Product,
  QRCodeItem,
  Reward,
  FraudAlert,
} from '../types';
import {
  mockAdminDashboardData,
  mockCustomers,
  mockDealers,
  mockProducts,
  mockQRCodes,
  mockRewards,
  mockFraudAlerts,
} from './mockData';

const isMockFallbackEnabled = import.meta.env.VITE_ENABLE_MOCK_FALLBACK !== 'false';

// In-memory stores for runtime mock mutations
let currentProducts = [...mockProducts];
let currentQRCodes = [...mockQRCodes];
let currentRewards = [...mockRewards];
let currentCustomers = [...mockCustomers];
let currentDealers = [...mockDealers];
let currentFraudAlerts = [...mockFraudAlerts];

export const adminService = {
  async getDashboard(): Promise<AdminDashboardData> {
    try {
      const res = await apiClient.get<AdminDashboardData>('/admin/dashboard');
      return res.data;
    } catch (err) {
      if (isMockFallbackEnabled) {
        console.warn('[API Fallback] Using mock admin dashboard data');
        return mockAdminDashboardData;
      }
      throw err;
    }
  },

  async getCustomers(): Promise<Customer[]> {
    try {
      const res = await apiClient.get<Customer[]>('/admin/customers');
      return res.data;
    } catch (err) {
      if (isMockFallbackEnabled) return currentCustomers;
      throw err;
    }
  },

  async getDealers(): Promise<Dealer[]> {
    try {
      const res = await apiClient.get<Dealer[]>('/admin/dealers');
      return res.data;
    } catch (err) {
      if (isMockFallbackEnabled) return currentDealers;
      throw err;
    }
  },

  async createDealer(data: Partial<Dealer>): Promise<Dealer> {
    try {
      const res = await apiClient.post<Dealer>('/admin/dealers', data);
      return res.data;
    } catch (err) {
      if (isMockFallbackEnabled) {
        const newDealer: Dealer = {
          id: `usr-deal-${Date.now()}`,
          name: data.name || '',
          businessName: data.businessName || '',
          dealerCode: data.dealerCode || `DLR-${Math.floor(100 + Math.random() * 900)}`,
          email: data.email || '',
          phone: data.phone || '',
          territory: data.territory || 'General Territory',
          status: 'ACTIVE',
          totalBoxesDistributed: 0,
          totalBoxesVerified: 0,
          verificationRatePercentage: 0,
          commissionBalance: 0,
          joinedAt: new Date().toISOString(),
        };
        currentDealers = [newDealer, ...currentDealers];
        return newDealer;
      }
      throw err;
    }
  },

  async getProducts(): Promise<Product[]> {
    try {
      const res = await apiClient.get<Product[]>('/admin/products');
      return res.data;
    } catch (err) {
      if (isMockFallbackEnabled) return currentProducts;
      throw err;
    }
  },

  async createProduct(data: Omit<Product, 'id' | 'createdAt'>): Promise<Product> {
    try {
      const res = await apiClient.post<Product>('/admin/products', data);
      return res.data;
    } catch (err) {
      if (isMockFallbackEnabled) {
        const newProduct: Product = {
          ...data,
          id: `prod-${Date.now()}`,
          createdAt: new Date().toISOString(),
        };
        currentProducts = [newProduct, ...currentProducts];
        return newProduct;
      }
      throw err;
    }
  },

  async updateProduct(id: string, data: Partial<Product>): Promise<Product> {
    try {
      const res = await apiClient.put<Product>(`/admin/products/${id}`, data);
      return res.data;
    } catch (err) {
      if (isMockFallbackEnabled) {
        currentProducts = currentProducts.map((p) => (p.id === id ? { ...p, ...data } : p));
        const updated = currentProducts.find((p) => p.id === id);
        if (!updated) throw new Error('Product not found');
        return updated;
      }
      throw err;
    }
  },

  async deleteProduct(id: string): Promise<{ success: boolean }> {
    try {
      const res = await apiClient.delete<{ success: boolean }>(`/admin/products/${id}`);
      return res.data;
    } catch (err) {
      if (isMockFallbackEnabled) {
        currentProducts = currentProducts.filter((p) => p.id !== id);
        return { success: true };
      }
      throw err;
    }
  },

  async getCodes(): Promise<QRCodeItem[]> {
    try {
      const res = await apiClient.get<QRCodeItem[]>('/admin/codes');
      return res.data;
    } catch (err) {
      if (isMockFallbackEnabled) return currentQRCodes;
      throw err;
    }
  },

  async generateCodes(params: { productId: string; quantity: number; batchNumber: string }): Promise<{ generatedCount: number; batchNumber: string }> {
    try {
      const res = await apiClient.post<{ generatedCount: number; batchNumber: string }>('/admin/codes/generate', params);
      return res.data;
    } catch (err) {
      if (isMockFallbackEnabled) {
        const product = currentProducts.find((p) => p.id === params.productId);
        const newCodes: QRCodeItem[] = Array.from({ length: params.quantity }).map((_, idx) => ({
          id: `qr-${Date.now()}-${idx}`,
          code: `QR-${product?.sku ? product.sku.replace('SKU-', '') : 'PROD'}-${Math.random().toString(36).substring(2, 7).toUpperCase()}`,
          productId: params.productId,
          productName: product?.name || 'Product Box',
          batchNumber: params.batchNumber,
          pointsValue: product?.pointsPerProduct || 100,
          status: 'ACTIVE',
          generatedAt: new Date().toISOString(),
        }));
        currentQRCodes = [...newCodes, ...currentQRCodes];
        return { generatedCount: params.quantity, batchNumber: params.batchNumber };
      }
      throw err;
    }
  },

  async getRewards(): Promise<Reward[]> {
    try {
      const res = await apiClient.get<Reward[]>('/admin/rewards');
      return res.data;
    } catch (err) {
      if (isMockFallbackEnabled) return currentRewards;
      throw err;
    }
  },

  async createReward(data: Omit<Reward, 'id'>): Promise<Reward> {
    try {
      const res = await apiClient.post<Reward>('/admin/rewards', data);
      return res.data;
    } catch (err) {
      if (isMockFallbackEnabled) {
        const newReward: Reward = {
          ...data,
          id: `rew-${Date.now()}`,
        };
        currentRewards = [newReward, ...currentRewards];
        return newReward;
      }
      throw err;
    }
  },

  async updateReward(id: string, data: Partial<Reward>): Promise<Reward> {
    try {
      const res = await apiClient.put<Reward>(`/admin/rewards/${id}`, data);
      return res.data;
    } catch (err) {
      if (isMockFallbackEnabled) {
        currentRewards = currentRewards.map((r) => (r.id === id ? { ...r, ...data } : r));
        const updated = currentRewards.find((r) => r.id === id);
        if (!updated) throw new Error('Reward not found');
        return updated;
      }
      throw err;
    }
  },

  async deleteReward(id: string): Promise<{ success: boolean }> {
    try {
      const res = await apiClient.delete<{ success: boolean }>(`/admin/rewards/${id}`);
      return res.data;
    } catch (err) {
      if (isMockFallbackEnabled) {
        currentRewards = currentRewards.filter((r) => r.id !== id);
        return { success: true };
      }
      throw err;
    }
  },

  async getFraudAlerts(): Promise<FraudAlert[]> {
    try {
      const res = await apiClient.get<FraudAlert[]>('/admin/fraud-alerts');
      return res.data;
    } catch (err) {
      if (isMockFallbackEnabled) return currentFraudAlerts;
      throw err;
    }
  },

  async updateFraudAlertStatus(id: string, status: FraudAlert['status']): Promise<FraudAlert> {
    try {
      const res = await apiClient.put<FraudAlert>(`/admin/fraud-alerts/${id}`, { status });
      return res.data;
    } catch (err) {
      if (isMockFallbackEnabled) {
        currentFraudAlerts = currentFraudAlerts.map((a) => (a.id === id ? { ...a, status } : a));
        const updated = currentFraudAlerts.find((a) => a.id === id);
        if (!updated) throw new Error('Alert not found');
        return updated;
      }
      throw err;
    }
  },

  async getReports(): Promise<{
    customerGrowth: Array<{ month: string; customers: number }>;
    pointDistribution: Array<{ category: string; points: number }>;
    productPerformance: Array<{ product: string; boxesVerified: number }>;
  }> {
    try {
      const res = await apiClient.get<any>('/admin/reports');
      return res.data;
    } catch (err) {
      if (isMockFallbackEnabled) {
        return {
          customerGrowth: [
            { month: 'Oct', customers: 850 },
            { month: 'Nov', customers: 980 },
            { month: 'Dec', customers: 1110 },
            { month: 'Jan', customers: 1210 },
            { month: 'Feb', customers: 1284 },
          ],
          pointDistribution: [
            { category: 'Mechanical Components', points: 5800000 },
            { category: 'Hydraulics', points: 4200000 },
            { category: 'Automation', points: 2600000 },
            { category: 'Chemicals & Lubricants', points: 1623000 },
          ],
          productPerformance: [
            { product: 'Industrial Bearing Set', boxesVerified: 32000 },
            { product: 'Hydraulic Seal Kit', boxesVerified: 28400 },
            { product: 'Pneumatic Control Valve', boxesVerified: 19100 },
            { product: 'Gear Lubricant', boxesVerified: 15320 },
          ],
        };
      }
      throw err;
    }
  },
};
