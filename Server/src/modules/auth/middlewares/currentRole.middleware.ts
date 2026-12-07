import type { RequestHandler } from 'express';
import { AppError } from '../../../shared/errors/AppError.js';
import { userRepository } from '../../users/repositories/user.repository.js';
import { driverEligibilityService } from '../../drivers/services/driverEligibility.service.js';
import type { CurrentRole } from '../../users/types/user.types.js';

export const authorizeCurrentRole = (
  ...allowedRoles: CurrentRole[]
): RequestHandler => {
  return async (req, _res, next) => {
    if (!req.user) {
      throw new AppError('Authentication required', 401);
    }

    const user = await userRepository.findById(req.user.userId);

    if (!user || user.status !== 'ACTIVE') {
      throw new AppError('User account is not active', 403);
    }

    if (!allowedRoles.includes(user.current_role)) {
      throw new AppError(
        'You cannot access this feature in your current mode',
        403,
      );
    }

    if (
      user.current_role === 'DRIVER' &&
      !(await driverEligibilityService.isEligible(req.user.userId))
    ) {
      throw new AppError(
        'Driver mode requires an approved licence and at least one usable approved vehicle',
        403,
      );
    }

    next();
  };
};
