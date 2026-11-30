import { Request } from 'express';

// User roles
export type UserRole = 'ADMIN' | 'CUSTOMER' | 'DEALER';

// JWT payload
export interface JwtPayload {
  id: string;
  role: UserRole;
  email: string;
}

// Extended Express Request
export interface AuthRequest extends Request {
  user?: {
    id: string;
    name: string;
    email: string;
    role: UserRole;
    status: string;
    pointsBalance?: number;
  };
}

// Frontend-compatible shapes
export interface UserResponse {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  phone?: string;
  avatar?: string;
  createdAt: string;
  pointsBalance?: number;
  dealerBusinessName?: string;
  dealerCode?: string;
}

export interface AuthResponseType {
  user: UserResponse;
  token: string;
}

export interface VerificationResultType {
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
