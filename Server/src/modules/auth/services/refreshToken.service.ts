import { createHash } from 'node:crypto';
import { redisClient } from '../../../infrastructure/redis/redis.client.js';

const REFRESH_TOKEN_EXPIRY_SECONDS = 7 * 24 * 60 * 60;

const getRefreshTokenKey = (token: string): string => {
  const hashedToken = createHash('sha256').update(token).digest('hex');

  return `auth:refresh-token:${hashedToken}`;
};

export const refreshTokenService = {
  save: async (token: string, userId: string): Promise<void> => {
    await redisClient.set(getRefreshTokenKey(token), userId, {
      EX: REFRESH_TOKEN_EXPIRY_SECONDS,
    });
  },

  exists: async (token: string): Promise<boolean> => {
    const result = await redisClient.exists(getRefreshTokenKey(token));

    return result === 1;
  },

  revoke: async (token: string): Promise<void> => {
    await redisClient.del(getRefreshTokenKey(token));
  },
};
