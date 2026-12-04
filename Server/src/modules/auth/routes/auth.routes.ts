import { Router } from 'express';

import { authController } from '../controllers/auth.controller.js';
import { validate } from '../../../shared/middleware/validate.middleware.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { authorize } from '../middlewares/authorize.middleware.js';
import { authorizeCurrentRole } from '../middlewares/currentRole.middleware.js';
import {
  registerSchema,
  verifyEmailOtpSchema,
  resendEmailOtpSchema,
  loginSchema,
} from '../schemas/auth.schema.js';
import {
  forgotPasswordSchema,
  resetPasswordSchema,
} from '../schemas/passwordReset.schema.js';

const router = Router();
router.post('/register', validate(registerSchema), authController.register);

router.post(
  '/verify-email',
  validate(verifyEmailOtpSchema),
  authController.verifyEmail,
);

router.post(
  '/resend-otp',
  validate(resendEmailOtpSchema),
  authController.resendOtp,
);
router.post('/login', validate(loginSchema), authController.login);
router.post('/refresh', authController.refresh);
router.post('/logout', authController.logout);
router.get('/me', authenticate, (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Authentication successful',
    data: {
      user: req.user,
    },
  });
});
router.get(
  '/passenger-test',
  authenticate,
  authorize('PASSENGER'),
  (req, res) => {
    res.status(200).json({
      success: true,
      message: 'Passenger access granted',
      data: {
        user: req.user,
      },
    });
  },
);
router.get(
  '/passenger-mode-test',
  authenticate,
  authorizeCurrentRole('PASSENGER'),
  (req, res) => {
    res.status(200).json({
      success: true,
      message: 'Passenger mode access granted',
      data: {
        user: req.user,
      },
    });
  },
);
router.post(
  '/forgot-password',
  validate(forgotPasswordSchema),
  authController.forgotPassword,
);

router.post(
  '/reset-password',
  validate(resetPasswordSchema),
  authController.resetPassword,
);
export default router;
