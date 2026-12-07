import { documentService } from '../../documents/services/document.composition.js';
import { driverRepository } from '../../drivers/repositories/driver.repository.js';
import { driverEligibilityService } from '../../drivers/services/driverEligibility.service.js';
import { vehicleCatalogRepository } from '../repositories/vehicleCatalog.repository.js';
import { vehicleRepository } from '../repositories/vehicle.repository.js';
import { userRepository } from '../../users/repositories/user.repository.js';
import { VehicleService } from './vehicle.service.js';

export const vehicleService = new VehicleService({
  vehicles: vehicleRepository,
  catalog: vehicleCatalogRepository,
  drivers: driverRepository,
  users: userRepository,
  documents: documentService,
  eligibility: driverEligibilityService,
});
