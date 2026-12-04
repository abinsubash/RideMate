import { AppError } from '../../../shared/errors/AppError.js';
import { userRepository } from '../../users/repositories/user.repository.js';
import { passwordService } from './password.service.js';
import { tokenService } from './token.service.js';
import { refreshTokenService } from './refreshToken.service.js';
interface LoginInput {
  identifier: string;
  password: string;
}

export const loginService = {
  login: async ({ identifier, password }: LoginInput) => {
    const normalizedIdentifier = identifier.trim();

    // Find user using email or phone number
    const user = normalizedIdentifier.includes('@')
      ? await userRepository.findByEmailForLogin(normalizedIdentifier)
      : await userRepository.findByPhoneForLogin(normalizedIdentifier);

    // Check whether user exists and has a password
    if (!user || !user.password_hash) {
      throw new AppError('Invalid email/phone or password', 401);
    }

    // Verify password
    const isPasswordValid = await passwordService.comparePassword(
      password,
      user.password_hash,
    );

    if (!isPasswordValid) {
      throw new AppError('Invalid email/phone or password', 401);
    }

    // Check email verification
    if (!user.email_verified) {
      throw new AppError('Please verify your email before logging in', 403);
    }

    // Check account status
    if (user.status !== 'ACTIVE') {
      throw new AppError('Your account is not active', 403);
    }

    // Generate JWT tokens
    const accessToken = tokenService.generateAccessToken(user.id);
    const refreshToken = tokenService.generateRefreshToken(user.id);

    await refreshTokenService.save(refreshToken, user.id);

    return {
      accessToken,
      refreshToken,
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
