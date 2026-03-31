import { apiService } from './api';
import { User, RegisterRequest, LoginRequest, ApiResponse } from '../types';

export const authService = {
  register: (userData: RegisterRequest) => 
    apiService.post<ApiResponse<{ user: User; token: string }>>('/auth/register', userData),

  login: (credentials: LoginRequest) => 
    apiService.post<ApiResponse<{ user: User; token: string }>>('/auth/login', credentials),

  getCurrentUser: () => 
    apiService.get<ApiResponse<{ user: User }>>('/auth/me'),

  updateProfile: (profileData: Partial<User>) => 
    apiService.put<ApiResponse<{ user: User }>>('/auth/profile', profileData),
};
