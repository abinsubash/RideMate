import { AppError } from '../../../shared/errors/AppError.js';

import { pendingRegistrationService } from './pendingRegistration.service.js';
import { emailVerificationService } from './emailVerification.service.js';

export const resendOtpService = {
  resend: async (email: string): Promise<void> => {
    const normalizedEmail = email.toLowerCase().trim();

    // 1. Check whether a pending registration exists
    const pendingRegistration =
      await pendingRegistrationService.get(normalizedEmail);

    if (!pendingRegistration) {
      throw new AppError(
        'Registration not found or expired. Please register again.',
        400,
      );
    }

    // 2. Generate and send a new OTP
    await emailVerificationService.send({
      email: normalizedEmail,
      name: pendingRegistration.name,
    });
  },
};
