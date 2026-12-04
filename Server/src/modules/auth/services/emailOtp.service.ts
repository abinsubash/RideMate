import { createHmac, randomInt, timingSafeEqual } from 'node:crypto';
import { env } from '../../../config/env.js';
import { redisClient } from '../../../infrastructure/redis/redis.client.js';
import { AppError } from '../../../shared/errors/AppError.js';

const OTP_EXPIRY_SECONDS = 2 * 60;
const OTP_RESEND_COOLDOWN_SECONDS = 60;
const OTP_MAX_ATTEMPTS = 5;

const getOtpKey = (email: string): string =>
  `auth:email-otp:${email.toLowerCase()}`;

const getAttemptsKey = (email: string): string =>
  `auth:email-otp-attempts:${email.toLowerCase()}`;

const getCooldownKey = (email: string): string =>
  `auth:email-otp-cooldown:${email.toLowerCase()}`;

const hashOtp = (email: string, otp: string): Buffer =>
  createHmac('sha256', env.OTP_HASH_SECRET)
    .update(`${email.toLowerCase()}:${otp}`)
    .digest();

export const emailOtpService = {
  generate: async (email: string): Promise<string> => {
    const normalizedEmail = email.toLowerCase();

    const cooldownExists = await redisClient.exists(
      getCooldownKey(normalizedEmail),
    );

    if (cooldownExists) {
      throw new AppError('Please wait before requesting another OTP', 429);
    }

    const otp = randomInt(100000, 1000000).toString();
    const hashedOtp = hashOtp(normalizedEmail, otp).toString('hex');

    await redisClient
      .multi()
      .set(getOtpKey(normalizedEmail), hashedOtp, {
        EX: OTP_EXPIRY_SECONDS,
      })
      .set(getAttemptsKey(normalizedEmail), '0', {
        EX: OTP_EXPIRY_SECONDS,
      })
      .set(getCooldownKey(normalizedEmail), '1', {
        EX: OTP_RESEND_COOLDOWN_SECONDS,
      })
      .exec();

    return otp;
  },

  verify: async (email: string, otp: string): Promise<boolean> => {
    const normalizedEmail = email.toLowerCase();
    const otpKey = getOtpKey(normalizedEmail);
    const attemptsKey = getAttemptsKey(normalizedEmail);

    const storedHash = await redisClient.get(otpKey);

    if (!storedHash) {
      return false;
    }

    const attempts = Number((await redisClient.get(attemptsKey)) ?? '0');

    if (attempts >= OTP_MAX_ATTEMPTS) {
      await redisClient.del(otpKey);
      await redisClient.del(attemptsKey);
      return false;
    }

    const suppliedHash = hashOtp(normalizedEmail, otp);
    const storedHashBuffer = Buffer.from(storedHash, 'hex');

    const isValid =
      suppliedHash.length === storedHashBuffer.length &&
      timingSafeEqual(suppliedHash, storedHashBuffer);

    if (isValid) {
      await redisClient.del(otpKey);
      await redisClient.del(attemptsKey);
      return true;
    }

    const updatedAttempts = await redisClient.incr(attemptsKey);

    if (updatedAttempts >= OTP_MAX_ATTEMPTS) {
      await redisClient.del(otpKey);
      await redisClient.del(attemptsKey);
    }

    return false;
  },
};
