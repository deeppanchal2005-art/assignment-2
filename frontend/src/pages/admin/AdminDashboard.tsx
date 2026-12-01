import React, { useEffect, useState } from 'react';
import { Users, Store, Package, QrCode, CheckCircle2, Award, Gift, ShieldAlert } from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  BarChart,
  Bar,
} from 'recharts';
import { adminService } from '../../services/adminService';
import { AdminDashboardData } from '../../types';
import { StatsCard } from '../../components/common/StatsCard';
import { Card, CardHeader } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';

export const AdminDashboard: React.FC = () => {
  const [data, setData] = useState<AdminDashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminService
      .getDashboard()
      .then(setData)
      .finally(() => setLoading(false));
  }, []);

  if (loading || !data) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-8 w-64 bg-slate-200 rounded-lg" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-32 bg-white rounded-2xl border border-slate-200" />
          ))}
        </div>
      </div>
    );
  }

  const m = data.metrics;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Factory Admin Overview</h1>
        <p className="text-sm text-slate-500">
          Real-time visibility into box verifications, loyalty points issued, and fraud monitoring.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard title="Total Customers" value={m.totalCustomers.toLocaleString()} icon={<Users className="w-5 h-5" />} accentColor="blue" />
        <StatsCard title="Active Dealers" value={m.totalDealers.toLocaleString()} icon={<Store className="w-5 h-5" />} accentColor="purple" />
        <StatsCard title="Products" value={m.totalProducts.toLocaleString()} icon={<Package className="w-5 h-5" />} accentColor="emerald" />
        <StatsCard title="QR Codes Generated" value={m.totalGeneratedQRCodes.toLocaleString()} icon={<QrCode className="w-5 h-5" />} accentColor="blue" />
        <StatsCard title="Verified Purchases" value={m.totalVerifiedPurchases.toLocaleString()} icon={<CheckCircle2 className="w-5 h-5" />} accentColor="emerald" />
        <StatsCard title="Points Issued" value={m.totalPointsIssued.toLocaleString()} icon={<Award className="w-5 h-5" />} accentColor="amber" />
        <StatsCard title="Rewards Redeemed" value={m.totalRewardsRedeemed.toLocaleString()} icon={<Gift className="w-5 h-5" />} accentColor="purple" />
        <StatsCard title="Pending Fraud Alerts" value={m.pendingFraudAlerts} icon={<ShieldAlert className="w-5 h-5" />} accentColor="rose" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader title="Monthly Box Verifications" subtitle="Verified QR scans over time" />
          <div className="p-6 pt-2 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.monthlyPurchases}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} stroke="#64748b" />
                <YAxis tick={{ fontSize: 12 }} stroke="#64748b" />
                <Tooltip />
                <Area type="monotone" dataKey="verifications" stroke="#2563eb" fill="#dbeafe" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <CardHeader title="Rewards by Category" subtitle="Redemption volume across reward types" />
          <div className="p-6 pt-2 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.rewardsAnalytics}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="category" tick={{ fontSize: 11 }} stroke="#64748b" />
                <YAxis tick={{ fontSize: 12 }} stroke="#64748b" />
                <Tooltip />
                <Bar dataKey="redemptions" fill="#3b82f6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <Card>
        <CardHeader title="Recent System Activity" subtitle="Latest verifications, redemptions, and security events" />
        <div className="divide-y divide-slate-100">
          {data.recentActivity.map((act) => (
            <div key={act.id} className="px-6 py-3.5 flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-slate-900">{act.title}</p>
                <p className="text-xs text-slate-500">{act.subtitle}</p>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <Badge variant={act.badgeVariant}>{act.type}</Badge>
                <span className="text-xs text-slate-400">
                  {new Date(act.timestamp).toLocaleDateString()}
                </span>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};
