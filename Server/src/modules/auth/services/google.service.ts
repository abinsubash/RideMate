import { OAuth2Client } from 'google-auth-library';

import { env } from '../../../config/env.js';
import { AppError } from '../../../shared/errors/AppError.js';

const googleClient = new OAuth2Client(env.GOOGLE_CLIENT_ID);
interface GoogleUserInfo {
  googleId: string;
  email: string;
  name: string;
  avatarUrl?: string;
}
export const googleService = {
  verifyIdToken: async (idToken: string): Promise<GoogleUserInfo> => {
    const ticket = await googleClient.verifyIdToken({
      idToken,
      audience: env.GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();

    if (!payload || !payload.sub || !payload.email || !payload.email_verified) {
      throw new AppError('Invalid Google account information', 401);
    }

    return {
      googleId: payload.sub,
      email: payload.email.toLowerCase(),
      name: payload.name || payload.email.split('@')[0] || 'RideMate User',
      avatarUrl: payload.picture,
    };
  },
};
