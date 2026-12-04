import { refreshTokenService } from './refreshToken.service.js';

interface LogoutInput {
  refreshToken: string;
}

export const logoutService = {
  logout: async ({ refreshToken }: LogoutInput): Promise<void> => {
    await refreshTokenService.revoke(refreshToken);
  },
};
