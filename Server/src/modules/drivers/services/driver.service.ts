import { driverRepository } from '../repositories/driver.repository.js';

import { AppError } from '../../../shared/errors/AppError.js';
import type { DocumentService } from '../../documents/services/document.service.js';
import type { DocumentFile } from '../../documents/types/document.types.js';
import type { DriverApplicationInput } from '../types/driver.types.js';
import type { DriverDraftInput } from '../schemas/driver.schema.js';
import type { createAesGcmCipher } from '../../../infrastructure/security/aesGcmCipher.js';
import type { DriverEligibilityService } from './driverEligibility.service.js';
import { userRepository } from '../../users/repositories/user.repository.js';
import { getProfileImageUrl } from '../../users/utils/profileImageUrl.js';
import { vehicleRepository } from '../../vehicles/repositories/vehicle.repository.js';
import type { AdminDriverListQuery } from '../schemas/adminDriver.schema.js';

type Cipher = ReturnType<typeof createAesGcmCipher>;
type DriverRecord = Awaited<ReturnType<typeof driverRepository.findById>>;

interface DriverServiceDependencies {
  repository: typeof driverRepository;
  users: typeof userRepository;
  vehicles: typeof vehicleRepository;
  documents: DocumentService;
  cipher: Cipher;
  eligibility: DriverEligibilityService;
}

function maskUpiId(upiId: string): string {
  const [account, provider] = upiId.split('@');
  if (!account || !provider) return '***';
  return `${account[0]}***@${provider}`;
}

function userView(driver: NonNullable<DriverRecord>) {
  return {
    id: driver._id.toString(),
    status: driver.status,
    licence_number_masked: driver.licence_number_last4
      ? `****${driver.licence_number_last4}`
      : null,
    licence_expiry_date: driver.licence_expiry_date,
    licence_categories: driver.licence_categories,
    upi_id_masked: driver.upi_id_masked ?? null,
    licence_document_id: driver.licence_document_id?.toString() ?? null,
    rejection_reason: driver.rejection_reason,
    reviewed_at: driver.reviewed_at,
    submitted_at: driver.submitted_at,
    is_active: driver.is_active,
  };
}

function encryptedInput(
  userId: string,
  data: DriverApplicationInput,
  documentId: string,
) {
  return {
    user_id: userId,
    licence_number_last4: data.licence_number.slice(-4),
    licence_number_encrypted: '',
    licence_expiry_date: data.licence_expiry_date,
    licence_categories: data.licence_categories,
    upi_id_encrypted: '',
    upi_id_masked: maskUpiId(data.upi_id),
    licence_document_id: documentId,
  };
}

export class DriverService {
  constructor(private readonly dependencies: DriverServiceDependencies) {}

  async submitApplication(
    userId: string,
    data: DriverApplicationInput,
    file: DocumentFile | undefined,
  ) {
    const existing = await this.dependencies.repository.findByUserId(userId);
    if (existing) {
      if (existing.status === 'PENDING') {
        throw new AppError('A driver application is already pending', 409);
      }
      if (existing.status === 'APPROVED') {
        throw new AppError('Your driver application is already approved', 409);
      }
      if (existing.status === 'REJECTED') {
        throw new AppError(
          'Use the resubmit endpoint to correct a rejected application',
          409,
        );
      }
    }
    if (
      !file &&
      !(existing?.status === 'DRAFT' && existing.licence_document_id)
    ) {
      throw new AppError('Driving licence document is required', 400);
    }
    if (!file && existing?.licence_document_id) {
      await this.requireMatchingLicenceDocument(
        existing.licence_document_id.toString(),
        userId,
        data.licence_expiry_date,
      );
    }

    const document = file
      ? await this.dependencies.documents.save({
          userId,
          vehicleId: null,
          type: 'LICENCE',
          file,
          expiresAt: new Date(data.licence_expiry_date),
        })
      : null;
    const documentId =
      document?._id.toString() ?? existing?.licence_document_id?.toString();
    if (!documentId)
      throw new AppError('Driving licence document is required', 400);

    try {
      const applicationInput = encryptedInput(userId, data, documentId);
      const input = {
        ...applicationInput,
        licence_number_encrypted: this.dependencies.cipher.encrypt(
          data.licence_number,
        ),
        upi_id_encrypted: this.dependencies.cipher.encrypt(data.upi_id),
      };
      const saved =
        existing?.status === 'DRAFT'
          ? await this.dependencies.repository.submitDraft(userId, input)
          : await this.dependencies.repository.create(input);
      if (!saved) {
        throw new AppError(
          'Application status changed; reload and try again',
          409,
        );
      }
      if (
        document &&
        existing?.licence_document_id &&
        existing.licence_document_id.toString() !== documentId
      ) {
        if (existing.licence_document_id) {
          if (existing.licence_document_id) {
            if (existing.licence_document_id) {
              try {
                await this.dependencies.documents.markReplaced(
                  existing.licence_document_id.toString(),
                );
              } catch {
                console.error('Unable to mark the superseded licence document');
              }
            }
          }
        }
      }
      return userView(saved);
    } catch (error) {
      if (document) {
        await this.cleanupDocumentIfUnlinked(userId, document._id.toString());
      }
      throw error;
    }
  }

