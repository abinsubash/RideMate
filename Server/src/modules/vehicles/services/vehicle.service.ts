import { AppError } from '../../../shared/errors/AppError.js';
import type { DocumentService } from '../../documents/services/document.service.js';
import type {
  DocumentFile,
  DocumentType,
} from '../../documents/types/document.types.js';
import type {
  IDriver,
  LicenceCategory,
} from '../../drivers/types/driver.types.js';
import type { IVehicleCatalog } from '../types/vehicleCatalog.types.js';
import type { VehicleType } from '../types/vehicleCatalog.types.js';
import type {
  IVehicle,
  VehicleDraftInput,
  VehicleInput,
} from '../types/vehicle.types.js';
import { VEHICLE_TYPES } from '../types/vehicleCatalog.types.js';
import { driverRepository } from '../../drivers/repositories/driver.repository.js';
import { vehicleCatalogRepository } from '../repositories/vehicleCatalog.repository.js';
import { vehicleRepository } from '../repositories/vehicle.repository.js';
import { userRepository } from '../../users/repositories/user.repository.js';
import { getProfileImageUrl } from '../../users/utils/profileImageUrl.js';
import type { DriverEligibilityService } from '../../drivers/services/driverEligibility.service.js';
import type { AdminVehicleListQuery } from '../schemas/adminVehicle.schema.js';

type VehicleRecord =
  | NonNullable<Awaited<ReturnType<typeof vehicleRepository.findById>>>
  | Awaited<ReturnType<typeof vehicleRepository.findForAdmin>>[number];

interface VehicleDocuments {
  rc_document?: DocumentFile;
  insurance_document?: DocumentFile;
  puc_document?: DocumentFile;
  rental_agreement_document?: DocumentFile;
}

interface VehicleServiceDependencies {
  vehicles: typeof vehicleRepository;
  catalog: typeof vehicleCatalogRepository;
  drivers: typeof driverRepository;
  users: typeof userRepository;
  documents: DocumentService;
  eligibility: DriverEligibilityService;
}

const requiredDocumentTypes: DocumentType[] = ['RC', 'INSURANCE', 'PUC'];

export function normalizeRegistrationNumber(value: string): string {
  return value.toUpperCase().replace(/[\s-]/g, '');
}

function toVehicleView(vehicle: VehicleRecord) {
  return {
    id: vehicle._id.toString(),
    catalog_id: vehicle.catalog_id?.toString() ?? null,
    type: vehicle.type ?? null,
    make: vehicle.make ?? null,
    model: vehicle.model ?? null,
    colour: vehicle.colour ?? null,
    registration_number: vehicle.registration_number ?? null,
    seats: vehicle.seats ?? null,
    ownership_type: vehicle.ownership_type ?? null,
    rental_start_date: vehicle.rental_start_date ?? null,
    rental_end_date: vehicle.rental_end_date ?? null,
    insurance_expiry_date: vehicle.insurance_expiry_date ?? null,
    puc_expiry_date: vehicle.puc_expiry_date ?? null,
    is_active: vehicle.is_active,
    submission_ready: vehicle.submission_ready,
    status: vehicle.status,
    rejection_reason: vehicle.rejection_reason ?? null,
    reviewed_by: vehicle.reviewed_by?.toString() ?? null,
    reviewed_at: vehicle.reviewed_at ?? null,
    submitted_at: vehicle.submitted_at,
  };
}

function requireDriverApproved(
  driver: IDriver | null,
  vehicleType?: VehicleType,
): asserts driver is IDriver {
  if (!driver || driver.status !== 'APPROVED') {
    throw new AppError(
      'An approved driver licence application is required to register vehicles',
      403,
    );
  }
  if (!driver.licence_expiry_date || driver.licence_expiry_date <= new Date()) {
    throw new AppError('A valid, unexpired driving licence is required', 403);
  }
  if (vehicleType) {
    const requiredCategories: Record<VehicleType, readonly LicenceCategory[]> =
      {
        BIKE: ['MCWG', 'MCWOG'],
        AUTO: ['TRANS'],
        CAR: ['LMV'],
      };
    if (
      !driver.licence_categories.some((category) =>
        requiredCategories[vehicleType].includes(category),
      )
    ) {
      throw new AppError(
        'Your driving licence does not permit this vehicle category',
        403,
      );
    }
  }
}

