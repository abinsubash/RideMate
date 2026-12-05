import { AppError } from '../../../../shared/errors/AppError.js';
import { passwordService } from '../../../auth/services/password.service.js';
import { refreshTokenService } from '../../../auth/services/refreshToken.service.js';
import { userRepository } from '../../repositories/user.repository.js';
interface ChangePasswordInput {
  current_password: string;
  new_password: string;
}

export const changePasswordService = {
  execute: async (userId: string, data: ChangePasswordInput) => {
    const user = await userRepository.findByIdWithPassword(userId);

    if (!user) {
      throw new AppError('User not found.', 404);
    }

    if (!user.password_hash) {
      throw new AppError(
        'Your account does not have a password. Please set one first.',
        400,
      );
    }

    const isCurrentPasswordValid = await passwordService.comparePassword(
      data.current_password,
      user.password_hash,
    );

    if (!isCurrentPasswordValid) {
      throw new AppError('Current password is incorrect.', 400);
    }

    const isSamePassword = await passwordService.comparePassword(
      data.new_password,
      user.password_hash,
    );

    if (isSamePassword) {
      throw new AppError(
        'New password must be different from your current password.',
        400,
      );
    }

    const newPasswordHash = await passwordService.hashPassword(
      data.new_password,
    );

    const updatedUser = await userRepository.updatePassword(
      userId,
      newPasswordHash,
    );

    if (!updatedUser) {
      throw new AppError('Unable to update password.', 500);
    }

    await refreshTokenService.revokeAll(userId);

    return {
      message: 'Password changed successfully.',
    };
  },
};
