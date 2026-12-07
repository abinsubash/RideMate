import { Router } from 'express';

import { authenticate } from '../../auth/middlewares/auth.middleware.js';
import { authorize } from '../../auth/middlewares/authorize.middleware.js';
import { validate } from '../../../shared/middleware/validate.middleware.js';
import { adminApiRateLimiter } from '../../../shared/middleware/rateLimit.middleware.js';
import {
  adminDriverIdRequestSchema,
  adminDriverListRequestSchema,
  adminDriverReviewRequestSchema,
} from '../schemas/adminDriver.schema.js';
import { adminDriverController } from '../controllers/adminDriver.controller.js';

const router = Router();

router.use(authenticate, authorize('ADMIN'), adminApiRateLimiter);

router.get(
  '/applications',
  validate(adminDriverListRequestSchema),
  adminDriverController.listApplications,
);
router.get(
  '/applications/:id',
  validate(adminDriverIdRequestSchema),
  adminDriverController.getApplication,
);
router.patch(
  '/applications/:id/review',
  validate(adminDriverReviewRequestSchema),
  adminDriverController.reviewApplication,
);

export default router;
