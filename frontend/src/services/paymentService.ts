import { apiService } from './api';
import { ApiResponse } from '../types';

export const paymentService = {
  createOrder: (orderData: { amount: number; installmentId: string }) => 
    apiService.post<ApiResponse<any>>('/payments/create-order', orderData),

  verifyPayment: (paymentData: {
    razorpayOrderId: string;
    razorpayPaymentId: string;
    razorpaySignature: string;
    installmentId: string;
    mock?: boolean;
  }) => 
    apiService.post<ApiResponse<any>>('/payments/verify', paymentData),

  // Mock payment for development
  processMockPayment: (installmentId: string) => 
    apiService.post<ApiResponse<any>>('/payments/verify', {
      razorpayOrderId: `mock_order_${Date.now()}`,
      razorpayPaymentId: `mock_payment_${Date.now()}`,
      razorpaySignature: 'mock_signature',
      installmentId,
      mock: true,
    }),
};
