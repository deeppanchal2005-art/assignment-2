import React, { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { adminService } from '../../services/adminService';
import { useToast } from '../../contexts/ToastContext';
import { Product } from '../../types';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import { Input } from '../../components/common/Input';

export const ProductsPage: React.FC = () => {
  const toast = useToast();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [name, setName] = useState('');
  const [sku, setSku] = useState('');
  const [category, setCategory] = useState('Mechanical Components');
  const [description, setDescription] = useState('');
  const [pointsPerProduct, setPointsPerProduct] = useState(200);
  const [saving, setSaving] = useState(false);

  const loadProducts = async () => {
    try {
      const list = await adminService.getProducts();
      setProducts(list);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await adminService.createProduct({
        name,
        sku,
        category,
        description,
        pointsPerProduct: Number(pointsPerProduct),
        status: 'ACTIVE',
      });
      toast.success('Product Created', `${name} added to catalog.`);
      setIsModalOpen(false);
      setName('');
      setSku('');
      setDescription('');
      await loadProducts();
    } catch (err: any) {
      toast.error('Failed to create product', err?.message || 'Error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    await adminService.deleteProduct(id);
    toast.info('Product removed');
    await loadProducts();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Factory Products</h1>
          <p className="text-sm text-slate-500">Manage manufactured SKUs and loyalty points per box.</p>
        </div>
        <Button leftIcon={<Plus className="w-4 h-4" />} onClick={() => setIsModalOpen(true)}>
          Add Product
        </Button>
      </div>

      <Card className="overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-sm text-slate-500">Loading products...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-6 py-3">Product</th>
                  <th className="px-6 py-3">SKU</th>
                  <th className="px-6 py-3">Category</th>
                  <th className="px-6 py-3">Points / Box</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {products.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/70">
                    <td className="px-6 py-3.5">
                      <p className="font-medium text-slate-900">{p.name}</p>
                      <p className="text-xs text-slate-500 line-clamp-1">{p.description}</p>
                    </td>
                    <td className="px-6 py-3.5 font-mono text-xs text-slate-600">{p.sku}</td>
                    <td className="px-6 py-3.5 text-slate-600">{p.category}</td>
                    <td className="px-6 py-3.5 font-semibold text-blue-600">{p.pointsPerProduct} pts</td>
                    <td className="px-6 py-3.5">
                      <Badge variant={p.status === 'ACTIVE' ? 'success' : 'neutral'}>{p.status}</Badge>
                    </td>
                    <td className="px-6 py-3.5 text-right">
                      <button
                        onClick={() => handleDelete(p.id)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                        title="Delete product"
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

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Add New Product"
        description="Create a factory product SKU for QR batch generation."
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <Input label="Product Name" value={name} onChange={(e) => setName(e.target.value)} required />
          <Input label="SKU" placeholder="SKU-BRG-2001" value={sku} onChange={(e) => setSku(e.target.value)} required />
          <Input label="Category" value={category} onChange={(e) => setCategory(e.target.value)} required />
          <Input
            label="Points Per Box"
            type="number"
            min={10}
            value={pointsPerProduct}
            onChange={(e) => setPointsPerProduct(Number(e.target.value))}
            required
          />
          <Input label="Description" value={description} onChange={(e) => setDescription(e.target.value)} required />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" isLoading={saving}>
              Create Product
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
