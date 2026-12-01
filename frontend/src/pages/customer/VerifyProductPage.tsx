import React, { useState } from 'react';
import { QrCode, KeyRound, Store, CheckCircle2, ShieldCheck } from 'lucide-react';
import { customerService } from '../../services/customerService';
import { useToast } from '../../contexts/ToastContext';
import { VerificationResult } from '../../types';
import { Card, CardHeader } from '../../components/common/Card';
import { Input } from '../../components/common/Input';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';

export const VerifyProductPage: React.FC = () => {
  const toast = useToast();
  const [qrCode, setQrCode] = useState('');
  const [secretPin, setSecretPin] = useState('');
  const [dealerCode, setDealerCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<VerificationResult | null>(null);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setResult(null);
    try {
      const res = await customerService.verifyProduct({
        qrCode,
        secretPin,
        dealerCode: dealerCode || undefined,
      });
      setResult(res);
      toast.success('Product Verified!', res.message);
      setQrCode('');
      setSecretPin('');
    } catch (err: any) {
      toast.error('Verification Failed', err?.response?.data?.message || err?.message || 'Invalid QR code or PIN.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Verify Product Box</h1>
        <p className="text-sm text-slate-500">
          Enter the QR code and scratch-off secret PIN found inside your product box to earn loyalty points.
        </p>
      </div>

      <Card className="p-6">
        <form onSubmit={handleVerify} className="space-y-4">
          <Input
            label="QR Code"
            placeholder="e.g. QR-BRG-1001"
            value={qrCode}
            onChange={(e) => setQrCode(e.target.value)}
            leftIcon={<QrCode className="w-4 h-4" />}
            required
          />
          <Input
            label="Secret PIN"
            placeholder="4-8 digit scratch-off PIN (e.g. 482910)"
            value={secretPin}
            onChange={(e) => setSecretPin(e.target.value)}
            leftIcon={<KeyRound className="w-4 h-4" />}
            required
          />
          <Input
            label="Dealer Code (Optional)"
            placeholder="e.g. DLR-101"
            value={dealerCode}
            onChange={(e) => setDealerCode(e.target.value)}
            leftIcon={<Store className="w-4 h-4" />}
          />

          <Button type="submit" className="w-full" isLoading={loading} leftIcon={<ShieldCheck className="w-4 h-4" />}>
            Verify & Claim Points
          </Button>
        </form>
      </Card>

      {result && (
        <Card className="p-6 border-emerald-200 bg-emerald-50/50">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <h3 className="font-semibold text-emerald-900">Verification Successful</h3>
                <Badge variant="success">+{result.pointsEarned} pts</Badge>
              </div>
              <p className="text-sm text-emerald-800">{result.message}</p>
              {result.product && (
                <div className="text-xs text-emerald-700 pt-1">
                  Product: <span className="font-semibold">{result.product.name}</span> ({result.product.sku})
                </div>
              )}
            </div>
          </div>
        </Card>
      )}

      <Card>
        <CardHeader title="Quick Test Tip" subtitle="Try verifying a sample box code in demo mode" />
        <div className="px-6 pb-5 text-xs text-slate-600 space-y-1">
          <p>
            Sample QR Code: <code className="px-1.5 py-0.5 bg-slate-100 rounded">QR-BRG-9001</code> with any 4+ digit PIN (e.g. <code className="px-1.5 py-0.5 bg-slate-100 rounded">123456</code>).
          </p>
        </div>
      </Card>
    </div>
  );
};
