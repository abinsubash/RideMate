export type Gender = "MALE" | "FEMALE" | "OTHER";

export interface SignupFields {
  fullName: string;
  email: string;
  phone: string;
  password: string;
  gender: Gender | "";
  confirmPassword: string;
  termsAccepted: boolean;
}

export interface CreateAccountRequest {
  name: string;
  email: string;
  phone: string;
  password: string;
  gender: Gender;
  terms_accepted: true;
}

export interface PendingAccount {
  email: string;
}

export interface VerifyEmailOtpRequest {
  email: string;
  otp: string;
}

export interface VerifiedAccount {
  name: string;
}

export interface LoginRequest {
  identifier: string;
  password: string;
}
export interface AuthUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  gender: Gender;
  date_of_birth?: string;
  location?: string;
  bio?: string;
  avatar_url?: string;
  roles: string[];
  current_role: string;
  email_verified: boolean;
  phone_verified: boolean;
  has_password: boolean;
  created_at?: string;
}

export interface LoginResponse {
  success: boolean;
  message: string;
  data: {
    accessToken: string;
    user: AuthUser;
  };
}

export interface RefreshResponse {
  success: boolean;
  message: string;
  data: {
    accessToken: string;
    user: AuthUser;
  };
}
