import apiClient from "../../../api/client";
import type {
  AuthUser,
  CreateAccountRequest,
  Gender,
  LoginRequest,
  LoginResponse,
  RefreshResponse,
  VerifyEmailOtpRequest,
} from "../types/auth.types";

export interface UpdateProfileRequest {
  name?: string;
  phone?: string;
  gender?: Gender;
  date_of_birth?: string;
  location?: string;
  bio?: string;
}

export interface UpdateProfileResponse {
  success: boolean;
  message: string;
  data: {
    user: AuthUser;
  };
}
export interface ChangePasswordRequest {
  current_password: string;
  new_password: string;
}
interface ApiResponse {
  success: boolean;
  message: string;
}
export interface MeResponse {
  success: boolean;
  message: string;
  data: {
    user: AuthUser;
  };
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
  forgotPassword: async (email: string): Promise<ApiResponse> => {
    const response = await apiClient.post<ApiResponse>(
      "/auth/forgot-password",
      { email },
    );

    return response.data;
  },
  login: async (data: LoginRequest): Promise<LoginResponse> => {
    const response = await apiClient.post<LoginResponse>("/auth/login", data);

    return response.data;
  },
  googleLogin: async (idToken: string): Promise<LoginResponse> => {
    const response = await apiClient.post<LoginResponse>("/auth/google", {
      idToken,
    });

    return response.data;
  },
  refresh: async (): Promise<RefreshResponse> => {
    const response = await apiClient.post<RefreshResponse>("/auth/refresh");

    return response.data;
  },
  resetPassword: async (data: {
    token: string;
    password: string;
    confirmPassword: string;
  }): Promise<ApiResponse> => {
    const response = await apiClient.post<ApiResponse>(
      "/auth/reset-password",
      data,
    );

    return response.data;
  },
  logout: async (): Promise<ApiResponse> => {
    const response = await apiClient.post<ApiResponse>("/auth/logout");

    return response.data;
  },
  getMe: async (): Promise<MeResponse> => {
    const response = await apiClient.get<MeResponse>("/auth/me");
    return response.data;
  },
  updateProfile: async (
    data: UpdateProfileRequest,
  ): Promise<UpdateProfileResponse> => {
    const response = await apiClient.patch<UpdateProfileResponse>(
      "/users/me",
      data,
    );

    return response.data;
  },
  changePassword: async (data: ChangePasswordRequest): Promise<ApiResponse> => {
    const response = await apiClient.patch<ApiResponse>(
      "/users/me/password",
      data,
    );

    return response.data;
  },
  setPassword: async (data: { new_password: string }): Promise<ApiResponse> => {
  const response = await apiClient.patch<ApiResponse>(
    "/users/me/password/set",
    data,
  );

  return response.data;
},
updateCurrentRole: async (
  current_role: "PASSENGER" | "DRIVER",
): Promise<MeResponse> => {
  const response = await apiClient.patch<MeResponse>(
    "/users/me/current-role",
    { current_role },
  );
  return response.data;
},
};
