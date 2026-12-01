import mongoose, { Schema, Document } from 'mongoose';

export interface IProduct extends Document {
  name: string;
  sku: string;
  category: string;
  description?: string;
  pointsPerUnit: number;
  status: 'ACTIVE' | 'INACTIVE' | 'DISCONTINUED';
  imageUrl?: string;
  createdAt: Date;
  updatedAt: Date;
}

const productSchema = new Schema<IProduct>(
  {
    name: { type: String, required: true, trim: true },
    sku: { type: String, required: true, unique: true, uppercase: true, trim: true },
    category: { type: String, required: true, trim: true },
    description: { type: String, trim: true },
    pointsPerUnit: { type: Number, required: true, min: 1 },
    status: {
      type: String,
      enum: ['ACTIVE', 'INACTIVE', 'DISCONTINUED'],
      default: 'ACTIVE',
    },
    imageUrl: { type: String },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret: Record<string, any>) {
        ret.id = ret._id.toString();
        ret.pointsPerProduct = ret.pointsPerUnit;
        delete ret.pointsPerUnit;
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

productSchema.index({ sku: 1 }, { unique: true });
productSchema.index({ status: 1 });
productSchema.index({ category: 1 });

export const Product = mongoose.model<IProduct>('Product', productSchema);
