import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IInstallment extends Document {
  _id: Types.ObjectId;
  bnplPlan: Types.ObjectId;
  user: Types.ObjectId;
  installmentNumber: number;
  dueDate: Date;
  amount: number;
  lateFee: number;
  status: 'pending' | 'paid' | 'overdue' | 'partially_paid';
  paidDate?: Date;
  paidAmount: number;
  remainingAmount: number;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  razorpaySignature?: string;
  createdAt: Date;
  updatedAt: Date;
}

const installmentSchema = new Schema<IInstallment>({
  bnplPlan: { type: Schema.Types.ObjectId, ref: 'BnplPlan', required: true, index: true },
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  installmentNumber: { type: Number, required: true },
  dueDate: { type: Date, required: true },
  amount: { type: Number, required: true },
  lateFee: { type: Number, default: 0 },
  status: { type: String, enum: ['pending', 'paid', 'overdue', 'partially_paid'], default: 'pending' },
  paidDate: { type: Date },
  paidAmount: { type: Number, default: 0 },
  remainingAmount: { type: Number, required: true },
  razorpayOrderId: { type: String },
  razorpayPaymentId: { type: String },
  razorpaySignature: { type: String },
}, { timestamps: true });

export const Installment = mongoose.model<IInstallment>('Installment', installmentSchema);
