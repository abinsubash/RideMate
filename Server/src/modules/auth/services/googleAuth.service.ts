import { AppError } from '../../../shared/errors/AppError.js';
import { userRepository } from '../../users/repositories/user.repository.js';
import { googleService } from './google.service.js';
import { tokenService } from './token.service.js';
import { refreshTokenService } from './refreshToken.service.js';
import { getProfileImageUrl } from '../../users/utils/profileImageUrl.js';
import { userSuspensionService } from '../../users/services/suspension/userSuspension.service.js';

interface GoogleLoginInput {
  idToken: string;
}

export const googleAuthService = {
  login: async ({ idToken }: GoogleLoginInput) => {
    // 1. Verify Google ID token
    const googleUser = await googleService.verifyIdToken(idToken);

    // 2. Find an existing account using Google ID
    let user = await userRepository.findByGoogleId(googleUser.googleId);

    // 3. If no Google account exists, check by email
    if (!user) {
      user = await userRepository.findByEmail(googleUser.email);

      if (user) {
        // Link Google to the existing RideMate account
        user = await userRepository.linkGoogleAccount(
          user.id,
          googleUser.googleId,
        );
      } else {
        // Create a new RideMate account
        user = await userRepository.createForGoogle({
          name: googleUser.name,
          email: googleUser.email,
          google_id: googleUser.googleId,
          avatar_url: googleUser.avatarUrl,
          terms_accepted_at: new Date(),
        });
      }
    }

    if (!user) {
      throw new AppError('Unable to authenticate with Google', 401);
    }

    await userSuspensionService.requireActiveUser(user.id);

    // 5. Generate RideMate JWT tokens
    const accessToken = tokenService.generateAccessToken(user.id);
    const refreshToken = tokenService.generateRefreshToken(user.id);

    // 6. Save refresh token in Redis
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
        avatar_url: getProfileImageUrl(user),
      },
    };
  },
};
