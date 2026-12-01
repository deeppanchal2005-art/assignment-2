import mongoose, { Schema, Document } from 'mongoose';

export interface IDealerProfile extends Document {
  userId: mongoose.Types.ObjectId;
  businessName: string;
  dealerCode: string;
  contactNumber?: string;
  territory?: string;
  address?: string;
  status: 'ACTIVE' | 'INACTIVE' | 'PENDING';
  commissionBalance: number;
  createdAt: Date;
  updatedAt: Date;
}

const dealerProfileSchema = new Schema<IDealerProfile>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    businessName: { type: String, required: true, trim: true },
    dealerCode: { type: String, required: true, unique: true, uppercase: true },
    contactNumber: { type: String, trim: true },
    territory: { type: String, trim: true },
    address: { type: String, trim: true },
    status: {
      type: String,
      enum: ['ACTIVE', 'INACTIVE', 'PENDING'],
      default: 'PENDING',
    },
    commissionBalance: { type: Number, default: 0 },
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

dealerProfileSchema.index({ userId: 1 }, { unique: true });
dealerProfileSchema.index({ dealerCode: 1 }, { unique: true });

export const DealerProfile = mongoose.model<IDealerProfile>('DealerProfile', dealerProfileSchema);
