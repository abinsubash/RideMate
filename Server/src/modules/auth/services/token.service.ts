import jwt from 'jsonwebtoken';
import { env } from '../../../config/env.js';

interface TokenPayload {
  userId: string;
}

export const tokenService = {
  generateAccessToken: (userId: string): string => {
    return jwt.sign({ userId }, env.ACCESS_TOKEN_SECRET, {
      expiresIn: env.ACCESS_TOKEN_EXPIRES_IN as jwt.SignOptions['expiresIn'],
    });
  },

  generateRefreshToken: (userId: string): string => {
    return jwt.sign({ userId }, env.REFRESH_TOKEN_SECRET, {
      expiresIn: env.REFRESH_TOKEN_EXPIRES_IN as jwt.SignOptions['expiresIn'],
    });
  },

  verifyAccessToken: (token: string): TokenPayload => {
    return jwt.verify(token, env.ACCESS_TOKEN_SECRET) as TokenPayload;
  },

  verifyRefreshToken: (token: string): TokenPayload => {
    return jwt.verify(token, env.REFRESH_TOKEN_SECRET) as TokenPayload;
  },
};
