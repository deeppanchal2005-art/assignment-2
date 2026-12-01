import mongoose, { Schema, Document } from 'mongoose';

export interface IPointsTransaction extends Document {
  customerId: mongoose.Types.ObjectId;
  type: 'EARNED' | 'REDEEMED' | 'BONUS' | 'ADJUSTMENT';
  points: number;
  referenceId?: string;
  description?: string;
  balanceAfter: number;
  createdAt: Date;
}

const pointsTransactionSchema = new Schema<IPointsTransaction>(
  {
    customerId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    type: {
      type: String,
      enum: ['EARNED', 'REDEEMED', 'BONUS', 'ADJUSTMENT'],
      required: true,
    },
    points: { type: Number, required: true },
    referenceId: { type: String },
    description: { type: String },
    balanceAfter: { type: Number, required: true },
    createdAt: { type: Date, default: Date.now },
  },
  {
    toJSON: {
      transform(_doc, ret: Record<string, any>) {
        ret.id = ret._id.toString();
        ret.amount = ret.points;
        delete ret.points;
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

pointsTransactionSchema.index({ customerId: 1 });
pointsTransactionSchema.index({ type: 1 });
pointsTransactionSchema.index({ referenceId: 1 });
pointsTransactionSchema.index({ createdAt: -1 });

export const PointsTransaction = mongoose.model<IPointsTransaction>(
  'PointsTransaction',
  pointsTransactionSchema
);
