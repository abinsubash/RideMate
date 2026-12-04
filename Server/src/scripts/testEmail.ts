import { sendEmail } from '../infrastructure/mail/mail.service.js';
import { emailOtpTemplate } from '../infrastructure/mail/templates/emailOtp.template.js';

const testEmail = async (): Promise<void> => {
  const template = emailOtpTemplate({
    name: 'RideMate Developer',
    otp: '123456',
  });

  await sendEmail({
    to: 'abinsubashkk@gmail.com',
    subject: template.subject,
    html: template.html,
    text: template.text,
  });

  console.log('Test email sent successfully!');
};

testEmail().catch((error: unknown) => {
  console.error('Test email failed:', error);
  process.exitCode = 1;
});
