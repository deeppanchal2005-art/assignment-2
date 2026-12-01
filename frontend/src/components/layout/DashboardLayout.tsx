import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  QrCode,
  Gift,
  History,
  Package,
  ShieldAlert,
  Users,
  Truck,
  TrendingUp,
  LogOut,
  Menu,
  X,
  Factory,
  Award,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { UserRole } from '../../types';
import { Badge } from '../common/Badge';

interface NavItem {
  to: string;
  label: string;
  icon: React.ReactNode;
}

const navByRole: Record<UserRole, NavItem[]> = {
  ADMIN: [
    { to: '/admin', label: 'Overview', icon: <LayoutDashboard className="w-4 h-4" /> },
    { to: '/admin/products', label: 'Products', icon: <Package className="w-4 h-4" /> },
    { to: '/admin/codes', label: 'QR Batches', icon: <QrCode className="w-4 h-4" /> },
    { to: '/admin/rewards', label: 'Rewards', icon: <Gift className="w-4 h-4" /> },
    { to: '/admin/users', label: 'Customers & Dealers', icon: <Users className="w-4 h-4" /> },
    { to: '/admin/fraud', label: 'Fraud Alerts', icon: <ShieldAlert className="w-4 h-4" /> },
  ],
  CUSTOMER: [
    { to: '/customer', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
    { to: '/customer/verify', label: 'Verify Product', icon: <QrCode className="w-4 h-4" /> },
    { to: '/customer/rewards', label: 'Rewards Catalog', icon: <Gift className="w-4 h-4" /> },
    { to: '/customer/history', label: 'Points & Redemptions', icon: <History className="w-4 h-4" /> },
  ],
  DEALER: [
    { to: '/dealer', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
    { to: '/dealer/inventory', label: 'Inventory & Dispatch', icon: <Truck className="w-4 h-4" /> },
    { to: '/dealer/performance', label: 'Performance & Tiers', icon: <TrendingUp className="w-4 h-4" /> },
  ],
};

const roleHome: Record<UserRole, string> = {
  ADMIN: '/admin',
  CUSTOMER: '/customer',
  DEALER: '/dealer',
};

export const DashboardLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, role, logout, switchRoleQuick } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const currentRole: UserRole = role || 'CUSTOMER';
  const navItems = navByRole[currentRole];

  const handleRoleSwitch = (target: UserRole) => {
    switchRoleQuick(target);
    navigate(roleHome[target]);
    setSidebarOpen(false);
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const roleBadgeVariant =
    currentRole === 'ADMIN' ? 'purple' : currentRole === 'DEALER' ? 'info' : 'success';

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Mobile backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-white border-r border-slate-200 flex flex-col transition-transform duration-200 lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-16 px-5 flex items-center justify-between border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-sm">
              <Factory className="w-5 h-5" />
            </div>
            <div>
              <span className="font-bold text-slate-900 text-sm tracking-tight block leading-none">
                BoxLoyalty
              </span>
              <span className="text-[11px] text-slate-500 font-medium">Enterprise Rewards</span>
            </div>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-600"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          <p className="px-3 mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            {currentRole === 'ADMIN'
              ? 'Factory Admin'
              : currentRole === 'DEALER'
              ? 'Dealer Portal'
              : 'Customer Portal'}
          </p>
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/admin' || item.to === '/customer' || item.to === '/dealer'}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`
              }
            >
              {item.icon}
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        {/* Quick Panel Switcher */}
        <div className="p-3 border-t border-slate-100 space-y-2">
          <p className="px-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Switch Panel (Demo)
          </p>
          <div className="grid grid-cols-3 gap-1 bg-slate-100 p-1 rounded-xl">
            {(['CUSTOMER', 'DEALER', 'ADMIN'] as UserRole[]).map((r) => (
              <button
                key={r}
                onClick={() => handleRoleSwitch(r)}
                className={`py-1.5 text-[11px] font-semibold rounded-lg transition-all ${
                  currentRole === r
                    ? 'bg-white text-blue-600 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {r === 'CUSTOMER' ? 'Customer' : r === 'DEALER' ? 'Dealer' : 'Admin'}
              </button>
            ))}
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium text-rose-600 hover:bg-rose-50 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-slate-200 px-4 lg:px-8 flex items-center justify-between sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl text-slate-600 hover:bg-slate-100"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <Badge variant={roleBadgeVariant} dot>
              {currentRole}
            </Badge>
          </div>

          <div className="flex items-center gap-4">
            {currentRole === 'CUSTOMER' && user?.pointsBalance !== undefined && (
              <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-amber-50 border border-amber-200 rounded-xl text-amber-800 text-xs font-semibold">
                <Award className="w-4 h-4 text-amber-600" />
                <span>{user.pointsBalance.toLocaleString()} pts</span>
              </div>
            )}
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 font-bold text-xs flex items-center justify-center">
                {user?.name?.charAt(0).toUpperCase() || 'U'}
              </div>
              <div className="hidden sm:block text-left">
                <p className="text-sm font-semibold text-slate-900 leading-tight">{user?.name}</p>
                <p className="text-xs text-slate-500 leading-tight">{user?.email}</p>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-8 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
};
