import { userRepository } from '../../users/repositories/user.repository.js';
import { AppError } from '../../../shared/errors/AppError.js';

import { passwordService } from './password.service.js';
import { pendingRegistrationService } from './pendingRegistration.service.js';
import { emailVerificationService } from './emailVerification.service.js';

import type { RegisterInput } from '../types/auth.types.js';

export const registrationService = {
  register: async (data: RegisterInput): Promise<void> => {
    const email = data.email.toLowerCase().trim();
    const phone = data.phone.trim();

    // 1. Check existing email
    const existingEmail = await userRepository.findByEmail(email);

    if (existingEmail) {
      throw new AppError('Email already registered', 409);
    }

    // 2. Check existing phone
    const existingPhone = await userRepository.findByPhone(phone);

    if (existingPhone) {
      throw new AppError('Phone number already registered', 409);
    }

    // 3. Hash password
    const passwordHash = await passwordService.hashPassword(data.password);

    // 4. Prepare pending registration
    const pendingRegistration = {
      name: data.name.trim(),
      email,
      phone,
      password_hash: passwordHash,
      gender: data.gender,
      terms_accepted_at: new Date().toISOString(),
    };

    // 5. Store pending registration in Redis
    await pendingRegistrationService.save(pendingRegistration);

    // 6. Send email OTP
    try {
      await emailVerificationService.send({
        email,
        name: data.name,
      });
    } catch (error) {
      await pendingRegistrationService.delete(email);
      throw error;
    }
  },
};
