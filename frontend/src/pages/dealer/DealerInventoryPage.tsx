import React, { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import { dealerService } from '../../services/dealerService';
import { useToast } from '../../contexts/ToastContext';
import { Card, CardHeader } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { Input } from '../../components/common/Input';

export const DealerInventoryPage: React.FC = () => {
  const toast = useToast();
  const [inventory, setInventory] = useState<any[]>([]);
  const [distributions, setDistributions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [batchNumber, setBatchNumber] = useState('');
  const [productName, setProductName] = useState('');
  const [retailerName, setRetailerName] = useState('');
  const [quantity, setQuantity] = useState(25);
  const [saving, setSaving] = useState(false);

  const loadData = async () => {
    try {
      const [inv, dist] = await Promise.all([dealerService.getInventory(), dealerService.getDistributions()]);
      setInventory(inv);
      setDistributions(dist);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleDispatch = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await dealerService.recordDistribution({
        batchNumber,
        productName,
        retailerName,
        quantity: Number(quantity),
      });
      toast.success('Dispatch Recorded', `${quantity} boxes dispatched to ${retailerName}.`);
      setIsModalOpen(false);
      setBatchNumber('');
      setProductName('');
      setRetailerName('');
      await loadData();
    } catch (err: any) {
      toast.error('Failed to record dispatch', err?.message || 'Error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Inventory & Dispatches</h1>
          <p className="text-sm text-slate-500">Warehouse stock levels and retailer distribution logs.</p>
        </div>
        <Button leftIcon={<Plus className="w-4 h-4" />} onClick={() => setIsModalOpen(true)}>
          Record Dispatch
        </Button>
      </div>

      <Card className="overflow-hidden">
        <CardHeader title="Warehouse Inventory" />
        {loading ? (
          <div className="p-8 text-center text-sm text-slate-500">Loading inventory...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-6 py-3">Product</th>
                  <th className="px-6 py-3">Batch</th>
                  <th className="px-6 py-3">In Warehouse</th>
                  <th className="px-6 py-3">Dispatched</th>
                  <th className="px-6 py-3">Verified</th>
                  <th className="px-6 py-3">Rate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {inventory.map((item, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/70">
                    <td className="px-6 py-3.5">
                      <p className="font-medium text-slate-900">{item.productName}</p>
                      <p className="text-xs text-slate-500 font-mono">{item.sku}</p>
                    </td>
                    <td className="px-6 py-3.5 text-xs text-slate-600">{item.batchNumber}</td>
                    <td className="px-6 py-3.5 font-medium text-slate-900">{item.boxesInWarehouse}</td>
                    <td className="px-6 py-3.5 text-slate-700">{item.boxesDispatched}</td>
                    <td className="px-6 py-3.5 text-emerald-700 font-medium">{item.boxesVerified}</td>
                    <td className="px-6 py-3.5">
                      <Badge variant="success">{item.verificationRate}%</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Card className="overflow-hidden">
        <CardHeader title="Distribution Log" />
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-6 py-3">Product</th>
                <th className="px-6 py-3">Retailer</th>
                <th className="px-6 py-3">Batch</th>
                <th className="px-6 py-3">Quantity</th>
                <th className="px-6 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {distributions.map((d) => (
                <tr key={d.id} className="hover:bg-slate-50/70">
                  <td className="px-6 py-3.5 font-medium text-slate-900">{d.productName}</td>
                  <td className="px-6 py-3.5 text-slate-700">{d.retailerName}</td>
                  <td className="px-6 py-3.5 text-xs text-slate-600">{d.batchNumber}</td>
                  <td className="px-6 py-3.5 font-semibold text-slate-900">{d.quantity} boxes</td>
                  <td className="px-6 py-3.5">
                    <Badge variant={d.status === 'CONFIRMED' ? 'success' : 'info'}>{d.status}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Record Box Dispatch">
        <form onSubmit={handleDispatch} className="space-y-4">
          <Input label="Batch Number" placeholder="BATCH-2025-05" value={batchNumber} onChange={(e) => setBatchNumber(e.target.value)} required />
          <Input label="Product Name" value={productName} onChange={(e) => setProductName(e.target.value)} required />
          <Input label="Retailer Name" value={retailerName} onChange={(e) => setRetailerName(e.target.value)} required />
          <Input label="Quantity (Boxes)" type="number" min={1} value={quantity} onChange={(e) => setQuantity(Number(e.target.value))} required />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" isLoading={saving}>
              Save Dispatch
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
