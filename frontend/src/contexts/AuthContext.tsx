import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, UserRole } from '../types';
import { authService } from '../services/authService';
import { mockUsers } from '../services/mockData';

interface AuthContextType {
  user: User | null;
  role: UserRole | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, pass: string, roleHint?: UserRole) => Promise<void>;
  register: (data: { name: string; email: string; password: string; role: UserRole; phone?: string; dealerCode?: string }) => Promise<void>;
  logout: () => Promise<void>;
  switchRoleQuick: (targetRole: UserRole) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    const initAuth = async () => {
      try {
        const storedUser = await authService.getCurrentUser();
        if (storedUser) {
          setUser(storedUser);
        } else {
          // Default demo session as Customer for instant preview if no token
          const defaultDemo = mockUsers[1]; // Alex Rivera (Customer)
          setUser(defaultDemo);
          localStorage.setItem('auth_user', JSON.stringify(defaultDemo));
          localStorage.setItem('auth_token', 'demo-token-customer');
        }
      } catch (err) {
        console.error('Failed to restore auth session:', err);
      } finally {
        setIsLoading(false);
      }
    };
    initAuth();
  }, []);

  const login = async (email: string, pass: string, roleHint?: UserRole) => {
    setIsLoading(true);
    try {
      const auth = await authService.login(email, pass, roleHint);
      setUser(auth.user);
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (data: { name: string; email: string; password: string; role: UserRole; phone?: string; dealerCode?: string }) => {
    setIsLoading(true);
    try {
      const auth = await authService.register(data);
      setUser(auth.user);
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    setIsLoading(true);
    try {
      await authService.logout();
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  };

  // Handy quick-switcher for reviewers and testing across panels
  const switchRoleQuick = (targetRole: UserRole) => {
    const found = mockUsers.find((u) => u.role === targetRole) || mockUsers[0];
    setUser(found);
    localStorage.setItem('auth_user', JSON.stringify(found));
    localStorage.setItem('auth_token', `demo-token-${targetRole.toLowerCase()}`);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        role: user?.role || null,
        isAuthenticated: !!user,
        isLoading,
        login,
        register,
        logout,
        switchRoleQuick,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
