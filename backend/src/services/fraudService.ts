import { FraudLog } from '../models/FraudLog';
import { NotFoundError } from '../utils/errors';

export const fraudService = {
  async logFraudEvent(data: {
    userId?: string;
    productCodeId?: string;
    eventType: string;
    description: string;
    ipAddress?: string;
    severity?: string;
    customerEmail?: string;
    qrCode?: string;
  }) {
    return FraudLog.create(data);
  },

  async getFraudAlerts(filters?: { status?: string; severity?: string }) {
    const query: any = {};
    if (filters?.status) query.status = filters.status;
    if (filters?.severity) query.severity = filters.severity;

    const alerts = await FraudLog.find(query).sort({ createdAt: -1 });
    return alerts.map((a) => a.toJSON());
  },

  async updateFraudAlertStatus(id: string, status: string) {
    const alert = await FraudLog.findByIdAndUpdate(
      id,
      { status },
      { new: true, runValidators: true }
    );

    if (!alert) {
      throw new NotFoundError('Fraud alert not found');
    }

    return alert.toJSON();
  },
};
