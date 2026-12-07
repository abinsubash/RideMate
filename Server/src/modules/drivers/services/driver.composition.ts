import { driverDataCipher } from '../../../infrastructure/security/driverDataCipher.js';
import { documentService } from '../../documents/services/document.composition.js';
import { driverRepository } from '../repositories/driver.repository.js';
import { userRepository } from '../../users/repositories/user.repository.js';
import { vehicleRepository } from '../../vehicles/repositories/vehicle.repository.js';
import { driverEligibilityService } from './driverEligibility.service.js';
import { DriverService } from './driver.service.js';

export const driverService = new DriverService({
  repository: driverRepository,
  users: userRepository,
  vehicles: vehicleRepository,
  documents: documentService,
  cipher: driverDataCipher,
  eligibility: driverEligibilityService,
});
