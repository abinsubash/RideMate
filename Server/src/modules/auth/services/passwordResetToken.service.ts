import { createHash, randomBytes } from 'node:crypto';

import { redisClient } from '../../../infrastructure/redis/redis.client.js';

const RESET_TOKEN_PREFIX = 'password-reset:';
const RESET_TOKEN_TTL = 15 * 60; // 15 minutes

function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

export const passwordResetTokenService = {
  async create(userId: string): Promise<string> {
    const token = randomBytes(32).toString('hex');
    const hashedToken = hashToken(token);

    const key = `${RESET_TOKEN_PREFIX}${hashedToken}`;

    await redisClient.set(key, userId, {
      EX: RESET_TOKEN_TTL,
    });

    return token;
  },

  async verify(token: string): Promise<string | null> {
    const hashedToken = hashToken(token);
    const key = `${RESET_TOKEN_PREFIX}${hashedToken}`;

    return await redisClient.get(key);
  },

  async revoke(token: string): Promise<void> {
    const hashedToken = hashToken(token);
    const key = `${RESET_TOKEN_PREFIX}${hashedToken}`;

    await redisClient.del(key);
  },
};
