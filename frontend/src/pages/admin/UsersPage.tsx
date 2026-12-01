import React, { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import { adminService } from '../../services/adminService';
import { useToast } from '../../contexts/ToastContext';
import { Customer, Dealer } from '../../types';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { Input } from '../../components/common/Input';

export const UsersPage: React.FC = () => {
  const toast = useToast();
  const [tab, setTab] = useState<'customers' | 'dealers'>('customers');
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [dealers, setDealers] = useState<Dealer[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [name, setName] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [territory, setTerritory] = useState('');
  const [saving, setSaving] = useState(false);

  const loadAll = async () => {
    try {
      const [c, d] = await Promise.all([adminService.getCustomers(), adminService.getDealers()]);
      setCustomers(c);
      setDealers(d);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleAddDealer = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await adminService.createDealer({ name, businessName, email, phone, territory });
      toast.success('Dealer Added', `${businessName} registered.`);
      setIsModalOpen(false);
      setName('');
      setBusinessName('');
      setEmail('');
      setPhone('');
      setTerritory('');
      await loadAll();
    } catch (err: any) {
      toast.error('Failed to add dealer', err?.message || 'Error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Customers & Dealers</h1>
          <p className="text-sm text-slate-500">Directory of registered loyalty customers and authorized distributors.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="inline-flex bg-slate-200/70 p-1 rounded-xl">
            <button
              onClick={() => setTab('customers')}
              className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                tab === 'customers' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
              }`}
            >
              Customers ({customers.length})
            </button>
            <button
              onClick={() => setTab('dealers')}
              className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                tab === 'dealers' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
              }`}
            >
              Dealers ({dealers.length})
            </button>
          </div>
          {tab === 'dealers' && (
            <Button size="sm" leftIcon={<Plus className="w-4 h-4" />} onClick={() => setIsModalOpen(true)}>
              Add Dealer
            </Button>
          )}
        </div>
      </div>

      <Card className="overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-sm text-slate-500">Loading directory...</div>
        ) : tab === 'customers' ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-6 py-3">Customer</th>
                  <th className="px-6 py-3">Points Balance</th>
                  <th className="px-6 py-3">Verified Boxes</th>
                  <th className="px-6 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {customers.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50/70">
                    <td className="px-6 py-3.5">
                      <p className="font-medium text-slate-900">{c.name}</p>
                      <p className="text-xs text-slate-500">{c.email}</p>
                    </td>
                    <td className="px-6 py-3.5 font-semibold text-amber-700">{c.pointsBalance.toLocaleString()} pts</td>
                    <td className="px-6 py-3.5 text-slate-700">{c.verifiedPurchasesCount}</td>
                    <td className="px-6 py-3.5">
                      <Badge variant={c.status === 'ACTIVE' ? 'success' : 'danger'}>{c.status}</Badge>
                    </td>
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
                  <th className="px-6 py-3">Dealer / Business</th>
                  <th className="px-6 py-3">Code</th>
                  <th className="px-6 py-3">Territory</th>
                  <th className="px-6 py-3">Verification Rate</th>
                  <th className="px-6 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {dealers.map((d) => (
                  <tr key={d.id} className="hover:bg-slate-50/70">
                    <td className="px-6 py-3.5">
                      <p className="font-medium text-slate-900">{d.businessName}</p>
                      <p className="text-xs text-slate-500">
                        {d.name} • {d.email}
                      </p>
                    </td>
                    <td className="px-6 py-3.5 font-mono text-xs text-slate-700">{d.dealerCode}</td>
                    <td className="px-6 py-3.5 text-slate-600">{d.territory}</td>
                    <td className="px-6 py-3.5 font-semibold text-emerald-700">{d.verificationRatePercentage}%</td>
                    <td className="px-6 py-3.5">
                      <Badge variant={d.status === 'ACTIVE' ? 'success' : 'warning'}>{d.status}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Add Authorized Dealer">
        <form onSubmit={handleAddDealer} className="space-y-4">
          <Input label="Contact Name" value={name} onChange={(e) => setName(e.target.value)} required />
          <Input label="Business Name" value={businessName} onChange={(e) => setBusinessName(e.target.value)} required />
          <Input label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <Input label="Phone" value={phone} onChange={(e) => setPhone(e.target.value)} required />
          <Input label="Territory" value={territory} onChange={(e) => setTerritory(e.target.value)} required />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" isLoading={saving}>
              Create Dealer
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
