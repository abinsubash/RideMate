import { AppError } from '../../../shared/errors/AppError.js';

import { passwordResetTokenService } from './passwordResetToken.service.js';
import { passwordService } from './password.service.js';
import { userRepository } from '../../users/repositories/user.repository.js';

export const resetPasswordService = {
  reset: async (token: string, newPassword: string): Promise<void> => {
    const userId = await passwordResetTokenService.verify(token);

    if (!userId) {
      throw new AppError('Invalid or expired password reset link', 400);
    }

    const user = await userRepository.findById(userId);

    if (!user || user.status !== 'ACTIVE') {
      throw new AppError('Invalid or expired password reset link', 400);
    }

    const passwordHash = await passwordService.hashPassword(newPassword);

    await userRepository.updatePassword(userId, passwordHash);

    await passwordResetTokenService.revoke(token);
  },
};
