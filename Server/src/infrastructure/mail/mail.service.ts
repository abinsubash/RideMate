import nodemailer from 'nodemailer';
import { env } from '../../config/env.js';

interface SendEmailInput {
  to: string;
  subject: string;
  html: string;
  text: string;
}

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: env.EMAIL_USER,
    pass: env.EMAIL_APP_PASSWORD,
  },
});

export const sendEmail = async ({
  to,
  subject,
  html,
  text,
}: SendEmailInput): Promise<void> => {
  try {
    await transporter.sendMail({
      from: `"RideMate" <${env.EMAIL_USER}>`,
      to,
      subject,
      html,
      text,
    });

    console.log(`Email sent successfully to ${to}`);
  } catch (error) {
    console.error('Email delivery failed:', error);

    throw new Error('Failed to send email', {
      cause: error,
    });
  }
};
