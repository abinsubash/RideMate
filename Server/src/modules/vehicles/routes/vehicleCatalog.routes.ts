import { Router } from 'express';

import { authenticate } from '../../auth/middlewares/auth.middleware.js';
import { authorize } from '../../auth/middlewares/authorize.middleware.js';
import { validate } from '../../../shared/middleware/validate.middleware.js';
import { adminApiRateLimiter } from '../../../shared/middleware/rateLimit.middleware.js';
import {
  catalogCreateRequestSchema,
  catalogDeactivateRequestSchema,
  catalogueListRequestSchema,
  catalogUpdateRequestSchema,
} from '../schemas/vehicle.schema.js';
import { vehicleCatalogController } from '../controllers/vehicleCatalog.controller.js';

const publicRouter = Router();
const adminRouter = Router();

publicRouter.get(
  '/',
  validate(catalogueListRequestSchema),
  vehicleCatalogController.listActive,
);

adminRouter.use(authenticate, authorize('ADMIN'), adminApiRateLimiter);
adminRouter.get('/', vehicleCatalogController.listAll);
adminRouter.post(
  '/',
  validate(catalogCreateRequestSchema),
  vehicleCatalogController.create,
);
adminRouter.patch(
  '/:id',
  validate(catalogUpdateRequestSchema),
  vehicleCatalogController.update,
);
adminRouter.patch(
  '/:id/deactivate',
  validate(catalogDeactivateRequestSchema),
  vehicleCatalogController.deactivate,
);

export { adminRouter as adminVehicleCatalogRoutes };
export default publicRouter;
