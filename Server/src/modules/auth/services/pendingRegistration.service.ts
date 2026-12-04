import { redisClient } from '../../../infrastructure/redis/redis.client.js';

import type { Gender } from '../../users/types/user.types.js';

const PENDING_REGISTRATION_EXPIRY_SECONDS = 10 * 60;

export interface PendingRegistration {
  name: string;
  email: string;
  phone: string;
  password_hash: string;
  gender: Gender;
  terms_accepted_at: string;
}

const getPendingRegistrationKey = (email: string): string =>
  `auth:pending-registration:${email.toLowerCase()}`;

export const pendingRegistrationService = {
  save: async (data: PendingRegistration): Promise<void> => {
    const key = getPendingRegistrationKey(data.email);

    await redisClient.set(key, JSON.stringify(data), {
      EX: PENDING_REGISTRATION_EXPIRY_SECONDS,
    });
  },

  get: async (email: string): Promise<PendingRegistration | null> => {
    const key = getPendingRegistrationKey(email);

    const data = await redisClient.get(key);

    if (!data) {
      return null;
    }

    return JSON.parse(data) as PendingRegistration;
  },

  delete: async (email: string): Promise<void> => {
    const key = getPendingRegistrationKey(email);

    await redisClient.del(key);
  },
};
