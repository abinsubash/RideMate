import { z } from 'zod';

import { GENDERS } from '../../users/types/user.types.js';

const registerBodySchema = z.object({
  name: z.string().trim().min(2).max(80),

  email: z.string().trim().email().toLowerCase(),

  phone: z.string().trim().min(10).max(15),

  password: z.string().min(8).max(72),

  gender: z.enum(GENDERS),

  terms_accepted: z.literal(true),
});

const verifyEmailOtpBodySchema = z.object({
  email: z.string().trim().email().toLowerCase(),
  otp: z.string().regex(/^\d{6}$/, 'OTP must contain 6 digits'),
});

const loginBodySchema = z.object({
  identifier: z.string().trim().min(1),
  password: z.string().min(1),
});

const resendEmailOtpBodySchema = z.object({
  email: z.string().trim().email().toLowerCase(),
});

export const registerSchema = z.object({
  body: registerBodySchema,
});

export const verifyEmailOtpSchema = z.object({
  body: verifyEmailOtpBodySchema,
});

export const loginSchema = z.object({
  body: loginBodySchema,
});

export const resendEmailOtpSchema = z.object({
  body: resendEmailOtpBodySchema,
});
const googleLoginBodySchema = z.object({
  idToken: z.string().min(1, 'Google ID token is required'),
});
export const googleLoginSchema = z.object({
  body: googleLoginBodySchema,
});
