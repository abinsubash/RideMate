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
import type {
  UpdateProfileRequest,
  ChangePasswordRequest,
} from "../api/auth.api";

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
  requestPasswordReset: async (email: string): Promise<void> => {
    const response = await authApi.forgotPassword(email);

    if (!response.success) {
      throw new Error(response.message || "Unable to send a reset link.");
    }
  },
  login: async (data: LoginRequest): Promise<LoginResponse> => {
    return await authApi.login(data);
  },
  googleLogin: async (idToken: string): Promise<LoginResponse> => {
    return await authApi.googleLogin(idToken);
  },
  refresh: async (): Promise<RefreshResponse> => {
    return await authApi.refresh();
  },
  resetPassword: async (
    token: string,
    password: string,
    confirmPassword: string,
  ): Promise<void> => {
    const response = await authApi.resetPassword({
      token,
      password,
      confirmPassword,
    });

    if (!response.success) {
      throw new Error(response.message || "Unable to reset password.");
    }
  },
  logout: async (): Promise<void> => {
    const response = await authApi.logout();

    if (!response.success) {
      throw new Error(response.message || "Unable to log out.");
    }
  },
  getMe: async () => {
    return await authApi.getMe();
  },
  updateProfile: async (data: UpdateProfileRequest) => {
    const response = await authApi.updateProfile(data);

    if (!response.success) {
      throw new Error(response.message || "Unable to update profile.");
    }

    return response.data.user;
  },
  changePassword: async (data: ChangePasswordRequest) => {
    const response = await authApi.changePassword(data);

    if (!response.success) {
      throw new Error(response.message || "Unable to change password.");
    }

    return response;
  },
  setPassword: async (data: { new_password: string }) => {
  const response = await authApi.setPassword(data);

  if (!response.success) {
    throw new Error(response.message || "Unable to set password.");
  }

  return response;
},
};
