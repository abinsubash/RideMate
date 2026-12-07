import { AppError } from '../../../shared/errors/AppError.js';
import { documentRepository } from '../../documents/repositories/document.repository.js';
import { driverRepository } from '../repositories/driver.repository.js';
import { userRepository } from '../../users/repositories/user.repository.js';
import { vehicleRepository } from '../../vehicles/repositories/vehicle.repository.js';

const requiredDocumentTypes = ['RC', 'INSURANCE', 'PUC'] as const;

interface DriverEligibilityDependencies {
  findActiveUser: (userId: string) => Promise<{ status: string } | null>;
  findDriver: (userId: string) => Promise<{
    status: string;
    licence_expiry_date?: Date;
    licence_document_id?: { toString(): string };
  } | null>;
  findDocument: (documentId: string) => Promise<{
    user_id: { toString(): string };
    type: string;
    status: string;
    expires_at?: Date;
  } | null>;
  findApprovedVehicles: (userId: string) => Promise<
    Array<{
      _id: { toString(): string };
      ownership_type?: string;
      rental_end_date?: Date;
      is_active?: boolean;
    }>
  >;
  listVehicleDocuments: (
    vehicleId: string,
  ) => Promise<Array<{ type: string; status: string; expires_at?: Date }>>;
  addDriverRole: (userId: string) => Promise<boolean>;
}

export class DriverEligibilityService {
  constructor(
    private readonly dependencies: DriverEligibilityDependencies = {
      findActiveUser: async (userId) => userRepository.findById(userId),
      findDriver: (userId) => driverRepository.findByUserId(userId),
      findDocument: (documentId) => documentRepository.findById(documentId),
      findApprovedVehicles: (userId) =>
        vehicleRepository.findApprovedByUser(userId),
      listVehicleDocuments: (vehicleId) =>
        documentRepository.findCurrentByVehicle(vehicleId),
      addDriverRole: async (userId) =>
        Boolean(await userRepository.addRole(userId, 'DRIVER')),
    },
  ) {}

  async isEligible(userId: string): Promise<boolean> {
    const [user, driver] = await Promise.all([
      this.dependencies.findActiveUser(userId),
      this.dependencies.findDriver(userId),
    ]);
    if (
      !user ||
      user.status !== 'ACTIVE' ||
      !driver ||
      driver.status !== 'APPROVED' ||
      !driver.licence_expiry_date ||
      driver.licence_expiry_date <= new Date() ||
      !driver.licence_document_id
    ) {
      return false;
    }

    const licenceDocument = await this.dependencies.findDocument(
      driver.licence_document_id.toString(),
    );
    if (
      !licenceDocument ||
      licenceDocument.user_id.toString() !== userId ||
      licenceDocument.type !== 'LICENCE' ||
      licenceDocument.status !== 'APPROVED' ||
      !licenceDocument.expires_at ||
      licenceDocument.expires_at <= new Date() ||
      licenceDocument.expires_at.toISOString().slice(0, 10) !==
        driver.licence_expiry_date.toISOString().slice(0, 10)
    ) {
      return false;
    }

    const vehicles = await this.dependencies.findApprovedVehicles(userId);
    for (const vehicle of vehicles) {
      if (!vehicle.ownership_type) continue;
      const requiredTypes =
        vehicle.ownership_type === 'RENTAL'
          ? [...requiredDocumentTypes, 'RENTAL_AGREEMENT']
          : requiredDocumentTypes;
      const documents = await this.dependencies.listVehicleDocuments(
        vehicle._id.toString(),
      );
      const usable = requiredTypes.every((type) => {
        const document = documents.find((item) => item.type === type);
        const requiresExpiry = [
          'INSURANCE',
          'PUC',
          'RENTAL_AGREEMENT',
        ].includes(type);
        return (
          document?.status === 'APPROVED' &&
          (!requiresExpiry || Boolean(document.expires_at)) &&
          (!document.expires_at || document.expires_at > new Date())
        );
      });
      if (
        usable &&
        (vehicle.ownership_type !== 'RENTAL' ||
          (vehicle.rental_end_date && vehicle.rental_end_date > new Date()))
      ) {
        return true;
      }
    }
    return false;
  }

  async requireEligible(userId: string): Promise<void> {
    if (!(await this.isEligible(userId))) {
      throw new AppError(
        'An approved driver application and at least one approved, usable vehicle are required',
        403,
      );
    }
  }

  async addDriverRoleIfEligible(userId: string): Promise<boolean> {
    if (!(await this.isEligible(userId))) return false;
    if (!(await this.dependencies.addDriverRole(userId))) {
      throw new AppError('User not found', 404);
    }
    return true;
  }
}

export const driverEligibilityService = new DriverEligibilityService();
