import { Types } from 'mongoose';
import type { PipelineStage } from 'mongoose';
import type { QueryFilter } from 'mongoose';

import { Vehicle } from '../models/vehicle.model.js';
import type {
  IVehicle,
  VehicleDraftInput,
  VehicleOwnershipType,
  VehicleReviewStatus,
} from '../types/vehicle.types.js';
import type { VehicleType } from '../types/vehicleCatalog.types.js';

interface CreateVehicleInput extends Omit<
  IVehicle,
  | 'user_id'
  | 'catalog_id'
  | 'submitted_at'
  | 'created_at'
  | 'updated_at'
  | 'status'
  | 'rejection_reason'
  | 'reviewed_by'
  | 'reviewed_at'
  | 'submission_ready'
  | 'is_active'
> {
  user_id: string;
  catalog_id: string;
}

type PersistedDraftInput = VehicleDraftInput & {
  type?: IVehicle['type'] | null;
  make?: string | null;
  model?: string | null;
};

type AdminVehicleStatus = Exclude<VehicleReviewStatus, 'DRAFT'>;
interface AdminVehicleQuery {
  page: number;
  limit: number;
  status?: AdminVehicleStatus;
  vehicleType?: VehicleType;
  ownershipType?: VehicleOwnershipType;
  search?: string;
  fromDate?: string;
  toDate?: string;
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function adminFilter(
  query: Omit<AdminVehicleQuery, 'page' | 'limit'>,
): QueryFilter<IVehicle> {
  const filter: QueryFilter<IVehicle> = {
    submission_ready: true,
    status: query.status ?? { $in: ['PENDING', 'APPROVED', 'REJECTED'] },
    ...(query.vehicleType ? { type: query.vehicleType } : {}),
    ...(query.ownershipType ? { ownership_type: query.ownershipType } : {}),
    ...(query.fromDate || query.toDate
      ? {
          submitted_at: {
            ...(query.fromDate
              ? { $gte: new Date(`${query.fromDate}T00:00:00.000Z`) }
              : {}),
            ...(query.toDate
              ? {
                  $lt: new Date(
                    new Date(`${query.toDate}T00:00:00.000Z`).getTime() +
                      24 * 60 * 60 * 1000,
                  ),
                }
              : {}),
          },
        }
      : {}),
  };
  return filter;
}

function adminSearchStages(search: string): PipelineStage[] {
  const regex = new RegExp(escapeRegex(search), 'i');
  const registrationSearch = search.toUpperCase().replace(/[\s-]/g, '');
  return [
    {
      $lookup: {
        from: 'users',
        localField: 'user_id',
        foreignField: '_id',
        as: 'admin_search_user',
      },
    },
    { $unwind: '$admin_search_user' },
    {
      $match: {
        'admin_search_user.status': { $ne: 'DELETED' },
        'admin_search_user.deleted_at': { $exists: false },
        $or: [
          { 'admin_search_user.name': regex },
          { 'admin_search_user.email': regex },
          { 'admin_search_user.phone': regex },
          { make: regex },
          { model: regex },
          ...(registrationSearch
            ? [
                {
                  registration_number: new RegExp(
                    escapeRegex(registrationSearch),
                    'i',
                  ),
                },
              ]
            : []),
        ],
      },
    },
  ];
}

function draftUpdate(input: PersistedDraftInput) {
  const set: Record<string, unknown> = {};
  const unset: Record<string, 1> = {};
  for (const [key, value] of Object.entries(input)) {
    if (value === null || value === undefined) {
      unset[key] = 1;
    } else if (
      [
        'insurance_expiry_date',
        'puc_expiry_date',
        'rental_start_date',
        'rental_end_date',
      ].includes(key)
    ) {
      set[key] = new Date(value as string);
    } else if (key === 'catalog_id') {
      set[key] = new Types.ObjectId(value as string);
    } else {
      set[key] = value;
    }
  }
  return {
    $set: set,
    $unset: unset,
  };
}

export const vehicleRepository = {
  create: (input: CreateVehicleInput) =>
    Vehicle.create({
      ...input,
      user_id: new Types.ObjectId(input.user_id),
      catalog_id: new Types.ObjectId(input.catalog_id),
      status: 'PENDING',
      is_active: false,
      submitted_at: new Date(),
    }),

  createDraft: (userId: string, input: PersistedDraftInput = {}) => {
    const { $set } = draftUpdate(input);
    return Vehicle.create({
      ...$set,
      user_id: new Types.ObjectId(userId),
      status: 'DRAFT',
      submission_ready: false,
      is_active: false,
    });
  },

  saveDraft: (vehicleId: string, userId: string, input: PersistedDraftInput) =>
    Vehicle.findOneAndUpdate(
      { _id: vehicleId, user_id: userId, status: 'DRAFT' },
      draftUpdate(input),
      { returnDocument: 'after', runValidators: true },
    ).exec(),

  submitDraft: (
    vehicleId: string,
    userId: string,
    input: Omit<CreateVehicleInput, 'user_id'>,
  ) =>
    Vehicle.findOneAndUpdate(
      { _id: vehicleId, user_id: userId, status: 'DRAFT' },
      {
        $set: {
          ...input,
          catalog_id: new Types.ObjectId(input.catalog_id),
          status: 'PENDING',
          submission_ready: true,
          is_active: false,
          submitted_at: new Date(),
        },
        $unset: { rejection_reason: 1, reviewed_by: 1, reviewed_at: 1 },
      },
      { returnDocument: 'after', runValidators: true },
    ).exec(),

  findById: (vehicleId: string) => Vehicle.findById(vehicleId).exec(),

  findByIdForUser: (vehicleId: string, userId: string) =>
    Vehicle.findOne({
      _id: vehicleId,
      user_id: userId,
      $or: [{ submission_ready: true }, { status: 'DRAFT' }],
    }).exec(),

  findOwnedRegistration: (registrationNumber: string, excludeId?: string) =>
    Vehicle.findOne({
      registration_number: registrationNumber,
      ownership_type: 'OWN',
      submission_ready: true,
      ...(excludeId ? { _id: { $ne: excludeId } } : {}),
    }).exec(),

  findRentalOverlap: (
    registrationNumber: string,
    startDate: Date,
    endDate: Date,
    excludeId?: string,
  ) =>
    Vehicle.findOne({
      registration_number: registrationNumber,
      ownership_type: 'RENTAL',
      status: { $in: ['PENDING', 'APPROVED'] },
      submission_ready: true,
      rental_start_date: { $lt: endDate },
      rental_end_date: { $gt: startDate },
      ...(excludeId ? { _id: { $ne: excludeId } } : {}),
    }).exec(),

  findApprovedByUser: (userId: string) =>
    Vehicle.find({
      user_id: userId,
      status: 'APPROVED',
      submission_ready: true,
    }).exec(),

  findSubmittedByUser: (userId: string) =>
    Vehicle.find({
      user_id: userId,
      submission_ready: true,
      status: { $in: ['PENDING', 'APPROVED', 'REJECTED'] },
    })
      .sort({ submitted_at: -1 })
      .exec(),

  findByUser: (userId: string) =>
    Vehicle.find({
      user_id: userId,
      $or: [{ submission_ready: true }, { status: 'DRAFT' }],
    })
      .sort({ submitted_at: -1 })
      .exec(),

  countSubmittedByUsers: async (userIds: string[]) => {
    if (userIds.length === 0) return new Map<string, number>();
    const counts = await Vehicle.aggregate<{
      _id: Types.ObjectId;
      count: number;
    }>([
      {
        $match: {
          user_id: { $in: userIds.map((id) => new Types.ObjectId(id)) },
          submission_ready: true,
          status: { $in: ['PENDING', 'APPROVED', 'REJECTED'] },
        },
      },
      { $group: { _id: '$user_id', count: { $sum: 1 } } },
    ]).exec();
    return new Map(counts.map(({ _id, count }) => [_id.toString(), count]));
  },

  findByStatus: (status: VehicleReviewStatus, page: number, limit: number) =>
    Vehicle.find({ status, submission_ready: true })
      .sort({ submitted_at: 1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .exec(),

  countByStatus: (status: VehicleReviewStatus) =>
    Vehicle.countDocuments({ status, submission_ready: true }).exec(),

  findForAdmin: (query: AdminVehicleQuery) =>
    query.search
      ? Vehicle.aggregate<IVehicle & { _id: Types.ObjectId }>([
          { $match: adminFilter(query) },
          ...adminSearchStages(query.search),
          { $sort: { submitted_at: -1, _id: 1 } },
          { $skip: (query.page - 1) * query.limit },
          { $limit: query.limit },
          { $project: { admin_search_user: 0 } },
        ]).exec()
      : Vehicle.find(adminFilter(query))
          .sort({ submitted_at: -1, _id: 1 })
          .skip((query.page - 1) * query.limit)
          .limit(query.limit)
          .exec(),

  countForAdmin: async (
    query: Omit<AdminVehicleQuery, 'page' | 'limit'>,
  ): Promise<number> => {
    if (!query.search) return Vehicle.countDocuments(adminFilter(query)).exec();
    const results = await Vehicle.aggregate<{ total: number }>([
      { $match: adminFilter(query) },
      ...adminSearchStages(query.search),
      { $count: 'total' },
    ]).exec();
    return results[0]?.total ?? 0;
  },

  countAdminStatuses: (
    filters: Pick<
      AdminVehicleQuery,
      'vehicleType' | 'ownershipType' | 'fromDate' | 'toDate'
    >,
  ) => {
    const filter = adminFilter(filters);
    return Promise.all(
      (['PENDING', 'APPROVED', 'REJECTED'] as const).map(async (status) => [
        status,
        await Vehicle.countDocuments({ ...filter, status }).exec(),
      ]),
    ).then(
      (counts) =>
        Object.fromEntries(counts) as Record<AdminVehicleStatus, number>,
    );
  },

  updateAvailability: (vehicleId: string, userId: string, isActive: boolean) =>
    Vehicle.findOneAndUpdate(
      {
        _id: vehicleId,
        user_id: userId,
        status: 'APPROVED',
        submission_ready: true,
      },
      { $set: { is_active: isActive } },
      { returnDocument: 'after', runValidators: true },
    ).exec(),

  markSubmissionReady: (vehicleId: string) =>
    Vehicle.findOneAndUpdate(
      { _id: vehicleId, status: 'PENDING', submission_ready: false },
      { $set: { submission_ready: true } },
      { returnDocument: 'after', runValidators: true },
    ).exec(),

  resubmitRejected: (
    vehicleId: string,
    userId: string,
    input: Omit<CreateVehicleInput, 'user_id'>,
  ) =>
    Vehicle.findOneAndUpdate(
      { _id: vehicleId, user_id: userId, status: 'REJECTED' },
      {
        $set: {
          ...input,
          catalog_id: new Types.ObjectId(input.catalog_id),
          status: 'PENDING',
          is_active: false,
          submitted_at: new Date(),
        },
        $unset: {
          rejection_reason: 1,
          reviewed_by: 1,
          reviewed_at: 1,
          ...(input.ownership_type === 'OWN'
            ? { rental_start_date: 1, rental_end_date: 1 }
            : {}),
        },
      },
      { returnDocument: 'after', runValidators: true },
    ).exec(),

  updateReviewIfPending: (
    vehicleId: string,
    status: Extract<VehicleReviewStatus, 'APPROVED' | 'REJECTED'>,
    reviewedBy: string,
    rejectionReason?: string,
  ) =>
    Vehicle.findOneAndUpdate(
      { _id: vehicleId, status: 'PENDING', submission_ready: true },
      {
        $set: {
          status,
          is_active: false,
          reviewed_by: new Types.ObjectId(reviewedBy),
          reviewed_at: new Date(),
          ...(status === 'REJECTED' && rejectionReason
            ? { rejection_reason: rejectionReason }
            : {}),
        },
        ...(status === 'APPROVED' || !rejectionReason
          ? { $unset: { rejection_reason: 1 } }
          : {}),
      },
      { returnDocument: 'after', runValidators: true },
    ).exec(),

  deletePendingById: (vehicleId: string) =>
    Vehicle.findOneAndDelete({
      _id: vehicleId,
      status: 'PENDING',
      submission_ready: false,
    }).exec(),
};
