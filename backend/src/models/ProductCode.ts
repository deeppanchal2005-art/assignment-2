import mongoose, { Schema, Document } from 'mongoose';

export interface IProductCode extends Document {
  productId: mongoose.Types.ObjectId;
  uniqueCode: string;
  pinHash: string;
  status: 'ACTIVE' | 'REDEEMED' | 'DISABLED' | 'EXPIRED' | 'BLOCKED';
  generatedAt: Date;
  redeemedAt?: Date;
  redeemedBy?: mongoose.Types.ObjectId;
  dealerId?: mongoose.Types.ObjectId;
  batchId: string;
  pointsValue: number;
  failedAttempts: number;
  lastFailedAttempt?: Date;
  metadata?: any;
}

const productCodeSchema = new Schema<IProductCode>(
  {
    productId: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
    uniqueCode: { type: String, required: true, unique: true, uppercase: true },
    pinHash: { type: String, required: true, select: false },
    status: {
      type: String,
      enum: ['ACTIVE', 'REDEEMED', 'DISABLED', 'EXPIRED', 'BLOCKED'],
      default: 'ACTIVE',
    },
    generatedAt: { type: Date, default: Date.now },
    redeemedAt: { type: Date },
    redeemedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    dealerId: { type: Schema.Types.ObjectId, ref: 'User' },
    batchId: { type: String, required: true },
    pointsValue: { type: Number, default: 0 },
    failedAttempts: { type: Number, default: 0 },
    lastFailedAttempt: { type: Date },
    metadata: { type: Schema.Types.Mixed },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret: Record<string, any>) {
        ret.id = ret._id.toString();
        delete ret._id;
        delete ret.__v;
        delete ret.pinHash;
        return ret;
      },
    },
  }
);

productCodeSchema.index({ uniqueCode: 1 }, { unique: true });
productCodeSchema.index({ batchId: 1 });
productCodeSchema.index({ status: 1 });
productCodeSchema.index({ productId: 1 });
productCodeSchema.index({ redeemedBy: 1 });

export const ProductCode = mongoose.model<IProductCode>('ProductCode', productCodeSchema);
