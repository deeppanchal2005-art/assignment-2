import React, { useEffect, useState } from 'react';
import { adminService } from '../../services/adminService';
import { useToast } from '../../contexts/ToastContext';
import { FraudAlert } from '../../types';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';

export const FraudAlertsPage: React.FC = () => {
  const toast = useToast();
  const [alerts, setAlerts] = useState<FraudAlert[]>([]);
  const [loading, setLoading] = useState(true);

  const loadAlerts = async () => {
    try {
      const list = await adminService.getFraudAlerts();
      setAlerts(list);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAlerts();
  }, []);

  const updateStatus = async (id: string, status: FraudAlert['status']) => {
    await adminService.updateFraudAlertStatus(id, status);
    toast.success('Alert Updated', `Status set to ${status}.`);
    await loadAlerts();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Fraud & Security Alerts</h1>
        <p className="text-sm text-slate-500">Review suspicious PIN attempts, duplicate scans, and velocity anomalies.</p>
      </div>

      <Card className="overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-sm text-slate-500">Loading alerts...</div>
        ) : (
          <div className="divide-y divide-slate-100">
            {alerts.map((a) => (
              <div key={a.id} className="p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge
                      variant={
                        a.severity === 'CRITICAL' || a.severity === 'HIGH'
                          ? 'danger'
                          : a.severity === 'MEDIUM'
                          ? 'warning'
                          : 'info'
                      }
                    >
                      {a.severity}
                    </Badge>
                    <span className="text-xs font-mono text-slate-500">{a.type}</span>
                    <Badge variant={a.status === 'RESOLVED' ? 'success' : a.status === 'OPEN' ? 'danger' : 'neutral'}>
                      {a.status}
                    </Badge>
                  </div>
                  <p className="text-sm font-medium text-slate-900">{a.description}</p>
                  <p className="text-xs text-slate-500">
                    {a.customerEmail || 'Unknown user'} {a.qrCode ? `• QR: ${a.qrCode}` : ''} •{' '}
                    {new Date(a.detectedAt).toLocaleString()}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {a.status !== 'INVESTIGATING' && a.status !== 'RESOLVED' && (
                    <Button size="sm" variant="outline" onClick={() => updateStatus(a.id, 'INVESTIGATING')}>
                      Investigate
                    </Button>
                  )}
                  {a.status !== 'RESOLVED' && (
                    <Button size="sm" variant="success" onClick={() => updateStatus(a.id, 'RESOLVED')}>
                      Resolve
                    </Button>
                  )}
                  {a.status !== 'DISMISSED' && a.status !== 'RESOLVED' && (
                    <Button size="sm" variant="ghost" onClick={() => updateStatus(a.id, 'DISMISSED')}>
                      Dismiss
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
};
