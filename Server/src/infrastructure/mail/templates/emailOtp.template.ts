interface EmailOtpTemplateOptions {
  name: string;
  otp: string;
}

export const emailOtpTemplate = ({ name, otp }: EmailOtpTemplateOptions) => {
  return {
    subject: 'Verify your RideMate email address',

    html: `
      <!DOCTYPE html>
      <html>
        <body style="font-family: Arial, sans-serif; background-color: #F7FAFC; padding: 30px;">
          <div style="max-width: 500px; margin: auto; background: #ffffff; padding: 30px; border-radius: 12px;">
            <h2 style="color: #0F9D8A;">Welcome to RideMate!</h2>

            <p>Hello ${name},</p>

            <p>
              Thank you for registering with RideMate.
              Please use the verification code below to verify your email address.
            </p>

            <div style="background: #F7FAFC; padding: 20px; text-align: center; border-radius: 8px;">
              <h1 style="color: #0B1F33; letter-spacing: 8px;">
                ${otp}
              </h1>
            </div>

            <p>This verification code expires in 5 minutes.</p>

            <p>
              If you did not request this code, you can safely ignore this email.
            </p>

            <p style="color: #777777; font-size: 12px;">
              RideMate — Your daily commute companion.
            </p>
          </div>
        </body>
      </html>
    `,

    text: `Hello ${name},

Your RideMate email verification code is: ${otp}

This code expires in 5 minutes.

If you did not request this code, ignore this email.`,
  };
};
