import { Router } from 'express';
import authRoutes from './modules/auth/routes/auth.routes.js';
import userRoutes from './modules/users/routes/user.routes.js';
import adminUserRoutes from './modules/users/routes/adminUser.routes.js';
import driverRoutes from './modules/drivers/routes/driver.routes.js';
import adminDriverRoutes from './modules/drivers/routes/adminDriver.routes.js';
import documentRoutes, {
  adminDocumentRoutes,
} from './modules/documents/routes/document.routes.js';
import vehicleRoutes from './modules/vehicles/routes/vehicle.routes.js';
import adminVehicleRoutes from './modules/vehicles/routes/adminVehicle.routes.js';
import vehicleCatalogRoutes, {
  adminVehicleCatalogRoutes,
} from './modules/vehicles/routes/vehicleCatalog.routes.js';
const router = Router();

const API_VERSION = '/api/v1';

router.get(API_VERSION, (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'Welcome to RideMate API',
    version: '1.0.0',
  });
});

router.use(`${API_VERSION}/auth`, authRoutes);
router.use(`${API_VERSION}/users`, userRoutes);
router.use(`${API_VERSION}/admin/users`, adminUserRoutes);
router.use(`${API_VERSION}/drivers`, driverRoutes);
router.use(`${API_VERSION}/admin/drivers`, adminDriverRoutes);
router.use(`${API_VERSION}/documents`, documentRoutes);
router.use(`${API_VERSION}/admin/documents`, adminDocumentRoutes);
router.use(`${API_VERSION}/vehicles`, vehicleRoutes);
router.use(`${API_VERSION}/admin/vehicles`, adminVehicleRoutes);
router.use(`${API_VERSION}/vehicle-catalog`, vehicleCatalogRoutes);
router.use(`${API_VERSION}/admin/vehicle-catalog`, adminVehicleCatalogRoutes);
export default router;
