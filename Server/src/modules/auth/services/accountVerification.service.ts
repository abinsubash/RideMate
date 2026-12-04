import { AppError } from '../../../shared/errors/AppError.js';
import { userRepository } from '../../users/repositories/user.repository.js';

import { emailVerificationService } from './emailVerification.service.js';
import { pendingRegistrationService } from './pendingRegistration.service.js';

interface VerifyRegistrationInput {
  email: string;
  otp: string;
}

export const accountVerificationService = {
  verifyAndCreateAccount: async ({
    email,
    otp,
  }: VerifyRegistrationInput): Promise<void> => {
    const normalizedEmail = email.toLowerCase().trim();

    // 1. Retrieve pending registration
    const pendingRegistration =
      await pendingRegistrationService.get(normalizedEmail);

    if (!pendingRegistration) {
      throw new AppError('Registration expired. Please register again.', 400);
    }

    // 2. Verify OTP
    const isOtpValid = await emailVerificationService.verify(
      normalizedEmail,
      otp,
    );

    if (!isOtpValid) {
      throw new AppError('Invalid or expired OTP', 400);
    }

    // 3. Create the user account
    await userRepository.createForRegistration({
      name: pendingRegistration.name,
      email: pendingRegistration.email,
      phone: pendingRegistration.phone,
      password_hash: pendingRegistration.password_hash,
      gender: pendingRegistration.gender,
      terms_accepted_at: new Date(pendingRegistration.terms_accepted_at),
    });

    // 4. Delete pending registration after successful creation
    await pendingRegistrationService.delete(normalizedEmail);
  },
};
