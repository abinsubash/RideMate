import { Router } from 'express';

import { authenticate } from '../../auth/middlewares/auth.middleware.js';
import { authorize } from '../../auth/middlewares/authorize.middleware.js';
import { validate } from '../../../shared/middleware/validate.middleware.js';
import { adminApiRateLimiter } from '../../../shared/middleware/rateLimit.middleware.js';
import {
  adminVehicleIdRequestSchema,
  adminVehicleListRequestSchema,
  adminVehicleReviewRequestSchema,
} from '../schemas/adminVehicle.schema.js';
import { vehicleController } from '../controllers/vehicle.controller.js';

const router = Router();

router.use(authenticate, authorize('ADMIN'), adminApiRateLimiter);

router.get(
  '/',
  validate(adminVehicleListRequestSchema),
  vehicleController.listForAdmin,
);
router.get(
  '/:id',
  validate(adminVehicleIdRequestSchema),
  vehicleController.getForAdmin,
);
router.patch(
  '/:id/review',
  validate(adminVehicleReviewRequestSchema),
  vehicleController.review,
);

export default router;
