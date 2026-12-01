import mongoose, { Schema, Document } from 'mongoose';

export interface IReward extends Document {
  title: string;
  description?: string;
  pointsRequired: number;
  category: 'ELECTRONICS' | 'VOUCHERS' | 'MERCHANDISE' | 'DISCOUNT' | 'CASHBACK';
  stock: number;
  status: 'AVAILABLE' | 'OUT_OF_STOCK' | 'DISCONTINUED';
  imageUrl?: string;
  validUntil?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const rewardSchema = new Schema<IReward>(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, trim: true },
    pointsRequired: { type: Number, required: true, min: 1 },
    category: {
      type: String,
      enum: ['ELECTRONICS', 'VOUCHERS', 'MERCHANDISE', 'DISCOUNT', 'CASHBACK'],
      required: true,
    },
    stock: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      enum: ['AVAILABLE', 'OUT_OF_STOCK', 'DISCONTINUED'],
      default: 'AVAILABLE',
    },
    imageUrl: { type: String },
    validUntil: { type: Date },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret: Record<string, any>) {
        ret.id = ret._id.toString();
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

export const Reward = mongoose.model<IReward>('Reward', rewardSchema);
