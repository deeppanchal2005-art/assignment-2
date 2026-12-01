import React, { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { adminService } from '../../services/adminService';
import { useToast } from '../../contexts/ToastContext';
import { Reward } from '../../types';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import { Input } from '../../components/common/Input';

export const RewardsManagementPage: React.FC = () => {
  const toast = useToast();
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [pointsRequired, setPointsRequired] = useState(500);
  const [category, setCategory] = useState<Reward['category']>('MERCHANDISE');
  const [stock, setStock] = useState(25);
  const [saving, setSaving] = useState(false);

  const loadRewards = async () => {
    try {
      const list = await adminService.getRewards();
      setRewards(list);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRewards();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await adminService.createReward({
        title,
        description,
        pointsRequired: Number(pointsRequired),
        category,
        stock: Number(stock),
        status: 'AVAILABLE',
      });
      toast.success('Reward Created', `${title} added to catalog.`);
      setIsModalOpen(false);
      setTitle('');
      setDescription('');
      await loadRewards();
    } catch (err: any) {
      toast.error('Failed to create reward', err?.message || 'Error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    await adminService.deleteReward(id);
    toast.info('Reward removed');
    await loadRewards();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Rewards Management</h1>
          <p className="text-sm text-slate-500">Configure redeemable items, point costs, and stock levels.</p>
        </div>
        <Button leftIcon={<Plus className="w-4 h-4" />} onClick={() => setIsModalOpen(true)}>
          Add Reward
        </Button>
      </div>

      <Card className="overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-sm text-slate-500">Loading rewards...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-6 py-3">Reward</th>
                  <th className="px-6 py-3">Category</th>
                  <th className="px-6 py-3">Points</th>
                  <th className="px-6 py-3">Stock</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rewards.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50/70">
                    <td className="px-6 py-3.5">
                      <p className="font-medium text-slate-900">{r.title}</p>
                      <p className="text-xs text-slate-500 line-clamp-1">{r.description}</p>
                    </td>
                    <td className="px-6 py-3.5">
                      <Badge variant="info">{r.category}</Badge>
                    </td>
                    <td className="px-6 py-3.5 font-semibold text-amber-700">{r.pointsRequired.toLocaleString()} pts</td>
                    <td className="px-6 py-3.5 text-slate-700">{r.stock}</td>
                    <td className="px-6 py-3.5">
                      <Badge variant={r.status === 'AVAILABLE' ? 'success' : 'warning'}>{r.status}</Badge>
                    </td>
                    <td className="px-6 py-3.5 text-right">
                      <button
                        onClick={() => handleDelete(r.id)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Add New Reward">
        <form onSubmit={handleCreate} className="space-y-4">
          <Input label="Reward Title" value={title} onChange={(e) => setTitle(e.target.value)} required />
          <Input label="Description" value={description} onChange={(e) => setDescription(e.target.value)} required />
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as Reward['category'])}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm bg-white"
            >
              <option value="MERCHANDISE">MERCHANDISE</option>
              <option value="VOUCHERS">VOUCHERS</option>
              <option value="ELECTRONICS">ELECTRONICS</option>
              <option value="DISCOUNT">DISCOUNT</option>
              <option value="CASHBACK">CASHBACK</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Points Required"
              type="number"
              min={50}
              value={pointsRequired}
              onChange={(e) => setPointsRequired(Number(e.target.value))}
              required
            />
            <Input
              label="Stock"
              type="number"
              min={1}
              value={stock}
              onChange={(e) => setStock(Number(e.target.value))}
              required
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" isLoading={saving}>
              Create Reward
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
