import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { BnplState, BnplPlan, Installment, CreateBnplPlanRequest } from '../../types';
import { bnplService } from '../../services/bnplService';

const initialState: BnplState = {
  plans: [],
  currentPlan: null,
  installments: [],
  isLoading: false,
  error: null,
};

// Async thunks
export const createBnplPlan = createAsyncThunk(
  'bnpl/createPlan',
  async (planData: CreateBnplPlanRequest, { rejectWithValue }) => {
    try {
      const response = await bnplService.createPlan(planData);
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.error?.message || 'Failed to create BNPL plan');
    }
  }
);

export const getUserPlans = createAsyncThunk(
  'bnpl/getUserPlans',
  async (_, { rejectWithValue }) => {
    try {
      const response = await bnplService.getUserPlans();
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.error?.message || 'Failed to fetch plans');
    }
  }
);

export const getPlanById = createAsyncThunk(
  'bnpl/getPlanById',
  async (planId: string, { rejectWithValue }) => {
    try {
      const response = await bnplService.getPlanById(planId);
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.error?.message || 'Failed to fetch plan');
    }
  }
);

export const getPlanInstallments = createAsyncThunk(
  'bnpl/getPlanInstallments',
  async (planId: string, { rejectWithValue }) => {
    try {
      const response = await bnplService.getPlanInstallments(planId);
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.error?.message || 'Failed to fetch installments');
    }
  }
);

const bnplSlice = createSlice({
  name: 'bnpl',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearCurrentPlan: (state) => {
      state.currentPlan = null;
      state.installments = [];
    },
    updatePlanStatus: (state, action: PayloadAction<{ planId: string; status: BnplPlan['status'] }>) => {
      const plan = state.plans.find(p => p.id === action.payload.planId);
      if (plan) {
        plan.status = action.payload.status;
      }
      if (state.currentPlan && state.currentPlan.id === action.payload.planId) {
        state.currentPlan.status = action.payload.status;
      }
    },
    updateInstallmentStatus: (state, action: PayloadAction<{ installmentId: string; status: Installment['status'] }>) => {
      const installment = state.installments.find(i => i.id === action.payload.installmentId);
      if (installment) {
        installment.status = action.payload.status;
      }
    },
  },
  extraReducers: (builder) => {
    builder
      // Create BNPL plan
      .addCase(createBnplPlan.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(createBnplPlan.fulfilled, (state, action) => {
        state.isLoading = false;
        state.plans.unshift(action.payload);
        state.currentPlan = action.payload;
        state.error = null;
      })
      .addCase(createBnplPlan.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Get user plans
      .addCase(getUserPlans.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(getUserPlans.fulfilled, (state, action) => {
        state.isLoading = false;
        state.plans = action.payload;
        state.error = null;
      })
      .addCase(getUserPlans.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Get plan by ID
      .addCase(getPlanById.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(getPlanById.fulfilled, (state, action) => {
        state.isLoading = false;
        state.currentPlan = action.payload;
        state.error = null;
      })
      .addCase(getPlanById.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Get plan installments
      .addCase(getPlanInstallments.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(getPlanInstallments.fulfilled, (state, action) => {
        state.isLoading = false;
        state.installments = action.payload;
        state.error = null;
      })
      .addCase(getPlanInstallments.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearError, clearCurrentPlan, updatePlanStatus, updateInstallmentStatus } = bnplSlice.actions;
export default bnplSlice.reducer;
