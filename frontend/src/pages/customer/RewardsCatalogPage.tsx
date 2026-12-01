import React, { useEffect, useState } from 'react';
import { Gift, Award } from 'lucide-react';
import { customerService } from '../../services/customerService';
import { useToast } from '../../contexts/ToastContext';
import { Reward } from '../../types';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import { Input } from '../../components/common/Input';

export const RewardsCatalogPage: React.FC = () => {
  const toast = useToast();
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [pointsBalance, setPointsBalance] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [selectedReward, setSelectedReward] = useState<Reward | null>(null);
  const [shippingAddress, setShippingAddress] = useState('');
  const [redeeming, setRedeeming] = useState(false);

  const loadData = async () => {
    try {
      const [rew, pts] = await Promise.all([customerService.getRewards(), customerService.getPoints()]);
      setRewards(rew);
      setPointsBalance(pts.pointsBalance);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleRedeem = async () => {
    if (!selectedReward) return;
    setRedeeming(true);
    try {
      await customerService.redeemReward(selectedReward.id, shippingAddress || undefined);
      toast.success('Reward Redeemed!', `You redeemed ${selectedReward.title}.`);
      setSelectedReward(null);
      setShippingAddress('');
      await loadData();
    } catch (err: any) {
      toast.error('Redemption Failed', err?.response?.data?.message || err?.message || 'Unable to redeem reward.');
    } finally {
      setRedeeming(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Rewards Catalog</h1>
          <p className="text-sm text-slate-500">Redeem your earned loyalty points for tools, vouchers, and cashback.</p>
        </div>
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-amber-50 border border-amber-200 rounded-xl text-amber-800 text-sm font-semibold">
          <Award className="w-4 h-4 text-amber-600" />
          <span>Available: {pointsBalance.toLocaleString()} pts</span>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-56 bg-white rounded-2xl border border-slate-200 animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {rewards.map((reward) => {
            const canAfford = pointsBalance >= reward.pointsRequired;
            const inStock = reward.status === 'AVAILABLE' && reward.stock > 0;
            return (
              <Card key={reward.id} hoverEffect className="p-5 flex flex-col justify-between gap-4">
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                      <Gift className="w-5 h-5" />
                    </div>
                    <Badge variant={inStock ? 'success' : 'neutral'}>{reward.category}</Badge>
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-900">{reward.title}</h3>
                    <p className="text-xs text-slate-500 mt-1 line-clamp-2">{reward.description}</p>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                  <div>
                    <span className="text-base font-bold text-slate-900">
                      {reward.pointsRequired.toLocaleString()}
                    </span>
                    <span className="text-xs text-slate-500 ml-1">pts</span>
                    <p className="text-[11px] text-slate-400">{reward.stock} in stock</p>
                  </div>
                  <Button
                    size="sm"
                    disabled={!canAfford || !inStock}
                    onClick={() => setSelectedReward(reward)}
                  >
                    {!inStock ? 'Out of Stock' : !canAfford ? 'Need More Pts' : 'Redeem'}
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Modal
        isOpen={!!selectedReward}
        onClose={() => setSelectedReward(null)}
        title="Confirm Reward Redemption"
        description={selectedReward ? `Redeem "${selectedReward.title}" for ${selectedReward.pointsRequired.toLocaleString()} points?` : ''}
        footer={
          <>
            <Button variant="ghost" onClick={() => setSelectedReward(null)}>
              Cancel
            </Button>
            <Button onClick={handleRedeem} isLoading={redeeming}>
              Confirm Redeem
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Input
            label="Shipping Address (if physical item)"
            placeholder="123 Workshop Ave, Suite 4B"
            value={shippingAddress}
            onChange={(e) => setShippingAddress(e.target.value)}
          />
        </div>
      </Modal>
    </div>
  );
};