function validateOwnershipDocuments(
  input: VehicleInput,
  files: VehicleDocuments,
): DocumentType[] {
  if (input.ownership_type === 'OWN' && files.rental_agreement_document) {
    throw new AppError(
      'Rental agreement documents are only allowed for rental vehicles',
      400,
    );
  }
  return input.ownership_type === 'RENTAL'
    ? [...requiredDocumentTypes, 'RENTAL_AGREEMENT']
    : requiredDocumentTypes;
}

function getFileForType(
  type: DocumentType,
  files: VehicleDocuments,
): DocumentFile | undefined {
  switch (type) {
    case 'RC':
      return files.rc_document;
    case 'INSURANCE':
      return files.insurance_document;
    case 'PUC':
      return files.puc_document;
    case 'RENTAL_AGREEMENT':
      return files.rental_agreement_document;
    case 'LICENCE':
      return undefined;
  }
}

function getExpiryForType(
  type: DocumentType,
  input: VehicleInput,
): Date | undefined {
  if (type === 'INSURANCE') return new Date(input.insurance_expiry_date);
  if (type === 'PUC') return new Date(input.puc_expiry_date);
  return undefined;
}

function vehicleFields(
  userId: string,
  input: VehicleInput,
  catalog: IVehicleCatalog & { _id: { toString(): string } },
) {
  const registrationNumber = normalizeRegistrationNumber(
    input.registration_number,
  );
  return {
    user_id: userId,
    catalog_id: catalog._id.toString(),
    type: catalog.type,
    make: catalog.make,
    model: catalog.model,
    colour: input.colour.trim(),
    registration_number: registrationNumber,
    seats: input.seats,
    ownership_type: input.ownership_type,
    ...(input.ownership_type === 'RENTAL'
      ? {
          rental_start_date: new Date(input.rental_start_date!),
          rental_end_date: new Date(input.rental_end_date!),
        }
      : {}),
    insurance_expiry_date: new Date(input.insurance_expiry_date),
    puc_expiry_date: new Date(input.puc_expiry_date),
  };
}

export class VehicleService {
  constructor(private readonly dependencies: VehicleServiceDependencies) {}

  async listMine(userId: string) {
    const vehicles = await this.dependencies.vehicles.findByUser(userId);
    return Promise.all(
      vehicles.map(async (vehicle) => ({
        ...toVehicleView(vehicle),
        documents: await this.dependencies.documents.listForVehicle(
          vehicle._id.toString(),
        ),
      })),
    );
  }

  async getMine(vehicleId: string, userId: string) {
    const vehicle = await this.dependencies.vehicles.findByIdForUser(
      vehicleId,
      userId,
    );
    if (!vehicle) throw new AppError('Vehicle not found', 404);
    return {
      ...toVehicleView(vehicle),
      documents: await this.dependencies.documents.listForVehicle(
        vehicle._id.toString(),
      ),
    };
  }

  async setAvailability(vehicleId: string, userId: string, isActive: boolean) {
    const existing = await this.dependencies.vehicles.findByIdForUser(
      vehicleId,
      userId,
    );
    if (!existing) throw new AppError('Vehicle not found', 404);
    if (existing.status !== 'APPROVED') {
      throw new AppError(
        'Only an approved vehicle can change availability',
        409,
      );
    }
    if (isActive) {
      await this.dependencies.eligibility.requireEligible(userId);
      await this.ensureDocumentsApproved(existing);
    }
    const updated = await this.dependencies.vehicles.updateAvailability(
      vehicleId,
      userId,
      isActive,
    );
    if (!updated) {
      throw new AppError('Vehicle status changed; reload and try again', 409);
    }
    return { id: updated._id.toString(), is_active: updated.is_active };
  }

