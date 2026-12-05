import { AppError } from '../../../../shared/errors/AppError.js';
import { passwordService } from '../../../auth/services/password.service.js';
import { refreshTokenService } from '../../../auth/services/refreshToken.service.js';
import { userRepository } from '../../repositories/user.repository.js';

interface SetPasswordInput {
  new_password: string;
}

export const setPasswordService = {
  execute: async (userId: string, data: SetPasswordInput) => {
    const user = await userRepository.findByIdWithPassword(userId);

    if (!user) {
      throw new AppError('User not found.', 404);
    }

    if (user.password_hash) {
      throw new AppError(
        'Your account already has a password. Please use Change Password.',
        400,
      );
    }

    const passwordHash = await passwordService.hashPassword(
      data.new_password,
    );

    const updatedUser = await userRepository.setPasswordIfNotExists(
      userId,
      passwordHash,
    );

    if (!updatedUser) {
      throw new AppError(
        'A password has already been set for this account.',
        409,
      );
    }

    await refreshTokenService.revokeAll(userId);

    return {
      message: 'Password set successfully.',
    };
  },
};