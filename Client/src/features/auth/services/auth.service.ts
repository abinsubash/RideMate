import { authApi } from "../api/auth.api";
import type {
  CreateAccountRequest,
  PendingAccount,
  VerifyEmailOtpRequest,
  VerifiedAccount,
  LoginRequest,
  LoginResponse,
  RefreshResponse,
} from "../types/auth.types";

export const authService = {
  createPendingAccount: async (
    data: CreateAccountRequest,
  ): Promise<PendingAccount> => {
    const response = await authApi.register(data);

    if (!response.success) {
      throw new Error(response.message);
    }

    return { email: data.email };
  },

  verifyEmailOtp: async (
    data: VerifyEmailOtpRequest,
  ): Promise<VerifiedAccount> => {
    await authApi.verifyEmail(data);

    return {
      name: "",
    };
  },

  resendEmailOtp: async (email: string): Promise<void> => {
    await authApi.resendOtp(email);
  },
  login: async (data: LoginRequest): Promise<LoginResponse> => {
    return await authApi.login(data);
  },
  refresh: async (): Promise<RefreshResponse> => {
    return await authApi.refresh();
  },
};
