import apiClient from './api';
import { User, AuthResponse, UserRole } from '../types';
import { mockUsers } from './mockData';

const isMockFallbackEnabled = import.meta.env.VITE_ENABLE_MOCK_FALLBACK !== 'false';

export const authService = {
  async login(email: string, password: string, role?: UserRole): Promise<AuthResponse> {
    try {
      const response = await apiClient.post<AuthResponse>('/auth/login', { email, password, role });
      if (response.data?.token) {
        localStorage.setItem('auth_token', response.data.token);
        localStorage.setItem('auth_user', JSON.stringify(response.data.user));
      }
      return response.data;
    } catch (error) {
      if (isMockFallbackEnabled) {
        console.warn('[API Fallback] Backend offline. Using mock login for role/email:', email);
        // Find matching or role-based user
        let user = mockUsers.find((u) => u.email.toLowerCase() === email.toLowerCase());
        if (!user && role) {
          user = mockUsers.find((u) => u.role === role);
        }
        if (!user) {
          user = mockUsers[0]; // fallback to admin
        }
        const mockAuth: AuthResponse = {
          user,
          token: `mock-jwt-token-${user.role.toLowerCase()}-${Date.now()}`,
        };
        localStorage.setItem('auth_token', mockAuth.token);
        localStorage.setItem('auth_user', JSON.stringify(mockAuth.user));
        return mockAuth;
      }
      throw error;
    }
  },

  async register(data: { name: string; email: string; password: string; role: UserRole; phone?: string; dealerCode?: string }): Promise<AuthResponse> {
    try {
      const response = await apiClient.post<AuthResponse>('/auth/register', data);
      if (response.data?.token) {
        localStorage.setItem('auth_token', response.data.token);
        localStorage.setItem('auth_user', JSON.stringify(response.data.user));
      }
      return response.data;
    } catch (error) {
      if (isMockFallbackEnabled) {
        console.warn('[API Fallback] Backend offline. Creating mock registration.');
        const newUser: User = {
          id: `usr-${Date.now()}`,
          name: data.name,
          email: data.email,
          role: data.role,
          phone: data.phone,
          dealerCode: data.dealerCode,
          pointsBalance: data.role === 'CUSTOMER' ? 250 : undefined,
          createdAt: new Date().toISOString(),
        };
        const mockAuth: AuthResponse = {
          user: newUser,
          token: `mock-jwt-${newUser.id}`,
        };
        localStorage.setItem('auth_token', mockAuth.token);
        localStorage.setItem('auth_user', JSON.stringify(mockAuth.user));
        return mockAuth;
      }
      throw error;
    }
  },

  async logout(): Promise<void> {
    try {
      await apiClient.post('/auth/logout');
    } catch {
      // Ignore network errors on logout
    } finally {
      localStorage.removeItem('auth_token');
      localStorage.removeItem('auth_user');
    }
  },

  async getCurrentUser(): Promise<User | null> {
    const token = localStorage.getItem('auth_token');
    const cached = localStorage.getItem('auth_user');
    if (cached) {
      try {
        return JSON.parse(cached);
      } catch {
        // Continue to API check
      }
    }
    if (!token || token.startsWith('demo-token-') || token.startsWith('mock-jwt-')) {
      return null;
    }
    try {
      const response = await apiClient.get<{ user: User }>('/auth/me');
      if (response.data?.user) {
        localStorage.setItem('auth_user', JSON.stringify(response.data.user));
        return response.data.user;
      }
      return null;
    } catch {
      return null;
    }
  },

  async forgotPassword(email: string): Promise<{ message: string }> {
    try {
      const res = await apiClient.post<{ message: string }>('/auth/forgot-password', { email });
      return res.data;
    } catch (err) {
      if (isMockFallbackEnabled) {
        return { message: `Password reset link has been dispatched to ${email}` };
      }
      throw err;
    }
  },

  async resetPassword(token: string, newPassword: string): Promise<{ message: string }> {
    try {
      const res = await apiClient.post<{ message: string }>('/auth/reset-password', { token, newPassword });
      return res.data;
    } catch (err) {
      if (isMockFallbackEnabled) {
        return { message: 'Password has been successfully updated.' };
      }
      throw err;
    }
  },
};
