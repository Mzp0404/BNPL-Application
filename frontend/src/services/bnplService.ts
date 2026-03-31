import { apiService } from './api';
import { BnplPlan, Installment, CreateBnplPlanRequest, ApiResponse } from '../types';

export const bnplService = {
  createPlan: (planData: CreateBnplPlanRequest) => 
    apiService.post<ApiResponse<BnplPlan>>('/bnpl/create', planData),

  getUserPlans: () => 
    apiService.get<ApiResponse<BnplPlan[]>>('/bnpl/plans'),

  getPlanById: (planId: string) => 
    apiService.get<ApiResponse<BnplPlan>>(`/bnpl/plans/${planId}`),

  getPlanInstallments: (planId: string) => 
    apiService.get<ApiResponse<Installment[]>>(`/bnpl/plans/${planId}/installments`),
};
