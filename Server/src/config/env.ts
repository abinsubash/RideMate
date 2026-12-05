import 'dotenv/config';
import { z } from 'zod';

const envSchema = z.object({
  PORT: z.coerce.number().int().min(1).max(65535).default(5000),

  NODE_ENV: z
    .enum(['development', 'production', 'test'])
    .default('development'),

  MONGODB_URI: z.string().min(1, 'MongoDB URI is required'),
  REDIS_URL: z
    .string()
    .min(1, 'Redis URL is required')
    .default('redis://127.0.0.1:6379'),

  EMAIL_USER: z.string().email('A valid email address is required'),
  EMAIL_APP_PASSWORD: z.string().min(1, 'Gmail app password is required'),
  OTP_HASH_SECRET: z
    .string()
    .min(64, 'OTP hash secret must be at least 64 characters'),
  ACCESS_TOKEN_SECRET: z
    .string()
    .min(64, 'Access token secret must be at least 64 characters'),

  REFRESH_TOKEN_SECRET: z
    .string()
    .min(64, 'Refresh token secret must be at least 64 characters'),

  ACCESS_TOKEN_EXPIRES_IN: z.string().default('15m'),

  REFRESH_TOKEN_EXPIRES_IN: z.string().default('7d'),

  CLIENT_URL: z.string().url().default('http://localhost:5173'),
  GOOGLE_CLIENT_ID: z.string().min(1, 'Google Client ID is required'),
});

const result = envSchema.safeParse(process.env);

if (!result.success) {
  console.error('Invalid environment variables:');
  console.error(result.error.flatten().fieldErrors);

  process.exit(1);
}

export const env = result.data;
