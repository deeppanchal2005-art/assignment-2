import React, { useEffect, useState } from 'react';
import { Package, CheckCircle2, TrendingUp, Store, Award } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import { dealerService } from '../../services/dealerService';
import { DealerDashboardData } from '../../types';
import { StatsCard } from '../../components/common/StatsCard';
import { Card, CardHeader } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';

export const DealerDashboard: React.FC = () => {
  const [data, setData] = useState<DealerDashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dealerService
      .getDashboard()
      .then(setData)
      .finally(() => setLoading(false));
  }, []);

  if (loading || !data) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-8 w-56 bg-slate-200 rounded-lg" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {[1, 2, 3, 4, 5].map((i) => (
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
        <h1 className="text-2xl font-bold text-slate-900">Dealer / Distributor Dashboard</h1>
        <p className="text-sm text-slate-500">Track box distributions, retailer verifications, and incentive earnings.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <StatsCard title="Distributed Boxes" value={m.totalDistributedBoxes.toLocaleString()} icon={<Package className="w-5 h-5" />} accentColor="blue" />
        <StatsCard title="Verified Boxes" value={m.verifiedBoxes.toLocaleString()} icon={<CheckCircle2 className="w-5 h-5" />} accentColor="emerald" />
        <StatsCard title="Verification Rate" value={`${m.verificationRate}%`} icon={<TrendingUp className="w-5 h-5" />} accentColor="purple" />
        <StatsCard title="Active Retailers" value={m.activeRetailers} icon={<Store className="w-5 h-5" />} accentColor="blue" />
        <StatsCard title="Incentive Points" value={m.dealerIncentivePoints.toLocaleString()} icon={<Award className="w-5 h-5" />} accentColor="amber" />
      </div>

      <Card>
        <CardHeader title="Monthly Distribution vs Verification" subtitle="Boxes dispatched vs verified by end customers" />
        <div className="p-6 pt-2 h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data.monthlyDistributions}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} stroke="#64748b" />
              <YAxis tick={{ fontSize: 12 }} stroke="#64748b" />
              <Tooltip />
              <Legend />
              <Bar dataKey="distributed" name="Distributed" fill="#3b82f6" radius={[6, 6, 0, 0]} />
              <Bar dataKey="verified" name="Verified" fill="#10b981" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <Card>
        <CardHeader title="Recent Dispatches" subtitle="Latest shipments to retail partners" />
        <div className="divide-y divide-slate-100">
          {data.recentDispatches.map((d) => (
            <div key={d.id} className="px-6 py-3.5 flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-slate-900">{d.productName}</p>
                <p className="text-xs text-slate-500">
                  Batch {d.batchNumber} • {d.boxes} boxes • {d.dispatchDate}
                </p>
              </div>
              <Badge variant={d.status === 'CONFIRMED' || d.status === 'DELIVERED' ? 'success' : 'info'}>
                {d.status}
              </Badge>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};
