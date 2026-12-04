import type { RequestHandler } from 'express';
import { AppError } from '../../../shared/errors/AppError.js';
import { userRepository } from '../../users/repositories/user.repository.js';
import type { UserRole } from '../../users/types/user.types.js';

export const authorize = (...allowedRoles: UserRole[]): RequestHandler => {
  return async (req, _res, next) => {
    if (!req.user) {
      throw new AppError('Authentication required', 401);
    }

    const user = await userRepository.findById(req.user.userId);

    if (!user || user.status !== 'ACTIVE') {
      throw new AppError('User account is not active', 403);
    }

    const hasPermission = user.roles.some((role) =>
      allowedRoles.includes(role),
    );

    if (!hasPermission) {
      throw new AppError(
        'You do not have permission to access this resource',
        403,
      );
    }

    next();
  };
};
