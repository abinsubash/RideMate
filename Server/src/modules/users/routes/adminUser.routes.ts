import { Router } from 'express';

import { authenticate } from '../../auth/middlewares/auth.middleware.js';
import { authorize } from '../../auth/middlewares/authorize.middleware.js';
import { adminApiRateLimiter } from '../../../shared/middleware/rateLimit.middleware.js';
import { validate } from '../../../shared/middleware/validate.middleware.js';
import { adminUserController } from '../controllers/adminUser.controller.js';
import {
  adminUserIdRequestSchema,
  adminUserListRequestSchema,
  adminUserReactivateRequestSchema,
  adminUserSuspendRequestSchema,
  adminUserSuspensionHistoryRequestSchema,
} from '../schemas/adminUser.schema.js';

const router = Router();

router.use(authenticate, authorize('ADMIN'), adminApiRateLimiter);

router.get('/', validate(adminUserListRequestSchema), adminUserController.list);
router.get(
  '/:userId',
  validate(adminUserIdRequestSchema),
  adminUserController.getDetails,
);
router.get(
  '/:userId/suspensions',
  validate(adminUserSuspensionHistoryRequestSchema),
  adminUserController.history,
);
router.post(
  '/:userId/suspend',
  validate(adminUserSuspendRequestSchema),
  adminUserController.suspend,
);
router.patch(
  '/:userId/reactivate',
  validate(adminUserReactivateRequestSchema),
  adminUserController.reactivate,
);

export default router;
