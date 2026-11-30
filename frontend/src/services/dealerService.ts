import apiClient from './api';
import { DealerDashboardData, Dealer } from '../types';
import { mockDealerDashboardData, mockDealers } from './mockData';

const isMockFallbackEnabled = import.meta.env.VITE_ENABLE_MOCK_FALLBACK !== 'false';

let currentDistributions = [
  {
    id: 'dist-101',
    batchNumber: 'BATCH-2025-04',
    productName: 'Heavy Duty Industrial Bearing Set (Box of 20)',
    retailerName: 'Metro Machine Shop & Tools',
    quantity: 60,
    dispatchedDate: '2025-02-26',
    status: 'CONFIRMED',
  },
  {
    id: 'dist-102',
    batchNumber: 'BATCH-2025-05',
    productName: 'Precision Hydraulic Seal Kit (Pack of 50)',
    retailerName: 'Cascadia Mill Supply',
    quantity: 45,
    dispatchedDate: '2025-02-24',
    status: 'IN_TRANSIT',
  },
  {
    id: 'dist-103',
    batchNumber: 'BATCH-2025-03',
    productName: 'Pneumatic Control Valve Assembly v3',
    retailerName: 'Pioneer Factory Outlets',
    quantity: 30,
    dispatchedDate: '2025-02-20',
    status: 'CONFIRMED',
  },
];

export const dealerService = {
  async getDashboard(): Promise<DealerDashboardData> {
    try {
      const res = await apiClient.get<DealerDashboardData>('/dealer/dashboard');
      return res.data;
    } catch (err) {
      if (isMockFallbackEnabled) return mockDealerDashboardData;
      throw err;
    }
  },

  async getProfile(): Promise<Dealer> {
    try {
      const res = await apiClient.get<Dealer>('/dealer/profile');
      return res.data;
    } catch (err) {
      if (isMockFallbackEnabled) return mockDealers[0];
      throw err;
    }
  },

  async getInventory(): Promise<Array<{
    sku: string;
    productName: string;
    batchNumber: string;
    boxesInWarehouse: number;
    boxesDispatched: number;
    boxesVerified: number;
    verificationRate: number;
  }>> {
    try {
      const res = await apiClient.get<any>('/dealer/inventory');
      return res.data;
    } catch (err) {
      if (isMockFallbackEnabled) {
        return [
          {
            sku: 'SKU-BRG-2001',
            productName: 'Heavy Duty Industrial Bearing Set',
            batchNumber: 'BATCH-2025-04',
            boxesInWarehouse: 350,
            boxesDispatched: 1450,
            boxesVerified: 1280,
            verificationRate: 88.2,
          },
          {
            sku: 'SKU-HYD-5022',
            productName: 'Precision Hydraulic Seal Kit',
            batchNumber: 'BATCH-2025-05',
            boxesInWarehouse: 220,
            boxesDispatched: 1100,
            boxesVerified: 940,
            verificationRate: 85.4,
          },
          {
            sku: 'SKU-VAL-3310',
            productName: 'Pneumatic Control Valve Assembly v3',
            batchNumber: 'BATCH-2025-03',
            boxesInWarehouse: 140,
            boxesDispatched: 850,
            boxesVerified: 710,
            verificationRate: 83.5,
          },
          {
            sku: 'SKU-LUB-1200',
            productName: 'Synthetic High-Temp Gear Lubricant',
            batchNumber: 'BATCH-2025-07',
            boxesInWarehouse: 480,
            boxesDispatched: 1450,
            boxesVerified: 1190,
            verificationRate: 82.0,
          },
        ];
      }
      throw err;
    }
  },

  async getDistributions(): Promise<typeof currentDistributions> {
    try {
      const res = await apiClient.get<typeof currentDistributions>('/dealer/distributions');
      return res.data;
    } catch (err) {
      if (isMockFallbackEnabled) return currentDistributions;
      throw err;
    }
  },

  async recordDistribution(data: {
    batchNumber: string;
    productName: string;
    retailerName: string;
    quantity: number;
  }): Promise<any> {
    try {
      const res = await apiClient.post('/dealer/distributions', data);
      return res.data;
    } catch (err) {
      if (isMockFallbackEnabled) {
        const newRecord = {
          id: `dist-${Date.now()}`,
          ...data,
          dispatchedDate: new Date().toISOString().split('T')[0],
          status: 'IN_TRANSIT',
        };
        currentDistributions = [newRecord, ...currentDistributions];
        return newRecord;
      }
      throw err;
    }
  },

  async getPerformance(): Promise<{
    monthlyTargetBoxes: number;
    currentMonthAchieved: number;
    completionPercentage: number;
    bonusTier: string;
    tierThresholds: Array<{ tier: string; volume: number; commissionPerBox: string }>;
  }> {
    try {
      const res = await apiClient.get<any>('/dealer/performance');
      return res.data;
    } catch (err) {
      if (isMockFallbackEnabled) {
        return {
          monthlyTargetBoxes: 1000,
          currentMonthAchieved: 950,
          completionPercentage: 95,
          bonusTier: 'Tier 1 Platinum Dealer',
          tierThresholds: [
            { tier: 'Silver', volume: 500, commissionPerBox: '$1.00' },
            { tier: 'Gold', volume: 800, commissionPerBox: '$1.50' },
            { tier: 'Platinum', volume: 1000, commissionPerBox: '$2.00' },
          ],
        };
      }
      throw err;
    }
  },
};
