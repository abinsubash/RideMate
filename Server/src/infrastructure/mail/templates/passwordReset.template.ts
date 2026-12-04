interface PasswordResetTemplateOptions {
  name: string;
  resetUrl: string;
}

export const passwordResetTemplate = ({
  name,
  resetUrl,
}: PasswordResetTemplateOptions) => {
  return {
    subject: 'Reset your RideMate password',

    html: `
      <!DOCTYPE html>
      <html>
        <body style="font-family: Arial, sans-serif; background-color: #F7FAFC; padding: 30px;">
          <div style="max-width: 500px; margin: auto; background: #ffffff; padding: 30px; border-radius: 12px;">
            <h2 style="color: #0F9D8A;">Password Reset Request</h2>

            <p>Hello ${name},</p>

            <p>
              We received a request to reset your RideMate account password.
              Click the button below to choose a new password.
            </p>

            <div style="text-align: center; margin: 30px 0;">
              <a
                href="${resetUrl}"
                style="background-color: #0F9D8A; color: #ffffff; padding: 14px 24px; text-decoration: none; border-radius: 8px; font-weight: bold;"
              >
                Reset Password
              </a>
            </div>

            <p>This link expires in 15 minutes and can only be used once.</p>

            <p>
              If you did not request a password reset, you can safely ignore this email.
            </p>

            <p style="color: #777777; font-size: 12px;">
              RideMate — Your daily commute companion.
            </p>
          </div>
        </body>
      </html>
    `,

    text: `Hello ${name},

We received a request to reset your RideMate account password.

Open this link to reset your password:
${resetUrl}

This link expires in 15 minutes and can only be used once.

If you did not request this, ignore this email.`,
  };
};
