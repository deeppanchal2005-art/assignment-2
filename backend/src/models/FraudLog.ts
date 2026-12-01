import mongoose, { Schema, Document } from 'mongoose';

export interface IFraudLog extends Document {
  userId?: mongoose.Types.ObjectId;
  productCodeId?: mongoose.Types.ObjectId;
  eventType: 'REPEATED_INVALID_PIN' | 'DUPLICATE_CODE_ATTEMPT' | 'UNUSUAL_GEO_CLUSTER' | 'SUSPICIOUS_VELOCITY';
  description: string;
  ipAddress?: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  status: 'OPEN' | 'INVESTIGATING' | 'RESOLVED' | 'DISMISSED';
  customerEmail?: string;
  qrCode?: string;
  createdAt: Date;
}

const fraudLogSchema = new Schema<IFraudLog>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User' },
    productCodeId: { type: Schema.Types.ObjectId, ref: 'ProductCode' },
    eventType: {
      type: String,
      enum: ['REPEATED_INVALID_PIN', 'DUPLICATE_CODE_ATTEMPT', 'UNUSUAL_GEO_CLUSTER', 'SUSPICIOUS_VELOCITY'],
      required: true,
    },
    description: { type: String, required: true },
    ipAddress: { type: String },
    severity: {
      type: String,
      enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'],
      default: 'MEDIUM',
    },
    status: {
      type: String,
      enum: ['OPEN', 'INVESTIGATING', 'RESOLVED', 'DISMISSED'],
      default: 'OPEN',
    },
    customerEmail: { type: String },
    qrCode: { type: String },
    createdAt: { type: Date, default: Date.now },
  },
  {
    toJSON: {
      transform(_doc, ret: Record<string, any>) {
        ret.id = ret._id.toString();
        ret.type = ret.eventType;
        ret.detectedAt = ret.createdAt;
        ret.customerId = ret.userId ? ret.userId.toString() : undefined;
        delete ret.eventType;
        delete ret.userId;
        delete ret.productCodeId;
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

fraudLogSchema.index({ userId: 1 });
fraudLogSchema.index({ eventType: 1 });
fraudLogSchema.index({ severity: 1 });
fraudLogSchema.index({ status: 1 });
fraudLogSchema.index({ createdAt: -1 });

export const FraudLog = mongoose.model<IFraudLog>('FraudLog', fraudLogSchema);
