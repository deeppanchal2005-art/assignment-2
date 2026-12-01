import React, { useEffect, useState } from 'react';
import { customerService } from '../../services/customerService';
import { Redemption, Transaction } from '../../types';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';

export const TransactionsPage: React.FC = () => {
  const [tab, setTab] = useState<'transactions' | 'redemptions'>('transactions');
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [redemptions, setRedemptions] = useState<Redemption[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([customerService.getTransactions(), customerService.getRedemptions()])
      .then(([txs, reds]) => {
        setTransactions(txs);
        setRedemptions(reds);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Points & Redemptions</h1>
          <p className="text-sm text-slate-500">Complete ledger of earned points and reward fulfillment status.</p>
        </div>
        <div className="inline-flex bg-slate-200/70 p-1 rounded-xl">
          <button
            onClick={() => setTab('transactions')}
            className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              tab === 'transactions' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
            }`}
          >
            Points Ledger ({transactions.length})
          </button>
          <button
            onClick={() => setTab('redemptions')}
            className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              tab === 'redemptions' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
            }`}
          >
            Redemptions ({redemptions.length})
          </button>
        </div>
      </div>

      <Card className="overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-sm text-slate-500">Loading history...</div>
        ) : tab === 'transactions' ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-6 py-3">Description</th>
                  <th className="px-6 py-3">Type</th>
                  <th className="px-6 py-3">Amount</th>
                  <th className="px-6 py-3">Balance After</th>
                  <th className="px-6 py-3">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {transactions.map((tx) => (
                  <tr key={tx.id} className="hover:bg-slate-50/70">
                    <td className="px-6 py-3.5 font-medium text-slate-900">{tx.description}</td>
                    <td className="px-6 py-3.5">
                      <Badge variant={tx.type === 'EARNED' ? 'success' : 'warning'}>{tx.type}</Badge>
                    </td>
                    <td className={`px-6 py-3.5 font-semibold ${tx.amount >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                      {tx.amount >= 0 ? `+${tx.amount}` : tx.amount}
                    </td>
                    <td className="px-6 py-3.5 text-slate-600">{tx.balanceAfter.toLocaleString()}</td>
                    <td className="px-6 py-3.5 text-slate-500">{new Date(tx.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-6 py-3">Reward</th>
                  <th className="px-6 py-3">Points Spent</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3">Voucher / Address</th>
                  <th className="px-6 py-3">Requested</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {redemptions.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50/70">
                    <td className="px-6 py-3.5 font-medium text-slate-900">{r.rewardTitle}</td>
                    <td className="px-6 py-3.5 text-slate-700">{r.pointsSpent.toLocaleString()} pts</td>
                    <td className="px-6 py-3.5">
                      <Badge
                        variant={
                          r.status === 'DELIVERED' || r.status === 'APPROVED'
                            ? 'success'
                            : r.status === 'REJECTED'
                            ? 'danger'
                            : 'info'
                        }
                      >
                        {r.status}
                      </Badge>
                    </td>
                    <td className="px-6 py-3.5 text-xs text-slate-600">{r.voucherCode || r.shippingAddress || '—'}</td>
                    <td className="px-6 py-3.5 text-slate-500">{new Date(r.requestedAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
};
