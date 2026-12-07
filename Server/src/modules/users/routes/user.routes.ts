import { Router } from 'express';
import { authenticate } from '../../auth/middlewares/auth.middleware.js';
import { validate } from '../../../shared/middleware/validate.middleware.js';
import { updateProfileController } from '../controllers/updateProfile.controller.js';
import { updateProfileSchema } from '../schemas/user.schema.js';
import { changePasswordController } from '../controllers/changePassword.controller.js';
import { changePasswordSchema } from '../schemas/user.schema.js';
import { setPasswordController } from '../controllers/setPassword.controller.js';
import { setPasswordSchema } from '../schemas/user.schema.js';
import { profileImageController } from '../controllers/profileImage.controller.js';
import { profileImageKeyRequestSchema } from '../schemas/profileImage.schema.js';
import { uploadProfileImage } from '../../../shared/middleware/profileImageUpload.middleware.js';
import { currentRoleController } from '../controllers/currentRole.controller.js';
import { currentRoleSchema } from '../schemas/user.schema.js';
const router = Router();

router.get(
  '/profile-images/:key',
  validate(profileImageKeyRequestSchema),
  profileImageController.getPublicImage,
);
router.post(
  '/me/profile-image',
  authenticate,
  uploadProfileImage,
  profileImageController.upload,
);
router.delete(
  '/me/profile-image',
  authenticate,
  profileImageController.remove,
);
router.patch(
  '/me',
  authenticate,
  validate(updateProfileSchema),
  updateProfileController.update,
);
router.patch(
  '/me/current-role',
  authenticate,
  validate(currentRoleSchema),
  currentRoleController.update,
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
