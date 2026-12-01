import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ToastProvider } from './contexts/ToastContext';
import { DashboardLayout } from './components/layout/DashboardLayout';
import { LoginPage } from './pages/auth/LoginPage';
import { CustomerDashboard } from './pages/customer/CustomerDashboard';
import { VerifyProductPage } from './pages/customer/VerifyProductPage';
import { RewardsCatalogPage } from './pages/customer/RewardsCatalogPage';
import { TransactionsPage } from './pages/customer/TransactionsPage';
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { ProductsPage } from './pages/admin/ProductsPage';
import { QRCodesPage } from './pages/admin/QRCodesPage';
import { RewardsManagementPage } from './pages/admin/RewardsManagementPage';
import { UsersPage } from './pages/admin/UsersPage';
import { FraudAlertsPage } from './pages/admin/FraudAlertsPage';
import { DealerDashboard } from './pages/dealer/DealerDashboard';
import { DealerInventoryPage } from './pages/dealer/DealerInventoryPage';
import { DealerPerformancePage } from './pages/dealer/DealerPerformancePage';

const RoleRedirect: React.FC = () => {
  const { isAuthenticated, role, isLoading } = useAuth();
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 text-sm text-slate-500">
        Loading workspace...
      </div>
    );
  }
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (role === 'ADMIN') return <Navigate to="/admin" replace />;
  if (role === 'DEALER') return <Navigate to="/dealer" replace />;
  return <Navigate to="/customer" replace />;
};

const ProtectedShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth();
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 text-sm text-slate-500">
        Loading...
      </div>
    );
  }
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <DashboardLayout>{children}</DashboardLayout>;
};

export function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <Routes>
            <Route path="/" element={<RoleRedirect />} />
            <Route path="/login" element={<LoginPage />} />

            {/* Customer Routes */}
            <Route
              path="/customer"
              element={
                <ProtectedShell>
                  <CustomerDashboard />
                </ProtectedShell>
              }
            />
            <Route
              path="/customer/verify"
              element={
                <ProtectedShell>
                  <VerifyProductPage />
                </ProtectedShell>
              }
            />
            <Route
              path="/customer/rewards"
              element={
                <ProtectedShell>
                  <RewardsCatalogPage />
                </ProtectedShell>
              }
            />
            <Route
              path="/customer/history"
              element={
                <ProtectedShell>
                  <TransactionsPage />
                </ProtectedShell>
              }
            />

            {/* Admin Routes */}
            <Route
              path="/admin"
              element={
                <ProtectedShell>
                  <AdminDashboard />
                </ProtectedShell>
              }
            />
            <Route
              path="/admin/products"
              element={
                <ProtectedShell>
                  <ProductsPage />
                </ProtectedShell>
              }
            />
            <Route
              path="/admin/codes"
              element={
                <ProtectedShell>
                  <QRCodesPage />
                </ProtectedShell>
              }
            />
            <Route
              path="/admin/rewards"
              element={
                <ProtectedShell>
                  <RewardsManagementPage />
                </ProtectedShell>
              }
            />
            <Route
              path="/admin/users"
              element={
                <ProtectedShell>
                  <UsersPage />
                </ProtectedShell>
              }
            />
            <Route
              path="/admin/fraud"
              element={
                <ProtectedShell>
                  <FraudAlertsPage />
                </ProtectedShell>
              }
            />

            {/* Dealer Routes */}
            <Route
              path="/dealer"
              element={
                <ProtectedShell>
                  <DealerDashboard />
                </ProtectedShell>
              }
            />
            <Route
              path="/dealer/inventory"
              element={
                <ProtectedShell>
                  <DealerInventoryPage />
                </ProtectedShell>
              }
            />
            <Route
              path="/dealer/performance"
              element={
                <ProtectedShell>
                  <DealerPerformancePage />
                </ProtectedShell>
              }
            />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}

export default App;
