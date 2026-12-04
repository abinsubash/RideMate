import { emailOtpService } from './emailOtp.service.js';
import { sendEmail } from '../../../infrastructure/mail/mail.service.js';
import { emailOtpTemplate } from '../../../infrastructure/mail/templates/emailOtp.template.js';

interface SendVerificationEmailInput {
  email: string;
  name: string;
}

export const emailVerificationService = {
  send: async ({ email, name }: SendVerificationEmailInput): Promise<void> => {
    const otp = await emailOtpService.generate(email);

    const template = emailOtpTemplate({
      name,
      otp,
    });

    await sendEmail({
      to: email,
      subject: template.subject,
      html: template.html,
      text: template.text,
    });
  },

  verify: async (email: string, otp: string): Promise<boolean> => {
    return emailOtpService.verify(email, otp);
  },
};
