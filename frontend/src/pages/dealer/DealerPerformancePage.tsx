import React, { useEffect, useState } from 'react';
import { Award } from 'lucide-react';
import { dealerService } from '../../services/dealerService';
import { Card, CardHeader } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';

export const DealerPerformancePage: React.FC = () => {
  const [perf, setPerf] = useState<{
    monthlyTargetBoxes: number;
    currentMonthAchieved: number;
    completionPercentage: number;
    bonusTier: string;
    tierThresholds: Array<{ tier: string; volume: number; commissionPerBox: string }>;
  } | null>(null);

  useEffect(() => {
    dealerService.getPerformance().then(setPerf);
  }, []);

  if (!perf) {
    return <div className="p-8 text-center text-sm text-slate-500">Loading performance...</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Performance & Incentive Tiers</h1>
        <p className="text-sm text-slate-500">Monitor your monthly distribution targets and commission tiers.</p>
      </div>

      <Card className="p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-semibold text-slate-900">{perf.bonusTier}</h2>
              <p className="text-xs text-slate-500">
                {perf.currentMonthAchieved.toLocaleString()} / {perf.monthlyTargetBoxes.toLocaleString()} boxes this month
              </p>
            </div>
          </div>
          <Badge variant="success">{perf.completionPercentage}% Target Reached</Badge>
        </div>

        <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-blue-600 rounded-full transition-all"
            style={{ width: `${Math.min(100, perf.completionPercentage)}%` }}
          />
        </div>
      </Card>

      <Card>
        <CardHeader title="Commission Tier Thresholds" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-6 pt-2">
          {perf.tierThresholds.map((t) => (
            <div key={t.tier} className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-1">
              <p className="font-semibold text-slate-900">{t.tier} Tier</p>
              <p className="text-xs text-slate-500">Min Volume: {t.volume.toLocaleString()} boxes/mo</p>
              <p className="text-lg font-bold text-blue-600 pt-1">{t.commissionPerBox} / box</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};
