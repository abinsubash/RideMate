import { createHash } from 'node:crypto';
import { redisClient } from '../../../infrastructure/redis/redis.client.js';

const REFRESH_TOKEN_EXPIRY_SECONDS = 7 * 24 * 60 * 60;

const hashToken = (token: string): string => {
  return createHash('sha256').update(token).digest('hex');
};

const getRefreshTokenKey = (token: string): string => {
  return `auth:refresh-token:${hashToken(token)}`;
};

const getUserSessionsKey = (userId: string): string => {
  return `auth:user-sessions:${userId}`;
};

export const refreshTokenService = {
  save: async (token: string, userId: string): Promise<void> => {
    const hashedToken = hashToken(token);
    const tokenKey = getRefreshTokenKey(token);
    const sessionsKey = getUserSessionsKey(userId);

    await redisClient
      .multi()
      .set(tokenKey, userId, { EX: REFRESH_TOKEN_EXPIRY_SECONDS })
      .sAdd(sessionsKey, hashedToken)
      .expire(sessionsKey, REFRESH_TOKEN_EXPIRY_SECONDS)
      .exec();
  },

  exists: async (token: string): Promise<boolean> => {
    const result = await redisClient.exists(getRefreshTokenKey(token));

    return result === 1;
  },

  revoke: async (token: string): Promise<void> => {
    const tokenKey = getRefreshTokenKey(token);
    const userId = await redisClient.get(tokenKey);

    await redisClient.del(tokenKey);

    if (userId) {
      await redisClient.sRem(getUserSessionsKey(userId), hashToken(token));
    }
  },

  revokeAll: async (userId: string): Promise<void> => {
    const sessionsKey = getUserSessionsKey(userId);
    const tokenHashes = await redisClient.sMembers(sessionsKey);

    if (tokenHashes.length > 0) {
      const tokenKeys = tokenHashes.map((hash) => `auth:refresh-token:${hash}`);

      await redisClient.del(tokenKeys);
    }

    await redisClient.del(sessionsKey);
  },
};
