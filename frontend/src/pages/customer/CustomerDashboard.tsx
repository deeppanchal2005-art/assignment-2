import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Award, QrCode, Gift, CheckCircle2, ArrowUpRight, ArrowDownRight, Sparkles } from 'lucide-react';
import { customerService } from '../../services/customerService';
import { CustomerDashboardData } from '../../types';
import { StatsCard } from '../../components/common/StatsCard';
import { Card, CardHeader } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';

export const CustomerDashboard: React.FC = () => {
  const [data, setData] = useState<CustomerDashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    customerService
      .getDashboard()
      .then(setData)
      .finally(() => setLoading(false));
  }, []);

  if (loading || !data) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-8 w-56 bg-slate-200 rounded-lg" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-32 bg-white rounded-2xl border border-slate-200" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Customer Dashboard</h1>
          <p className="text-sm text-slate-500">Verify authentic product boxes and redeem loyalty rewards.</p>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/customer/verify">
            <Button leftIcon={<QrCode className="w-4 h-4" />}>Verify Box QR</Button>
          </Link>
          <Link to="/customer/rewards">
            <Button variant="outline" leftIcon={<Gift className="w-4 h-4" />}>
              Browse Rewards
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="Points Balance"
          value={data.pointsBalance.toLocaleString()}
          subtitle={data.tierName}
          icon={<Award className="w-5 h-5" />}
          accentColor="amber"
        />
        <StatsCard
          title="Verified Boxes"
          value={data.totalVerifiedPurchases}
          subtitle="Authentic factory purchases"
          icon={<CheckCircle2 className="w-5 h-5" />}
          accentColor="emerald"
        />
        <StatsCard
          title="Available Rewards"
          value={data.availableRewardsCount}
          subtitle="Ready to redeem"
          icon={<Gift className="w-5 h-5" />}
          accentColor="blue"
        />
        <StatsCard
          title="Next Tier"
          value={`${data.pointsToNextTier} pts`}
          subtitle="Until Platinum status"
          icon={<Sparkles className="w-5 h-5" />}
          accentColor="purple"
        />
      </div>

      <Card>
        <CardHeader
          title="Recent Points Activity"
          subtitle="Your latest verifications and reward redemptions"
          action={
            <Link to="/customer/history" className="text-xs font-semibold text-blue-600 hover:underline">
              View all
            </Link>
          }
        />
        <div className="divide-y divide-slate-100">
          {data.recentActivity.map((item) => (
            <div key={item.id} className="px-6 py-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                    item.type === 'EARNED'
                      ? 'bg-emerald-50 text-emerald-600'
                      : 'bg-amber-50 text-amber-600'
                  }`}
                >
                  {item.type === 'EARNED' ? (
                    <ArrowUpRight className="w-4 h-4" />
                  ) : (
                    <ArrowDownRight className="w-4 h-4" />
                  )}
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-900">{item.title}</p>
                  <p className="text-xs text-slate-500">
                    {new Date(item.date).toLocaleDateString()}
                  </p>
                </div>
              </div>
              <Badge variant={item.type === 'EARNED' ? 'success' : 'warning'}>
                {item.type === 'EARNED' ? `+${item.points}` : item.points} pts
              </Badge>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};