  async saveDraft(
    userId: string,
    data: DriverDraftInput,
    file: DocumentFile | undefined,
  ) {
    const existing = await this.dependencies.repository.findByUserId(userId);
    if (existing && !['DRAFT', 'REJECTED'].includes(existing.status)) {
      throw new AppError(
        'A submitted driver application cannot be edited',
        409,
      );
    }

    let documentId: string | undefined;
    if (file) {
      const document = await this.dependencies.documents.save({
        userId,
        vehicleId: null,
        type: 'LICENCE',
        file,
        ...(data.licence_expiry_date
          ? { expiresAt: new Date(data.licence_expiry_date) }
          : {}),
      });
      documentId = document._id.toString();
    }

    const input = {
      ...(data.licence_number === null
        ? { licence_number_encrypted: null, licence_number_last4: null }
        : data.licence_number
          ? {
              licence_number_encrypted: this.dependencies.cipher.encrypt(
                data.licence_number,
              ),
              licence_number_last4:
                data.licence_number.length >= 4
                  ? data.licence_number.slice(-4)
                  : null,
            }
          : {}),
      ...(data.licence_expiry_date !== undefined
        ? { licence_expiry_date: data.licence_expiry_date }
        : {}),
      ...(data.licence_categories !== undefined
        ? { licence_categories: data.licence_categories }
        : {}),
      ...(data.upi_id === null
        ? { upi_id_encrypted: null, upi_id_masked: null }
        : data.upi_id
          ? {
              upi_id_encrypted: this.dependencies.cipher.encrypt(data.upi_id),
              upi_id_masked: maskUpiId(data.upi_id),
            }
          : {}),
      ...(file ? { licence_document_id: documentId } : {}),
    };

    try {
      const draft = await this.dependencies.repository.saveDraft(userId, input);
      if (!draft) {
        throw new AppError(
          'Application status changed; reload and try again',
          409,
        );
      }
      if (
        !file &&
        existing?.status === 'DRAFT' &&
        existing.licence_document_id &&
        data.licence_expiry_date !== undefined
      ) {
        await this.dependencies.documents.updateDraftExpiry(
          existing.licence_document_id.toString(),
          userId,
          null,
          data.licence_expiry_date ? new Date(data.licence_expiry_date) : null,
        );
      }
      if (
        file &&
        existing?.licence_document_id &&
        existing.licence_document_id.toString() !== documentId
      ) {
        try {
          await this.dependencies.documents.markReplaced(
            existing.licence_document_id.toString(),
          );
        } catch {
          console.error('Unable to mark the superseded licence document');
        }
      }
      return userView(draft);
    } catch (error) {
      if (documentId) {
        await this.cleanupDocumentIfUnlinked(userId, documentId);
      }
      throw error;
    }
  }

  async resubmitRejectedApplication(
    userId: string,
    data: DriverApplicationInput,
    file: DocumentFile | undefined,
  ) {
    const existing = await this.dependencies.repository.findByUserId(userId);
    if (!existing) throw new AppError('Driver application not found', 404);
    if (existing.status !== 'REJECTED') {
      throw new AppError(
        'Only a rejected application can be corrected and resubmitted',
        409,
      );
    }
    if (!file && !existing.licence_document_id) {
      throw new AppError(
        'A corrected driving licence document is required',
        400,
      );
    }
    if (!file && existing.licence_document_id) {
      await this.requireMatchingLicenceDocument(
        existing.licence_document_id.toString(),
        userId,
        data.licence_expiry_date,
      );
    }

    const document = file
      ? await this.dependencies.documents.save({
          userId,
          vehicleId: null,
          type: 'LICENCE',
          file,
          expiresAt: new Date(data.licence_expiry_date),
        })
      : null;
    const documentId =
      document?._id.toString() ?? existing.licence_document_id?.toString();
    if (!documentId) {
      throw new AppError(
        'A corrected driving licence document is required',
        400,
      );
    }
    const input = encryptedInput(userId, data, documentId);

    try {
      const updated = await this.dependencies.repository.resubmitRejected(
        userId,
        {
          ...input,
          licence_number_encrypted: this.dependencies.cipher.encrypt(
            data.licence_number,
          ),
          upi_id_encrypted: this.dependencies.cipher.encrypt(data.upi_id),
        },
      );
      if (!updated) {
        throw new AppError(
          'Application status changed; reload and try again',
          409,
        );
      }

      if (
        document &&
        existing.licence_document_id &&
        existing.licence_document_id.toString() !== documentId
      ) {
        try {
          await this.dependencies.documents.markReplaced(
            existing.licence_document_id.toString(),
          );
        } catch {
          console.error('Unable to mark the superseded licence document');
        }
      }
      return userView(updated);
    } catch (error) {
      if (document) {
        await this.cleanupDocumentIfUnlinked(userId, document._id.toString());
      }
      throw error;
    }
  }

