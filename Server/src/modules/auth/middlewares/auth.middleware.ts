import type { RequestHandler } from 'express';
import { AppError } from '../../../shared/errors/AppError.js';
import { tokenService } from '../services/token.service.js';
import { userSuspensionService } from '../../users/services/suspension/userSuspension.service.js';

export const authenticate: RequestHandler = async (req, _res, next) => {
  const authorization = req.headers.authorization;

  if (!authorization || !authorization.startsWith('Bearer ')) {
    throw new AppError('Authentication required', 401);
  }

  const token = authorization.split(' ')[1];

  if (!token) {
    throw new AppError('Access token is required', 401);
  }

  let payload: { userId: string };
  try {
    payload = tokenService.verifyAccessToken(token);
  } catch {
    throw new AppError('Invalid or expired access token', 401);
  }

  await userSuspensionService.requireActiveUser(payload.userId);
  req.user = { userId: payload.userId };
  next();
};
