import { AppError } from '../../../shared/errors/AppError.js';
import { userRepository } from '../../users/repositories/user.repository.js';
import { tokenService } from './token.service.js';
import { refreshTokenService } from './refreshToken.service.js';

interface RefreshInput {
  refreshToken: string;
}

export const refreshService = {
  refresh: async ({ refreshToken }: RefreshInput) => {
    // 1. Verify refresh token
    let payload: { userId: string };

    try {
      payload = tokenService.verifyRefreshToken(refreshToken);
    } catch {
      throw new AppError('Invalid or expired refresh token', 401);
    }

    // 2. Check whether this session exists in Redis
    const isActive = await refreshTokenService.exists(refreshToken);

    if (!isActive) {
      throw new AppError('Refresh token has been revoked', 401);
    }

    // 3. Find the user
    const user = await userRepository.findById(payload.userId);

    if (!user || user.status !== 'ACTIVE') {
      await refreshTokenService.revoke(refreshToken);
      throw new AppError('User account is not active', 403);
    }

    // 4. Generate new tokens
    const accessToken = tokenService.generateAccessToken(user.id);
    const newRefreshToken = tokenService.generateRefreshToken(user.id);

    // 5. Rotate the refresh token
    await refreshTokenService.revoke(refreshToken);
    await refreshTokenService.save(newRefreshToken, user.id);

    return {
      accessToken,
      refreshToken: newRefreshToken,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        roles: user.roles,
        current_role: user.current_role,
        email_verified: user.email_verified,
      },
    };
  },
};
