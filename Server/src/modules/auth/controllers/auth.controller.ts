import type { RequestHandler } from 'express';
import { loginService } from '../services/login.service.js';
import { registrationService } from '../services/registration.service.js';
import { accountVerificationService } from '../services/accountVerification.service.js';
import { resendOtpService } from '../services/resendOtp.service.js';
import { env } from '../../../config/env.js';
import { AppError } from '../../../shared/errors/AppError.js';
import { refreshService } from '../services/refresh.service.js';
import { logoutService } from '../services/logout.service.js';
import { forgotPasswordService } from '../services/forgotPassword.service.js';
import { resetPasswordService } from '../services/resetPassword.service.js';
import { googleAuthService } from '../services/googleAuth.service.js';
import { getMeService } from '../../users/services/me/getMe.service.js';
export const authController = {
  register: (async (req, res) => {
    console.log('api reached in bakend ');
    await registrationService.register(req.body);

    res.status(200).json({
      success: true,
      message: 'OTP sent successfully. Please verify your email.',
    });
  }) satisfies RequestHandler,

  verifyEmail: (async (req, res) => {
    await accountVerificationService.verifyAndCreateAccount(req.body);

    res.status(201).json({
      success: true,
      message: 'Email verified and account created successfully.',
    });
  }) satisfies RequestHandler,

  resendOtp: (async (req, res) => {
    await resendOtpService.resend(req.body.email);

    res.status(200).json({
      success: true,
      message: 'A new OTP has been sent to your email.',
    });
  }) satisfies RequestHandler,
  login: (async (req, res) => {
    const result = await loginService.login(req.body);

    res.cookie('refreshToken', result.refreshToken, {
      httpOnly: true,
      secure: env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000,
      path: '/api/v1/auth',
    });

    res.status(200).json({
      success: true,
      message: 'Login successful',
      data: {
        accessToken: result.accessToken,
        user: result.user,
      },
    });
  }) satisfies RequestHandler,
  refresh: (async (req, res) => {
    const refreshToken = req.cookies?.refreshToken;

    if (!refreshToken) {
      throw new AppError('Refresh token is required', 401);
    }

    const result = await refreshService.refresh({ refreshToken });

    res.cookie('refreshToken', result.refreshToken, {
      httpOnly: true,
      secure: env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000,
      path: '/api/v1/auth',
    });

    res.status(200).json({
      success: true,
      message: 'Token refreshed successfully',
      data: {
        accessToken: result.accessToken,
        user: result.user,
      },
    });
  }) satisfies RequestHandler,
  logout: (async (req, res) => {
    const refreshToken = req.cookies?.refreshToken;

    if (refreshToken) {
      await logoutService.logout({ refreshToken });
    }

    res.clearCookie('refreshToken', {
      httpOnly: true,
      secure: env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/api/v1/auth',
    });

    res.status(200).json({
      success: true,
      message: 'Logout successful',
    });
  }) satisfies RequestHandler,
  forgotPassword: (async (req, res) => {
    const message = await forgotPasswordService.sendResetLink(req.body.email);

    res.status(200).json({
      success: true,
      message,
    });
  }) satisfies RequestHandler,

  resetPassword: (async (req, res) => {
    const { token, password } = req.body;

    await resetPasswordService.reset(token, password);

    res.status(200).json({
      success: true,
      message:
        'Password reset successfully. Please log in with your new password.',
    });
  }) satisfies RequestHandler,
  googleLogin: (async (req, res) => {
    const result = await googleAuthService.login(req.body);

    res.cookie('refreshToken', result.refreshToken, {
      httpOnly: true,
      secure: env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000,
      path: '/api/v1/auth',
    });

    res.status(200).json({
      success: true,
      message: 'Google authentication successful',
      data: {
        accessToken: result.accessToken,
        user: result.user,
      },
    });
  }) satisfies RequestHandler,
  me: (async (req, res) => {
    const user = await getMeService.execute(req.user!.userId);

    res.status(200).json({
      success: true,
      message: 'Profile fetched successfully',
      data: {
        user,
      },
    });
  }) satisfies RequestHandler,
};