  async create(userId: string, input: VehicleInput, files: VehicleDocuments) {
    const catalog = await this.requireActiveCatalog(input);
    requireDriverApproved(
      await this.dependencies.drivers.findByUserId(userId),
      catalog.type,
    );
    const requiredTypes = validateOwnershipDocuments(input, files);
    for (const type of requiredTypes) {
      if (!getFileForType(type, files)) {
        throw new AppError(`The ${type} document is required`, 400);
      }
    }

    await this.ensureRegistrationAvailable(input);

    const vehicle = await this.dependencies.vehicles.create(
      vehicleFields(userId, input, catalog),
    );
    const createdDocumentIds: string[] = [];
    const createdDocuments: ReturnType<DocumentService['toPublic']>[] = [];

    try {
      for (const type of requiredTypes) {
        const file = getFileForType(type, files);
        if (!file) continue;
        const document = await this.dependencies.documents.save({
          userId,
          vehicleId: vehicle._id.toString(),
          type,
          file,
          ...(getExpiryForType(type, input)
            ? { expiresAt: getExpiryForType(type, input) }
            : type === 'RENTAL_AGREEMENT'
              ? { expiresAt: new Date(input.rental_end_date!) }
              : {}),
        });
        createdDocumentIds.push(document._id.toString());
        createdDocuments.push(this.dependencies.documents.toPublic(document));
      }
      const submitted = await this.dependencies.vehicles.markSubmissionReady(
        vehicle._id.toString(),
      );
      if (!submitted) {
        throw new AppError('Vehicle submission could not be completed', 409);
      }
      return {
        ...toVehicleView(submitted),
        documents: createdDocuments,
      };
    } catch (error) {
      await this.rollbackCreatedVehicle(
        vehicle._id.toString(),
        createdDocumentIds,
      );
      throw error;
    }
  }

  async saveDraft(
    userId: string,
    draftId: string | undefined,
    input: VehicleDraftInput,
    files: VehicleDocuments,
  ) {
    requireDriverApproved(await this.dependencies.drivers.findByUserId(userId));
    if (input.ownership_type === 'OWN' && files.rental_agreement_document) {
      throw new AppError(
        'Rental agreement documents are only allowed for rental vehicles',
        400,
      );
    }

    const catalog = input.catalog_id
      ? await this.dependencies.catalog.findActiveById(input.catalog_id)
      : null;
    if (input.catalog_id && !catalog) {
      throw new AppError('Selected vehicle catalogue entry is not active', 400);
    }

    let vehicle = draftId
      ? await this.dependencies.vehicles.findByIdForUser(draftId, userId)
      : null;
    if (draftId && (!vehicle || vehicle.status !== 'DRAFT')) {
      throw new AppError('Vehicle draft not found', 404);
    }
    if (!vehicle)
      vehicle = await this.dependencies.vehicles.createDraft(userId);

    const draftFields: VehicleDraftInput & {
      type?: IVehicle['type'] | null;
      make?: string | null;
      model?: string | null;
    } = { ...input };
    if (catalog) {
      draftFields.type = catalog.type;
      draftFields.make = catalog.make;
      draftFields.model = catalog.model;
    } else if (input.catalog_id === null) {
      draftFields.type = null;
      draftFields.make = null;
      draftFields.model = null;
    }

    const updated = Object.keys(draftFields).length
      ? await this.dependencies.vehicles.saveDraft(
          vehicle._id.toString(),
          userId,
          draftFields,
        )
      : vehicle;
    if (!updated) {
      throw new AppError('Vehicle draft changed; reload and try again', 409);
    }

    const currentDocuments = await this.dependencies.documents.listForVehicle(
      vehicle._id.toString(),
    );
    const expiry = {
      RC: undefined,
      INSURANCE: input.insurance_expiry_date,
      PUC: input.puc_expiry_date,
      RENTAL_AGREEMENT: input.rental_end_date,
    } as const;
    for (const type of [
      'RC',
      'INSURANCE',
      'PUC',
      'RENTAL_AGREEMENT',
    ] as const) {
      const file = getFileForType(type, files);
      if (!file) continue;
      await this.dependencies.documents.save({
        userId,
        vehicleId: vehicle._id.toString(),
        type,
        file,
        ...(expiry[type]
          ? { expiresAt: new Date(expiry[type] as string) }
          : {}),
      });
      const oldDocument = currentDocuments.find(
        (item) => item.type === type && item.status !== 'REPLACED',
      );
      if (oldDocument) {
        try {
          await this.dependencies.documents.markReplaced(oldDocument.id);
        } catch {
          console.error('Unable to mark the superseded draft document');
        }
      }
    }
    const editableExpiries = {
      INSURANCE: input.insurance_expiry_date,
      PUC: input.puc_expiry_date,
      RENTAL_AGREEMENT: input.rental_end_date,
    } as const;
    for (const type of ['INSURANCE', 'PUC', 'RENTAL_AGREEMENT'] as const) {
      if (getFileForType(type, files) || editableExpiries[type] === undefined) {
        continue;
      }
      const current = currentDocuments.find((item) => item.type === type);
      if (current) {
        await this.dependencies.documents.updateDraftExpiry(
          current.id,
          userId,
          vehicle._id.toString(),
          editableExpiries[type] ? new Date(editableExpiries[type]!) : null,
        );
      }
    }

    return {
      ...toVehicleView(updated),
      documents: await this.dependencies.documents.listForVehicle(
        vehicle._id.toString(),
      ),
    };
  }

