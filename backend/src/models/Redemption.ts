import mongoose, { Schema, Document } from 'mongoose';

export interface IRedemption extends Document {
  customerId: mongoose.Types.ObjectId;
  rewardId: mongoose.Types.ObjectId;
  rewardTitle: string;
  pointsUsed: number;
  status: 'PENDING' | 'APPROVED' | 'DISPATCHED' | 'DELIVERED' | 'REJECTED';
  redemptionCode?: string;
  voucherCode?: string;
  shippingAddress?: string;
  createdAt: Date;
  updatedAt: Date;
}

const redemptionSchema = new Schema<IRedemption>(
  {
    customerId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    rewardId: { type: Schema.Types.ObjectId, ref: 'Reward', required: true },
    rewardTitle: { type: String, required: true },
    pointsUsed: { type: Number, required: true },
    status: {
      type: String,
      enum: ['PENDING', 'APPROVED', 'DISPATCHED', 'DELIVERED', 'REJECTED'],
      default: 'PENDING',
    },
    redemptionCode: { type: String },
    voucherCode: { type: String },
    shippingAddress: { type: String },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret: Record<string, any>) {
        ret.id = ret._id.toString();
        ret.pointsSpent = ret.pointsUsed;
        ret.requestedAt = ret.createdAt;
        delete ret.pointsUsed;
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

redemptionSchema.index({ customerId: 1 });
redemptionSchema.index({ rewardId: 1 });

export const Redemption = mongoose.model<IRedemption>('Redemption', redemptionSchema);
