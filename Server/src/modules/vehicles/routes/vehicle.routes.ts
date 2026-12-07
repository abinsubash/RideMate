import { Router } from 'express';

import { authenticate } from '../../auth/middlewares/auth.middleware.js';
import { uploadVehicleDocuments } from '../../../shared/middleware/documentUpload.middleware.js';
import { validate } from '../../../shared/middleware/validate.middleware.js';
import {
  vehicleDraftIdRequestSchema,
  vehicleDraftRequestSchema,
  vehicleIdRequestSchema,
  vehicleRequestSchema,
  vehicleSubmitRequestSchema,
  vehicleAvailabilityRequestSchema,
} from '../schemas/vehicle.schema.js';
import { vehicleController } from '../controllers/vehicle.controller.js';

const router = Router();

router.post(
  '/drafts',
  authenticate,
  uploadVehicleDocuments,
  validate(vehicleDraftRequestSchema),
  vehicleController.saveDraft,
);
router.patch(
  '/:id/draft',
  authenticate,
  uploadVehicleDocuments,
  validate(vehicleDraftIdRequestSchema),
  vehicleController.saveDraft,
);
router.post(
  '/:id/submit',
  authenticate,
  uploadVehicleDocuments,
  validate(vehicleSubmitRequestSchema),
  vehicleController.submitDraft,
);

router.post(
  '/',
  authenticate,
  uploadVehicleDocuments,
  validate(vehicleRequestSchema),
  vehicleController.create,
);
router.get('/me', authenticate, vehicleController.listMine);
router.get(
  '/:id',
  authenticate,
  validate(vehicleIdRequestSchema),
  vehicleController.getMine,
);
router.patch(
  '/:id/availability',
  authenticate,
  validate(vehicleAvailabilityRequestSchema),
  vehicleController.setAvailability,
);
router.patch(
  '/:id',
  authenticate,
  uploadVehicleDocuments,
  validate(vehicleSubmitRequestSchema),
  vehicleController.resubmit,
);

export default router;
