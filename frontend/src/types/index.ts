export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  dateOfBirth: string;
  address: {
    street: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
  };
  creditScore: number;
  maxCreditLimit: number;
  currentCreditUsed: number;
  kycStatus: 'pending' | 'verified' | 'rejected';
  isVerified: boolean;
}

export interface BnplPlan {
  id: string;
  user: string;
  merchantName: string;
  merchantId?: string;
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
  apr: number;
  status: 'pending' | 'approved' | 'active' | 'completed' | 'cancelled' | 'defaulted';
  approvalDate?: string;
  firstInstallmentDate: string;
  lastInstallmentDate: string;
  nextInstallmentDate?: string;
  installments: string[];
  paidInstallments: number;
  missedInstallments: number;
  totalPaid: number;
  remainingBalance: number;
  lateFee: number;
  createdAt: string;
  updatedAt: string;
  progressPercentage?: number;
}

export interface Installment {
  id: string;
  bnplPlan: string;
  user: string;
  installmentNumber: number;
  dueDate: string;
  amount: number;
  lateFee: number;
  status: 'pending' | 'paid' | 'overdue' | 'partially_paid';
  paidDate?: string;
  paidAmount: number;
  remainingAmount: number;
  paymentMethod?: string;
  transactionId?: string;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  razorpaySignature?: string;
  reminderSent: boolean;
  overdueDays: number;
  createdAt: string;
  updatedAt: string;
  totalDue?: number;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  error: string | null;
  isAuthenticated: boolean;
}

export interface BnplState {
  plans: BnplPlan[];
  currentPlan: BnplPlan | null;
  installments: Installment[];
  isLoading: boolean;
  error: string | null;
}

export interface PaymentState {
  orders: any[];
  currentOrder: any;
  isLoading: boolean;
  error: string | null;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data: T;
  error?: {
    message: string;
    details?: any;
  };
}

export interface CreateBnplPlanRequest {
  merchantName: string;
  productName: string;
  productDescription: string;
  totalAmount: number;
  downPayment: number;
  installmentCount: number;
  installmentFrequency: 'weekly' | 'bi-weekly' | 'monthly';
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  phone: string;
  dateOfBirth: string;
  address: {
    street: string;
    city: string;
    state: string;
    zipCode: string;
    country?: string;
  };
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RootState {
  auth: AuthState;
  bnpl: BnplState;
  payment: PaymentState;
}
