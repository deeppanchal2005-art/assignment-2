import mongoose, { Schema, Document } from 'mongoose';

export interface IDistribution extends Document {
  dealerId: mongoose.Types.ObjectId;
  productId?: mongoose.Types.ObjectId;
  productName?: string;
  batchId?: string;
  quantity: number;
  retailerName?: string;
  status: 'IN_TRANSIT' | 'DELIVERED' | 'CONFIRMED';
  dispatchedDate: Date;
  createdAt: Date;
  updatedAt: Date;
}

const distributionSchema = new Schema<IDistribution>(
  {
    dealerId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    productId: { type: Schema.Types.ObjectId, ref: 'Product' },
    productName: { type: String },
    batchId: { type: String },
    quantity: { type: Number, required: true },
    retailerName: { type: String },
    status: {
      type: String,
      enum: ['IN_TRANSIT', 'DELIVERED', 'CONFIRMED'],
      default: 'IN_TRANSIT',
    },
    dispatchedDate: { type: Date, default: Date.now },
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

distributionSchema.index({ dealerId: 1 });
distributionSchema.index({ batchId: 1 });

export const Distribution = mongoose.model<IDistribution>('Distribution', distributionSchema);