  async submitDraft(
    vehicleId: string,
    userId: string,
    input: VehicleInput,
    files: VehicleDocuments,
  ) {
    const existing = await this.dependencies.vehicles.findByIdForUser(
      vehicleId,
      userId,
    );
    if (!existing || existing.status !== 'DRAFT') {
      throw new AppError('Vehicle draft not found', 404);
    }
    const catalog = await this.requireActiveCatalog(input);
    requireDriverApproved(
      await this.dependencies.drivers.findByUserId(userId),
      catalog.type,
    );
    const requiredTypes = validateOwnershipDocuments(input, files);
    const currentDocuments =
      await this.dependencies.documents.listForVehicle(vehicleId);
    const currentByType = new Map<
      DocumentType,
      (typeof currentDocuments)[number]
    >();
    for (const document of currentDocuments) {
      if (!currentByType.has(document.type)) {
        currentByType.set(document.type, document);
      }
    }
    for (const type of requiredTypes) {
      const file = getFileForType(type, files);
      const document = currentByType.get(type);
      if (!file && (!document || document.status === 'REJECTED')) {
        throw new AppError(`The ${type} document is required`, 400);
      }
      if (!file && document && type === 'INSURANCE') {
        if (
          document.expires_at?.toISOString().slice(0, 10) !==
          input.insurance_expiry_date
        ) {
          throw new AppError(
            'Replace the insurance document to change its expiry date',
            409,
          );
        }
      }
      if (!file && document && type === 'PUC') {
        if (
          document.expires_at?.toISOString().slice(0, 10) !==
          input.puc_expiry_date
        ) {
          throw new AppError(
            'Replace the PUC document to change its expiry date',
            409,
          );
        }
      }
      if (
        !file &&
        document &&
        type === 'RENTAL_AGREEMENT' &&
        existing.rental_end_date?.toISOString().slice(0, 10) !==
          input.rental_end_date
      ) {
        throw new AppError(
          'Replace the rental agreement to change rental dates',
          409,
        );
      }
    }

    await this.ensureRegistrationAvailable(input, vehicleId);
    const replacementTypes = new Set<DocumentType>();
    for (const type of requiredTypes) {
      const file = getFileForType(type, files);
      if (!file) continue;
      await this.dependencies.documents.save({
        userId,
        vehicleId,
        type,
        file,
        ...(getExpiryForType(type, input)
          ? { expiresAt: getExpiryForType(type, input) }
          : type === 'RENTAL_AGREEMENT'
            ? { expiresAt: new Date(input.rental_end_date!) }
            : {}),
      });
      const oldDocument = currentByType.get(type);
      if (oldDocument) {
        try {
          await this.dependencies.documents.markReplaced(oldDocument.id);
        } catch {
          console.error('Unable to mark the superseded draft document');
        }
      }
      replacementTypes.add(type);
    }

    const submitted = await this.dependencies.vehicles.submitDraft(
      vehicleId,
      userId,
      vehicleFields(userId, input, catalog),
    );
    if (!submitted) {
      throw new AppError('Vehicle draft changed; reload and try again', 409);
    }
    if (input.ownership_type === 'OWN') {
      const oldAgreement = currentByType.get('RENTAL_AGREEMENT');
      if (oldAgreement && !replacementTypes.has('RENTAL_AGREEMENT')) {
        await this.dependencies.documents.markReplaced(oldAgreement.id);
      }
    }
    return {
      ...toVehicleView(submitted),
      documents: await this.dependencies.documents.listForVehicle(vehicleId),
    };
  }

