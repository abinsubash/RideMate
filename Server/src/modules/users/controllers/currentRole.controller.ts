import type { RequestHandler } from 'express';

import { AppError } from '../../../shared/errors/AppError.js';
import { driverEligibilityService } from '../../drivers/services/driverEligibility.service.js';
import { userRepository } from '../repositories/user.repository.js';
import { getMeService } from '../services/me/getMe.service.js';

export const currentRoleController = {
  update: (async (req, res) => {
    const currentRole = req.body.current_role as 'PASSENGER' | 'DRIVER';
    const userId = req.user!.userId;
    if (currentRole === 'DRIVER') {
      await driverEligibilityService.requireEligible(userId);
      const user = await userRepository.addRole(userId, 'DRIVER');
      if (!user) throw new AppError('User not found', 404);
    }

    const updated = await userRepository.updateCurrentRole(userId, currentRole);
    if (!updated) throw new AppError('User not found', 404);

    res.status(200).json({
      success: true,
      message: 'Current mode updated',
      data: { user: await getMeService.execute(userId) },
    });
  }) satisfies RequestHandler,
};
