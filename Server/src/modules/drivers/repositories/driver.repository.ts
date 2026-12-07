import { Types } from 'mongoose';
import type { PipelineStage } from 'mongoose';
import type { QueryFilter } from 'mongoose';

import { Driver } from '../models/driver.model.js';
import type {
  DriverApplicationInput,
  DriverApplicationStatus,
  IDriver,
  LicenceCategory,
} from '../types/driver.types.js';

interface CreateDriverInput extends Omit<
  DriverApplicationInput,
  'licence_number' | 'upi_id'
> {
  user_id: string;
  licence_number_last4: string;
  licence_number_encrypted: string;
  upi_id_encrypted: string;
  upi_id_masked: string;
  licence_document_id: string;
}

interface DriverDraftInput {
  licence_number_last4?: string | null;
  licence_number_encrypted?: string | null;
  licence_expiry_date?: string | Date | null;
  licence_categories?: LicenceCategory[] | null;
  upi_id_encrypted?: string | null;
  upi_id_masked?: string | null;
  licence_document_id?: string | null;
}

interface UpdateReviewInput {
  status: Extract<DriverApplicationStatus, 'APPROVED' | 'REJECTED'>;
  reviewed_by: string;
  rejection_reason?: string;
}

type AdminDriverStatus = Exclude<DriverApplicationStatus, 'DRAFT'>;
interface AdminDriverQuery {
  page: number;
  limit: number;
  status?: AdminDriverStatus;
  search?: string;
  fromDate?: string;
  toDate?: string;
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function adminFilter(
  query: Omit<AdminDriverQuery, 'page' | 'limit'>,
): QueryFilter<IDriver> {
  const filter: QueryFilter<IDriver> = {
    status: query.status ?? { $in: ['PENDING', 'APPROVED', 'REJECTED'] },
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
  const licenceSearch = search.toUpperCase().replace(/[\s-]/g, '').slice(-4);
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
          ...(licenceSearch
            ? [
                {
                  licence_number_last4: new RegExp(
                    escapeRegex(licenceSearch),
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

export const driverRepository = {
  findByUserId: (userId: string, includeSensitive = false) => {
    const query = Driver.findOne({ user_id: userId });
    if (includeSensitive) {
      query.select('+licence_number_encrypted +upi_id_encrypted');
    }
    return query.exec();
  },

  findById: (driverId: string, includeSensitive = false) => {
    const query = Driver.findById(driverId);
    if (includeSensitive) {
      query.select('+licence_number_encrypted +upi_id_encrypted');
    }
    return query.exec();
  },

  create: (input: CreateDriverInput) =>
    Driver.create({
      user_id: new Types.ObjectId(input.user_id),
      licence_number_encrypted: input.licence_number_encrypted,
      licence_number_last4: input.licence_number_last4,
      licence_expiry_date: new Date(input.licence_expiry_date),
      licence_categories: input.licence_categories,
      upi_id_encrypted: input.upi_id_encrypted,
      upi_id_masked: input.upi_id_masked,
      licence_document_id: new Types.ObjectId(input.licence_document_id),
      status: 'PENDING',
      submitted_at: new Date(),
      is_active: false,
    }),

  saveDraft: async (userId: string, input: DriverDraftInput) => {
    const set: Record<string, unknown> = {};
    const unset: Record<string, 1> = {};
    for (const [key, value] of Object.entries(input)) {
      if (value === null || value === undefined) unset[key] = 1;
      else set[key] = value;
    }

    return Driver.findOneAndUpdate(
      {
        user_id: new Types.ObjectId(userId),
        status: { $in: ['DRAFT', 'REJECTED'] },
      },
      {
        ...(Object.keys(set).length ? { $set: set } : {}),
        ...(Object.keys(unset).length ? { $unset: unset } : {}),
      },
      { returnDocument: 'after', runValidators: true },
    ).then(async (existing) => {
      if (existing) return existing;
      const current = await Driver.findOne({ user_id: userId }).exec();
      if (current) return null;
      return Driver.create({
        user_id: new Types.ObjectId(userId),
        ...set,
        status: 'DRAFT',
        is_active: false,
      });
    });
  },

  submitDraft: (userId: string, input: CreateDriverInput) =>
    Driver.findOneAndUpdate(
      { user_id: userId, status: 'DRAFT' },
      {
        $set: {
          licence_number_encrypted: input.licence_number_encrypted,
          licence_number_last4: input.licence_number_last4,
          licence_expiry_date: new Date(input.licence_expiry_date),
          licence_categories: input.licence_categories,
          upi_id_encrypted: input.upi_id_encrypted,
          upi_id_masked: input.upi_id_masked,
          licence_document_id: new Types.ObjectId(input.licence_document_id),
          status: 'PENDING',
          submitted_at: new Date(),
          is_active: false,
        },
      },
      { returnDocument: 'after', runValidators: true },
    ).exec(),

  resubmitRejected: (userId: string, input: CreateDriverInput) =>
    Driver.findOneAndUpdate(
      { user_id: userId, status: 'REJECTED' },
      {
        $set: {
          licence_number_encrypted: input.licence_number_encrypted,
          licence_number_last4: input.licence_number_last4,
          licence_expiry_date: new Date(input.licence_expiry_date),
          licence_categories: input.licence_categories,
          upi_id_encrypted: input.upi_id_encrypted,
          upi_id_masked: input.upi_id_masked,
          licence_document_id: new Types.ObjectId(input.licence_document_id),
          status: 'PENDING',
          submitted_at: new Date(),
          is_active: false,
        },
        $unset: {
          rejection_reason: 1,
          reviewed_by: 1,
          reviewed_at: 1,
        },
      },
      { returnDocument: 'after', runValidators: true },
    ).exec(),

  listByStatus: (
    status: DriverApplicationStatus,
    page: number,
    limit: number,
  ) =>
    Driver.find({ status })
      .sort({ submitted_at: 1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .exec(),

  countByStatus: (status: DriverApplicationStatus) =>
    Driver.countDocuments({ status }).exec(),

  findByUserIds: (userIds: string[]) =>
    Driver.find({ user_id: { $in: userIds } }).exec(),

  findForAdmin: (query: AdminDriverQuery) =>
    query.search
      ? Driver.aggregate<IDriver & { _id: Types.ObjectId }>([
          { $match: adminFilter(query) },
          ...adminSearchStages(query.search),
          { $sort: { submitted_at: -1, _id: 1 } },
          { $skip: (query.page - 1) * query.limit },
          { $limit: query.limit },
          {
            $project: {
              admin_search_user: 0,
              licence_number_encrypted: 0,
              upi_id_encrypted: 0,
            },
          },
        ]).exec()
      : Driver.find(adminFilter(query))
          .sort({ submitted_at: -1, _id: 1 })
          .skip((query.page - 1) * query.limit)
          .limit(query.limit)
          .exec(),

  countForAdmin: async (
    query: Omit<AdminDriverQuery, 'page' | 'limit'>,
  ): Promise<number> => {
    if (!query.search) return Driver.countDocuments(adminFilter(query)).exec();
    const results = await Driver.aggregate<{ total: number }>([
      { $match: adminFilter(query) },
      ...adminSearchStages(query.search),
      { $count: 'total' },
    ]).exec();
    return results[0]?.total ?? 0;
  },

  countAdminStatuses: (fromDate?: string, toDate?: string) => {
    const filter = adminFilter({ fromDate, toDate });
    return Promise.all(
      (['PENDING', 'APPROVED', 'REJECTED'] as const).map(async (status) => [
        status,
        await Driver.countDocuments({ ...filter, status }).exec(),
      ]),
    ).then(
      (counts) =>
        Object.fromEntries(counts) as Record<AdminDriverStatus, number>,
    );
  },

  updateReviewIfPending: (driverId: string, input: UpdateReviewInput) =>
    Driver.findOneAndUpdate(
      { _id: driverId, status: 'PENDING' },
      {
        $set: {
          status: input.status,
          reviewed_by: new Types.ObjectId(input.reviewed_by),
          reviewed_at: new Date(),
          ...(input.status === 'REJECTED' && input.rejection_reason
            ? { rejection_reason: input.rejection_reason }
            : {}),
        },
        ...(input.status === 'APPROVED' || !input.rejection_reason
          ? { $unset: { rejection_reason: 1 } }
          : {}),
      },
      { returnDocument: 'after', runValidators: true },
    ).exec(),

  updateAvailability: (userId: string, isActive: boolean) =>
    Driver.findOneAndUpdate(
      { user_id: userId, status: 'APPROVED' },
      { $set: { is_active: isActive } },
      { returnDocument: 'after', runValidators: true },
    ).exec(),
};