  async resubmitRejected(
    vehicleId: string,
    userId: string,
    input: VehicleInput,
    files: VehicleDocuments,
  ) {
    const existing = await this.dependencies.vehicles.findByIdForUser(
      vehicleId,
      userId,
    );
    if (!existing) throw new AppError('Vehicle not found', 404);
    if (existing.status !== 'REJECTED') {
      throw new AppError(
        'Only a rejected vehicle can be corrected and resubmitted',
        409,
      );
    }
    const catalog = await this.requireActiveCatalog(input);
    requireDriverApproved(
      await this.dependencies.drivers.findByUserId(userId),
      catalog.type,
    );
    const requiredTypes = validateOwnershipDocuments(input, files);
    const currentDocuments =
      await this.dependencies.documents.listForVehicle(vehicleId);
    const currentByType = new Map<
      DocumentType,
      (typeof currentDocuments)[number]
    >();
    for (const document of currentDocuments) {
      if (!currentByType.has(document.type)) {
        currentByType.set(document.type, document);
      }
    }

    await this.ensureRegistrationAvailable(input, vehicleId);

    for (const type of requiredTypes) {
      const file = getFileForType(type, files);
      const current = currentByType.get(type);
      if (!file && (!current || current.status === 'REJECTED')) {
        throw new AppError(
          `A new ${type} document is required to resubmit`,
          400,
        );
      }
      if (!file && current && type === 'INSURANCE') {
        const requestedExpiry = new Date(input.insurance_expiry_date);
        if (current.expires_at?.getTime() !== requestedExpiry.getTime()) {
          throw new AppError(
            'Replace the insurance document to change its expiry date',
            409,
          );
        }
      }
      if (input.ownership_type === 'RENTAL') {
        const currentAgreement = currentByType.get('RENTAL_AGREEMENT');
        if (
          !files.rental_agreement_document &&
          currentAgreement &&
          (existing.rental_start_date?.toISOString().slice(0, 10) !==
            input.rental_start_date ||
            existing.rental_end_date?.toISOString().slice(0, 10) !==
              input.rental_end_date)
        ) {
          throw new AppError(
            'Replace the rental agreement to change rental dates',
            409,
          );
        }
      }
      if (!file && current && type === 'PUC') {
        const requestedExpiry = new Date(input.puc_expiry_date);
        if (current.expires_at?.getTime() !== requestedExpiry.getTime()) {
          throw new AppError(
            'Replace the PUC document to change its expiry date',
            409,
          );
        }
      }
    }

    const newDocumentIds: string[] = [];
    const newDocuments: ReturnType<DocumentService['toPublic']>[] = [];
    let resubmitted = false;
    try {
      for (const type of requiredTypes) {
        const file = getFileForType(type, files);
        if (!file) continue;
        const document = await this.dependencies.documents.save({
          userId,
          vehicleId,
          type,
          file,
          ...(getExpiryForType(type, input)
            ? { expiresAt: getExpiryForType(type, input) }
            : type === 'RENTAL_AGREEMENT'
              ? { expiresAt: new Date(input.rental_end_date!) }
              : {}),
        });
        newDocumentIds.push(document._id.toString());
        newDocuments.push(this.dependencies.documents.toPublic(document));
      }

      const updated = await this.dependencies.vehicles.resubmitRejected(
        vehicleId,
        userId,
        vehicleFields(userId, input, catalog),
      );
      if (!updated) {
        throw new AppError('Vehicle status changed; reload and try again', 409);
      }
      resubmitted = true;

      const replacedTypes = new Set<DocumentType>();
      for (const type of requiredTypes) {
        if (!getFileForType(type, files)) continue;
        replacedTypes.add(type);
        const oldDocument = currentByType.get(type);
        if (oldDocument) {
          try {
            await this.dependencies.documents.markReplaced(oldDocument.id);
          } catch {
            console.error('Unable to mark the superseded vehicle document');
          }
        }
      }
      if (input.ownership_type === 'OWN') {
        replacedTypes.add('RENTAL_AGREEMENT');
        const oldRentalAgreement = currentByType.get('RENTAL_AGREEMENT');
        if (oldRentalAgreement) {
          try {
            await this.dependencies.documents.markReplaced(
              oldRentalAgreement.id,
            );
          } catch {
            console.error('Unable to retire the rental agreement document');
          }
        }
      }

      return {
        ...toVehicleView(updated),
        documents: [
          ...currentDocuments.filter(
            (document) => !replacedTypes.has(document.type),
          ),
          ...newDocuments,
        ],
      };
    } catch (error) {
      if (!resubmitted) {
        try {
          const current = await this.dependencies.vehicles.findByIdForUser(
            vehicleId,
            userId,
          );
          if (current?.status !== 'PENDING') {
            await this.rollbackCreatedDocuments(newDocumentIds);
          }
        } catch {
          console.error(
            'Unable to verify vehicle status before cleaning up resubmission documents',
          );
        }
      }
      throw error;
    }
  }