  private async cleanupDocumentIfUnlinked(
    userId: string,
    documentId: string,
  ): Promise<void> {
    try {
      const current = await this.dependencies.repository.findByUserId(userId);
      if (current?.licence_document_id?.toString() === documentId) return;
      await this.dependencies.documents.deleteUnlinked(documentId);
    } catch {
      console.error('Unable to safely clean up an unlinked licence document');
    }
  }

  private async requireMatchingLicenceDocument(
    documentId: string,
    userId: string,
    expiryDate: string,
  ) {
    const document = await this.dependencies.documents.findForUser(
      documentId,
      userId,
    );
    if (
      document.status === 'REJECTED' ||
      document.status === 'REPLACED' ||
      document.expires_at?.toISOString().slice(0, 10) !== expiryDate
    ) {
      throw new AppError(
        'Upload a current licence document matching the expiry date',
        409,
      );
    }
  }

  async getMyApplication(userId: string) {
    const driver = await this.dependencies.repository.findByUserId(
      userId,
      true,
    );
    if (!driver) return null;
    const document = driver.licence_document_id
      ? await this.dependencies.documents.findForUser(
          driver.licence_document_id.toString(),
          userId,
        )
      : null;
    return {
      ...userView(driver),
      licence_document: document,
      ...(driver.status === 'DRAFT' || driver.status === 'REJECTED'
        ? {
            draft_fields: {
              licence_number: driver.licence_number_encrypted
                ? this.dependencies.cipher.decrypt(
                    driver.licence_number_encrypted,
                  )
                : '',
              upi_id: driver.upi_id_encrypted
                ? this.dependencies.cipher.decrypt(driver.upi_id_encrypted)
                : '',
            },
          }
        : {}),
    };
  }

  async setAvailability(userId: string, isActive: boolean) {
    if (isActive) await this.dependencies.eligibility.requireEligible(userId);
    const driver = await this.dependencies.repository.updateAvailability(
      userId,
      isActive,
    );
    if (!driver) {
      throw new AppError(
        'Only an approved driver can change availability',
        409,
      );
    }
    return { status: driver.status, is_active: driver.is_active };
  }

  async listApplications(query: AdminDriverListQuery) {
    const [drivers, total] = await Promise.all([
      this.dependencies.repository.findForAdmin(query),
      this.dependencies.repository.countForAdmin(query),
    ]);
    const userIds = drivers.map((driver) => driver.user_id.toString());
    const [users, vehicleCounts, statusCounts] = await Promise.all([
      this.dependencies.users.findByIds(userIds),
      this.dependencies.vehicles.countSubmittedByUsers(userIds),
      this.dependencies.repository.countAdminStatuses(
        query.fromDate,
        query.toDate,
      ),
    ]);
    const usersById = new Map(users.map((user) => [user._id.toString(), user]));
    return {
      items: drivers.map((driver) => ({
        id: driver._id.toString(),
        user_id: driver.user_id.toString(),
        status: driver.status,
        licence_number_masked: driver.licence_number_last4
          ? `****${driver.licence_number_last4}`
          : 'Unavailable',
        licence_expiry_date: driver.licence_expiry_date,
        submitted_at: driver.submitted_at,
        vehicles_count: vehicleCounts.get(driver.user_id.toString()) ?? 0,
        profile: (() => {
          const user = usersById.get(driver.user_id.toString());
          return user
            ? {
                name: user.name,
                email: user.email,
                phone: user.phone ?? null,
                avatar_url: getProfileImageUrl(user),
              }
            : null;
        })(),
      })),
      pagination: {
        page: query.page,
        limit: query.limit,
        total,
        totalPages: Math.ceil(total / query.limit),
      },
      statusCounts,
    };
  }

