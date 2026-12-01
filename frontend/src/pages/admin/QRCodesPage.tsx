import React, { useEffect, useState } from 'react';
import { QrCode, Plus } from 'lucide-react';
import { adminService } from '../../services/adminService';
import { useToast } from '../../contexts/ToastContext';
import { Product, QRCodeItem } from '../../types';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import { Input } from '../../components/common/Input';

export const QRCodesPage: React.FC = () => {
  const toast = useToast();
  const [codes, setCodes] = useState<QRCodeItem[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [productId, setProductId] = useState('');
  const [quantity, setQuantity] = useState(25);
  const [batchNumber, setBatchNumber] = useState(`BATCH-${new Date().getFullYear()}-08`);
  const [generating, setGenerating] = useState(false);

  const loadData = async () => {
    try {
      const [c, p] = await Promise.all([adminService.getCodes(), adminService.getProducts()]);
      setCodes(c);
      setProducts(p);
      if (p.length > 0 && !productId) setProductId(p[0].id);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setGenerating(true);
    try {
      const res = await adminService.generateCodes({
        productId,
        quantity: Number(quantity),
        batchNumber,
      });
      toast.success('Batch Generated', `Generated ${res.generatedCount} QR codes for ${res.batchNumber}.`);
      setIsModalOpen(false);
      await loadData();
    } catch (err: any) {
      toast.error('Generation Failed', err?.message || 'Unable to generate codes.');
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">QR Code Batches</h1>
          <p className="text-sm text-slate-500">Generate unique box QR codes and monitor redemption status.</p>
        </div>
        <Button leftIcon={<Plus className="w-4 h-4" />} onClick={() => setIsModalOpen(true)}>
          Generate Batch
        </Button>
      </div>

      <Card className="overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-sm text-slate-500">Loading QR codes...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-6 py-3">QR Code</th>
                  <th className="px-6 py-3">Product</th>
                  <th className="px-6 py-3">Batch</th>
                  <th className="px-6 py-3">Points</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3">Generated</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {codes.slice(0, 50).map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50/70">
                    <td className="px-6 py-3.5 font-mono text-xs font-semibold text-slate-900 flex items-center gap-2">
                      <QrCode className="w-4 h-4 text-slate-400" />
                      {c.code}
                    </td>
                    <td className="px-6 py-3.5 text-slate-700">{c.productName}</td>
                    <td className="px-6 py-3.5 text-xs text-slate-600">{c.batchNumber}</td>
                    <td className="px-6 py-3.5 font-semibold text-blue-600">{c.pointsValue} pts</td>
                    <td className="px-6 py-3.5">
                      <Badge
                        variant={
                          c.status === 'ACTIVE'
                            ? 'success'
                            : c.status === 'REDEEMED'
                            ? 'info'
                            : 'danger'
                        }
                      >
                        {c.status}
                      </Badge>
                    </td>
                    <td className="px-6 py-3.5 text-slate-500">{new Date(c.generatedAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Generate QR Code Batch"
        description="Create unique QR + PIN pairs for factory packaging."
      >
        <form onSubmit={handleGenerate} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Product</label>
            <select
              value={productId}
              onChange={(e) => setProductId(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              required
            >
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.pointsPerProduct} pts)
                </option>
              ))}
            </select>
          </div>
          <Input
            label="Batch Number"
            value={batchNumber}
            onChange={(e) => setBatchNumber(e.target.value)}
            required
          />
          <Input
            label="Quantity"
            type="number"
            min={1}
            max={500}
            value={quantity}
            onChange={(e) => setQuantity(Number(e.target.value))}
            required
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" isLoading={generating}>
              Generate Codes
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