  async listForAdmin(query: AdminVehicleListQuery) {
    const [vehicles, total] = await Promise.all([
      this.dependencies.vehicles.findForAdmin(query),
      this.dependencies.vehicles.countForAdmin(query),
    ]);
    const userIds = [
      ...new Set(vehicles.map((vehicle) => vehicle.user_id.toString())),
    ];
    const [users, drivers, statusCounts] = await Promise.all([
      this.dependencies.users.findByIds(userIds),
      this.dependencies.drivers.findByUserIds(userIds),
      this.dependencies.vehicles.countAdminStatuses(query),
    ]);
    const usersById = new Map(users.map((user) => [user._id.toString(), user]));
    const driversByUserId = new Map(
      drivers.map((driver) => [driver.user_id.toString(), driver]),
    );
    return {
      items: vehicles.map((vehicle) => {
        const userId = vehicle.user_id.toString();
        const user = usersById.get(userId);
        const driver = driversByUserId.get(userId);
        return {
          ...toVehicleView(vehicle),
          driver: {
            user_id: userId,
            driver_application_id: driver?._id.toString() ?? null,
            name: user?.name ?? null,
            email: user?.email ?? null,
            phone: user?.phone ?? null,
            avatar_url: user ? getProfileImageUrl(user) : '',
            licence_status: driver?.status ?? null,
          },
        };
      }),
      pagination: {
        page: query.page,
        limit: query.limit,
        total,
        totalPages: Math.ceil(total / query.limit),
      },
      statusCounts,
    };
  }

  async getForAdmin(vehicleId: string) {
    const vehicle = await this.dependencies.vehicles.findById(vehicleId);
    if (!vehicle) throw new AppError('Vehicle not found', 404);
    if (!vehicle.submission_ready) {
      throw new AppError('Vehicle submission is still being processed', 404);
    }
    return {
      ...toVehicleView(vehicle),
      documents: await this.dependencies.documents.listForVehicle(vehicleId),
      driver: await this.getDriverSummary(vehicle.user_id.toString()),
    };
  }

  async review(
    vehicleId: string,
    adminId: string,
    status: 'APPROVED' | 'REJECTED',
    rejectionReason?: string,
  ) {
    const vehicle = await this.dependencies.vehicles.findById(vehicleId);
    if (!vehicle) throw new AppError('Vehicle not found', 404);
    if (!vehicle.submission_ready) {
      throw new AppError('Vehicle submission is still being processed', 404);
    }
    if (vehicle.user_id.toString() === adminId) {
      throw new AppError('You cannot review your own vehicle', 403);
    }
    if (vehicle.status !== 'PENDING') {
      throw new AppError('Vehicle has already been reviewed', 409);
    }

    if (status === 'APPROVED') {
      const driver = await this.dependencies.drivers.findByUserId(
        vehicle.user_id.toString(),
      );
      requireDriverApproved(driver, vehicle.type);
      await this.ensureDocumentsApproved(vehicle);
    }

    const updated = await this.dependencies.vehicles.updateReviewIfPending(
      vehicleId,
      status,
      adminId,
      rejectionReason,
    );
    if (!updated)
      throw new AppError('Vehicle was reviewed by another admin', 409);
    if (status === 'APPROVED') {
      await this.dependencies.eligibility.addDriverRoleIfEligible(
        vehicle.user_id.toString(),
      );
    }
    return toVehicleView(updated);
  }

