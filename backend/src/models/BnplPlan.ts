import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IBnplPlan extends Document {
  _id: Types.ObjectId;
  user: Types.ObjectId;
  merchantName: string;
  productName: string;
  productDescription: string;
  totalAmount: number;
  downPayment: number;
  financedAmount: number;
  installmentAmount: number;
  installmentCount: number;
  installmentFrequency: 'weekly' | 'bi-weekly' | 'monthly';
  processingFee: number;
  interestRate: number;
  status: 'pending' | 'approved' | 'active' | 'completed' | 'cancelled' | 'defaulted';
  firstInstallmentDate: Date;
  lastInstallmentDate: Date;
  nextInstallmentDate?: Date;
  paidInstallments: number;
  missedInstallments: number;
  totalPaid: number;
  remainingBalance: number;
  createdAt: Date;
  updatedAt: Date;
}

const bnplPlanSchema = new Schema<IBnplPlan>({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  merchantName: { type: String, required: true, trim: true },
  productName: { type: String, required: true, trim: true },
  productDescription: { type: String, default: '' },
  totalAmount: { type: Number, required: true, min: 100 },
  downPayment: { type: Number, default: 0, min: 0 },
  financedAmount: { type: Number, required: true },
  installmentAmount: { type: Number, required: true },
  installmentCount: { type: Number, required: true, min: 1, max: 24 },
  installmentFrequency: { type: String, enum: ['weekly', 'bi-weekly', 'monthly'], default: 'monthly' },
  processingFee: { type: Number, default: 0 },
  interestRate: { type: Number, default: 0 },
  status: { type: String, enum: ['pending', 'approved', 'active', 'completed', 'cancelled', 'defaulted'], default: 'active' },
  firstInstallmentDate: { type: Date, required: true },
  lastInstallmentDate: { type: Date, required: true },
  nextInstallmentDate: { type: Date },
  paidInstallments: { type: Number, default: 0 },
  missedInstallments: { type: Number, default: 0 },
  totalPaid: { type: Number, default: 0 },
  remainingBalance: { type: Number, required: true },
}, { timestamps: true });

export const BnplPlan = mongoose.model<IBnplPlan>('BnplPlan', bnplPlanSchema);