  async getApplicationForAdmin(driverId: string) {
    const driver = await this.dependencies.repository.findById(driverId);
    if (!driver) throw new AppError('Driver application not found', 404);
    if (driver.status === 'DRAFT') {
      throw new AppError('Driver application not found', 404);
    }
    const userId = driver.user_id.toString();
    const [user, vehicles] = await Promise.all([
      this.dependencies.users.findById(userId),
      this.dependencies.vehicles.findSubmittedByUser(userId),
    ]);
    if (!user) throw new AppError('Driver profile not found', 404);
    const [document, reviewers] = await Promise.all([
      driver.licence_document_id
        ? this.dependencies.documents.findForAdmin(
            driver.licence_document_id.toString(),
            { userId, vehicleId: null, type: 'LICENCE' },
          )
        : Promise.resolve(null),
      this.dependencies.users.findByIds(
        [
          driver.reviewed_by?.toString(),
          ...vehicles.map((vehicle) => vehicle.reviewed_by?.toString()),
        ].filter((id): id is string => Boolean(id)),
      ),
    ]);
    const reviewersById = new Map(
      reviewers.map((reviewer) => [
        reviewer._id.toString(),
        { id: reviewer._id.toString(), name: reviewer.name },
      ]),
    );
    const vehicleDetails = await Promise.all(
      vehicles.map(async (vehicle) => ({
        id: vehicle._id.toString(),
        user_id: vehicle.user_id.toString(),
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
        status: vehicle.status,
        rejection_reason: vehicle.rejection_reason ?? null,
        reviewed_at: vehicle.reviewed_at ?? null,
        reviewed_by: vehicle.reviewed_by
          ? (reviewersById.get(vehicle.reviewed_by.toString()) ?? {
              id: vehicle.reviewed_by.toString(),
              name: null,
            })
          : null,
        submitted_at: vehicle.submitted_at,
        documents: await this.dependencies.documents.listForVehicle(
          vehicle._id.toString(),
        ),
      })),
    );
    return {
      id: driver._id.toString(),
      user_id: userId,
      profile: {
        id: userId,
        name: user.name,
        email: user.email,
        phone: user.phone ?? null,
        gender: user.gender ?? null,
        date_of_birth: user.date_of_birth ?? null,
        location: user.location ?? null,
        bio: user.bio ?? null,
        avatar_url: getProfileImageUrl(user),
        account_status: user.status,
        created_at: user.created_at,
      },
      status: driver.status,
      licence: {
        number_masked: driver.licence_number_last4
          ? `****${driver.licence_number_last4}`
          : null,
        expiry_date: driver.licence_expiry_date ?? null,
        categories: driver.licence_categories,
        upi_id_masked: driver.upi_id_masked ?? null,
        document,
      },
      rejection_reason: driver.rejection_reason ?? null,
      reviewed_by: driver.reviewed_by
        ? (reviewersById.get(driver.reviewed_by.toString()) ?? {
            id: driver.reviewed_by.toString(),
            name: null,
          })
        : null,
      reviewed_at: driver.reviewed_at ?? null,
      submitted_at: driver.submitted_at,
      is_active: driver.is_active,
      vehicles: vehicleDetails,
    };
  }

  async reviewApplication(
    driverId: string,
    adminId: string,
    status: 'APPROVED' | 'REJECTED',
    rejectionReason?: string,
  ) {
    const driver = await this.dependencies.repository.findById(driverId);
    if (!driver) throw new AppError('Driver application not found', 404);
    if (driver.user_id.toString() === adminId) {
      throw new AppError('You cannot review your own driver application', 403);
    }
    if (driver.status !== 'PENDING') {
      throw new AppError('Driver application has already been reviewed', 409);
    }

    if (status === 'APPROVED') {
      if (
        !driver.licence_expiry_date ||
        driver.licence_expiry_date <= new Date()
      ) {
        throw new AppError('The driving licence is expired', 409);
      }
      if (!driver.licence_document_id) {
        throw new AppError('A licence document is required', 409);
      }
      const licenceDocument = await this.dependencies.documents.findForAdmin(
        driver.licence_document_id.toString(),
        {
          userId: driver.user_id.toString(),
          vehicleId: null,
          type: 'LICENCE',
        },
      );
      if (
        !licenceDocument ||
        licenceDocument.status !== 'APPROVED' ||
        !licenceDocument.expires_at ||
        licenceDocument.expires_at.toISOString().slice(0, 10) !==
          driver.licence_expiry_date.toISOString().slice(0, 10)
      ) {
        throw new AppError(
          'Approve the driving licence document before approving the application',
          409,
        );
      }
    }

    const updated = await this.dependencies.repository.updateReviewIfPending(
      driverId,
      {
        status,
        reviewed_by: adminId,
        ...(status === 'REJECTED' ? { rejection_reason: rejectionReason } : {}),
      },
    );
    if (updated) return userView(updated);
    throw new AppError('Driver application was reviewed by another admin', 409);
  }
}
