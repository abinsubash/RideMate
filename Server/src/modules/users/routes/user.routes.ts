import { Router } from 'express';
import { authenticate } from '../../auth/middlewares/auth.middleware.js';
import { validate } from '../../../shared/middleware/validate.middleware.js';
import { updateProfileController } from '../controllers/updateProfile.controller.js';
import { updateProfileSchema } from '../schemas/user.schema.js';
import { changePasswordController } from '../controllers/changePassword.controller.js';
import { changePasswordSchema } from '../schemas/user.schema.js';
import { setPasswordController } from '../controllers/setPassword.controller.js';
import { setPasswordSchema } from '../schemas/user.schema.js';
const router = Router();

router.patch(
  '/me',
  authenticate,
  validate(updateProfileSchema),
  updateProfileController.update,
);
router.patch(
  '/me/password',
  authenticate,
  validate(changePasswordSchema),
  changePasswordController.update,
);
router.patch(
  '/me/password/set',
  authenticate,
  validate(setPasswordSchema),
  setPasswordController.set,
);
export default router;
