import { env } from '../../../config/env.js';

import { passwordResetTokenService } from './passwordResetToken.service.js';

import { sendEmail } from '../../../infrastructure/mail/mail.service.js';
import { passwordResetTemplate } from '../../../infrastructure/mail/templates/passwordReset.template.js';
import { userRepository } from '../../users/repositories/user.repository.js';

const SUCCESS_MESSAGE =
  'If an account exists with this email, a password reset link has been sent.';

export const forgotPasswordService = {
  sendResetLink: async (email: string): Promise<string> => {
    const user = await userRepository.findByEmail(email);

    // Return the same response whether the account exists or not.
    if (!user || user.status !== 'ACTIVE' || !user.email_verified) {
      return SUCCESS_MESSAGE;
    }

    const token = await passwordResetTokenService.create(user.id);

    const resetUrl = new URL('/reset-password', env.CLIENT_URL);
    resetUrl.searchParams.set('token', token);

    const template = passwordResetTemplate({
      name: user.name,
      resetUrl: resetUrl.toString(),
    });

    await sendEmail({
      to: user.email,
      subject: template.subject,
      html: template.html,
      text: template.text,
    });

    return SUCCESS_MESSAGE;
  },
};
