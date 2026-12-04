import apiClient from "../../../api/client";
import type {
  CreateAccountRequest,
  LoginRequest,
  LoginResponse,
  RefreshResponse,
  VerifyEmailOtpRequest,
} from "../types/auth.types";

interface ApiResponse {
  success: boolean;
  message: string;
}

export const authApi = {
  register: async (data: CreateAccountRequest): Promise<ApiResponse> => {
    const response = await apiClient.post<ApiResponse>("/auth/register", data);

    return response.data;
  },

  verifyEmail: async (data: VerifyEmailOtpRequest): Promise<ApiResponse> => {
    const response = await apiClient.post<ApiResponse>(
      "/auth/verify-email",
      data,
    );

    return response.data;
  },

  resendOtp: async (email: string): Promise<ApiResponse> => {
    const response = await apiClient.post<ApiResponse>("/auth/resend-otp", {
      email,
    });

    return response.data;
  },
  login: async (data: LoginRequest): Promise<LoginResponse> => {
    const response = await apiClient.post<LoginResponse>("/auth/login", data);

    return response.data;
  },
  refresh: async (): Promise<RefreshResponse> => {
    const response = await apiClient.post<RefreshResponse>("/auth/refresh");

    return response.data;
  },
};
