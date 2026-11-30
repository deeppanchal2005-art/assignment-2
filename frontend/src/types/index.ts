// User & Auth types
export type UserRole = 'ADMIN' | 'CUSTOMER' | 'DEALER';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  phone?: string;
  avatar?: string;
  createdAt: string;
  // Specific role attributes
  pointsBalance?: number;
  dealerBusinessName?: string;
  dealerCode?: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

// Product types
export interface Product {
  id: string;
  name: string;
  sku: string;
  category: string;
  description: string;
  pointsPerProduct: number;
  status: 'ACTIVE' | 'INACTIVE' | 'DISCONTINUED';
  imageUrl?: string;
  totalBatches?: number;
  createdAt: string;
}

// QR & PIN Codes
export interface QRCodeItem {
  id: string;
  code: string; // The public code
  productId: string;
  productName: string;
  batchNumber: string;
  pointsValue: number;
  status: 'ACTIVE' | 'REDEEMED' | 'EXPIRED' | 'BLOCKED';
  redeemedByCustomerId?: string;
  redeemedByCustomerName?: string;
  redeemedAt?: string;
  generatedAt: string;
  // Note: secretPin is omitted from general listings for security
}

// Verification types
export interface ProductVerificationRequest {
  qrCode: string;
  secretPin: string;
  dealerCode?: string;
}

export interface VerificationResult {
  success: boolean;
  message: string;
  pointsEarned?: number;
  product?: {
    id: string;
    name: string;
    sku: string;
    category: string;
  };
  transactionId?: string;
  verifiedAt?: string;
}

// Customer Profile & Management
export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  status: 'ACTIVE' | 'SUSPENDED' | 'FLAGGED';
  pointsBalance: number;
  totalPointsEarned: number;
  verifiedPurchasesCount: number;
  redeemedRewardsCount: number;
  lastActive: string;
  createdAt: string;
}

// Dealer / Distributor
export interface Dealer {
  id: string;
  name: string;
  businessName: string;
  dealerCode: string;
  email: string;
  phone: string;
  territory: string;
  status: 'ACTIVE' | 'INACTIVE' | 'PENDING';
  totalBoxesDistributed: number;
  totalBoxesVerified: number;
  verificationRatePercentage: number;
  commissionBalance: number;
  joinedAt: string;
}

// Rewards
export interface Reward {
  id: string;
  title: string;
  description: string;
  pointsRequired: number;
  category: 'ELECTRONICS' | 'VOUCHERS' | 'MERCHANDISE' | 'DISCOUNT' | 'CASHBACK';
  stock: number;
  status: 'AVAILABLE' | 'OUT_OF_STOCK' | 'DISCONTINUED';
  imageUrl?: string;
  validUntil?: string;
}

// Reward Redemption
export interface Redemption {
  id: string;
  rewardId: string;
  rewardTitle: string;
  pointsSpent: number;
  customerId: string;
  customerName?: string;
  status: 'PENDING' | 'APPROVED' | 'DISPATCHED' | 'DELIVERED' | 'REJECTED';
  voucherCode?: string;
  shippingAddress?: string;
  requestedAt: string;
  updatedAt: string;
}

// Points Transactions
export interface Transaction {
  id: string;
  type: 'EARNED' | 'REDEEMED' | 'BONUS' | 'ADJUSTMENT';
  amount: number;
  description: string;
  referenceId?: string; // QR code id or Redemption id
  createdAt: string;
  balanceAfter: number;
}

// Fraud Alerts
export interface FraudAlert {
  id: string;
  type: 'REPEATED_INVALID_PIN' | 'DUPLICATE_CODE_ATTEMPT' | 'UNUSUAL_GEO_CLUSTER' | 'SUSPICIOUS_VELOCITY';
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  description: string;
  customerId?: string;
  customerEmail?: string;
  qrCode?: string;
  ipAddress?: string;
  detectedAt: string;
  status: 'OPEN' | 'INVESTIGATING' | 'RESOLVED' | 'DISMISSED';
}

// Dashboard Summaries & Analytics
export interface AdminDashboardData {
  metrics: {
    totalCustomers: number;
    totalDealers: number;
    totalProducts: number;
    totalGeneratedQRCodes: number;
    totalVerifiedPurchases: number;
    totalPointsIssued: number;
    totalRewardsRedeemed: number;
    pendingFraudAlerts: number;
  };
  monthlyPurchases: Array<{ month: string; verifications: number; points: number }>;
  rewardsAnalytics: Array<{ category: string; redemptions: number; value: number }>;
  recentActivity: Array<{
    id: string;
    type: 'VERIFICATION' | 'REDEMPTION' | 'REGISTRATION' | 'ALERT';
    title: string;
    subtitle: string;
    timestamp: string;
    badgeVariant: 'success' | 'warning' | 'info' | 'danger';
  }>;
}

export interface CustomerDashboardData {
  pointsBalance: number;
  totalVerifiedPurchases: number;
  availableRewardsCount: number;
  pointsToNextTier: number;
  tierName: string;
  recentActivity: Array<{
    id: string;
    type: 'EARNED' | 'REDEEMED';
    title: string;
    points: number;
    date: string;
  }>;
}

export interface DealerDashboardData {
  metrics: {
    totalDistributedBoxes: number;
    verifiedBoxes: number;
    verificationRate: number;
    activeRetailers: number;
    dealerIncentivePoints: number;
  };
  monthlyDistributions: Array<{ month: string; distributed: number; verified: number }>;
  recentDispatches: Array<{
    id: string;
    productName: string;
    batchNumber: string;
    boxes: number;
    dispatchDate: string;
    status: 'IN_TRANSIT' | 'DELIVERED' | 'CONFIRMED';
  }>;
}
