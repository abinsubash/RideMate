import { Router } from 'express';

import { authenticate } from '../../auth/middlewares/auth.middleware.js';
import { authorizeCurrentRole } from '../../auth/middlewares/currentRole.middleware.js';
import { validate } from '../../../shared/middleware/validate.middleware.js';
import { uploadLicenceDocument } from '../../../shared/middleware/documentUpload.middleware.js';
import {
  availabilityRequestSchema,
  driverApplicationRequestSchema,
  driverDraftRequestSchema,
} from '../schemas/driver.schema.js';
import { driverController } from '../controllers/driver.controller.js';

const router = Router();

router.post(
  '/application',
  authenticate,
  uploadLicenceDocument,
  validate(driverApplicationRequestSchema),
  driverController.submitApplication,
);

router.post(
  '/me/application/draft',
  authenticate,
  uploadLicenceDocument,
  validate(driverDraftRequestSchema),
  driverController.saveDraft,
);

router.get('/me', authenticate, driverController.getMyApplication);

router.post(
  '/me/application/resubmit',
  authenticate,
  uploadLicenceDocument,
  validate(driverApplicationRequestSchema),
  driverController.resubmitApplication,
);

router.patch(
  '/me/availability',
  authenticate,
  authorizeCurrentRole('DRIVER'),
  validate(availabilityRequestSchema),
  driverController.setAvailability,
);

export default router;