  private async ensureRegistrationAvailable(
    input: VehicleInput,
    excludeId?: string,
  ) {
    const registrationNumber = normalizeRegistrationNumber(
      input.registration_number,
    );
    if (input.ownership_type === 'OWN') {
      const duplicate = await this.dependencies.vehicles.findOwnedRegistration(
        registrationNumber,
        excludeId,
      );
      if (duplicate) {
        throw new AppError('This owned vehicle is already registered', 409);
      }
      return;
    }
    const ownsRegistration =
      await this.dependencies.vehicles.findOwnedRegistration(
        registrationNumber,
        excludeId,
      );
    if (ownsRegistration) {
      throw new AppError(
        'This registration belongs to an already registered owned vehicle',
        409,
      );
    }
    const overlap = await this.dependencies.vehicles.findRentalOverlap(
      registrationNumber,
      new Date(input.rental_start_date!),
      new Date(input.rental_end_date!),
      excludeId,
    );
    if (overlap) {
      throw new AppError(
        'This vehicle already has a rental application for overlapping dates',
        409,
      );
    }
  }

  private async getDriverSummary(userId: string) {
    const [user, driver] = await Promise.all([
      this.dependencies.users.findById(userId),
      this.dependencies.drivers.findByUserId(userId),
    ]);
    return {
      user_id: userId,
      driver_application_id: driver?._id.toString() ?? null,
      name: user?.name ?? null,
      email: user?.email ?? null,
      phone: user?.phone ?? null,
      avatar_url: user ? getProfileImageUrl(user) : '',
      licence_status: driver?.status ?? null,
    };
  }

  private async requireActiveCatalog(input: VehicleInput) {
    const catalog = await this.dependencies.catalog.findActiveById(
      input.catalog_id,
    );
    if (!catalog) {
      throw new AppError('Selected vehicle catalogue entry is not active', 400);
    }
    if (!VEHICLE_TYPES.includes(catalog.type)) {
      throw new AppError('Selected vehicle type is invalid', 400);
    }
    if (input.seats > catalog.max_seats) {
      throw new AppError(
        `Seat count cannot exceed ${catalog.max_seats} for this model`,
        400,
      );
    }
    return catalog;
  }

  private async ensureDocumentsApproved(
    vehicle: IVehicle & { _id: { toString(): string } },
  ) {
    if (
      vehicle.ownership_type === 'RENTAL' &&
      (!vehicle.rental_end_date || vehicle.rental_end_date <= new Date())
    ) {
      throw new AppError('The rental period has ended', 409);
    }
    const requiredTypes: DocumentType[] =
      vehicle.ownership_type === 'RENTAL'
        ? [...requiredDocumentTypes, 'RENTAL_AGREEMENT']
        : requiredDocumentTypes;
    const documents = await this.dependencies.documents.listForVehicle(
      vehicle._id.toString(),
    );
    for (const type of requiredTypes) {
      const document = documents.find((item) => item.type === type);
      if (!document || document.status !== 'APPROVED') {
        throw new AppError(
          `The ${type} document must be approved before vehicle approval`,
          409,
        );
      }
      if (
        (type === 'INSURANCE' ||
          type === 'PUC' ||
          type === 'RENTAL_AGREEMENT') &&
        !document.expires_at
      ) {
        throw new AppError(
          `The ${type} document must have an expiry date`,
          409,
        );
      }
      if (document.expires_at && document.expires_at <= new Date()) {
        throw new AppError(`The ${type} document is expired`, 409);
      }
    }
  }

  private async rollbackCreatedVehicle(
    vehicleId: string,
    documentIds: string[],
  ) {
    try {
      const removed =
        await this.dependencies.vehicles.deletePendingById(vehicleId);
      if (!removed) return;
    } catch {
      console.error('Unable to remove a vehicle after document upload failed');
      return;
    }
    await this.rollbackCreatedDocuments(documentIds);
  }

  private async rollbackCreatedDocuments(documentIds: string[]) {
    for (const documentId of documentIds) {
      try {
        await this.dependencies.documents.deleteUnlinked(documentId);
      } catch {
        console.error('Unable to remove an unlinked vehicle document');
      }
    }
  }
}
