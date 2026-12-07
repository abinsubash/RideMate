import { Router } from 'express';

import { authenticate } from '../../auth/middlewares/auth.middleware.js';
import { authorize } from '../../auth/middlewares/authorize.middleware.js';
import { validate } from '../../../shared/middleware/validate.middleware.js';
import { adminApiRateLimiter } from '../../../shared/middleware/rateLimit.middleware.js';
import {
  documentIdRequestSchema,
  documentReviewRequestSchema,
} from '../schemas/document.schema.js';
import { documentController } from '../controllers/document.controller.js';

const ownerRouter = Router();
const adminRouter = Router();

ownerRouter.use(authenticate);
ownerRouter.get(
  '/:id',
  validate(documentIdRequestSchema),
  documentController.getMine,
);
ownerRouter.get(
  '/:id/content',
  validate(documentIdRequestSchema),
  documentController.downloadMine,
);

adminRouter.use(authenticate, authorize('ADMIN'), adminApiRateLimiter);
adminRouter.get(
  '/:id',
  validate(documentIdRequestSchema),
  documentController.getForAdmin,
);
adminRouter.get(
  '/:id/content',
  validate(documentIdRequestSchema),
  documentController.downloadForAdmin,
);
adminRouter.patch(
  '/:id/review',
  validate(documentReviewRequestSchema),
  documentController.review,
);

export { adminRouter as adminDocumentRoutes };
export default ownerRouter;
