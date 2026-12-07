import { Types } from 'mongoose';
import type { PipelineStage } from 'mongoose';

import { User } from '../models/user.model.js';
import { UserSuspension } from '../models/userSuspension.model.js';
import { RECENT_REGISTRATION_DAYS } from '../constants/userSuspension.constants.js';
import type { AdminUserListQuery } from '../schemas/adminUser.schema.js';
import type { UserRole, UserStatus } from '../types/user.types.js';

export interface AdminUserRecord {
  _id: Types.ObjectId;
  name: string;
  email: string;
  phone?: string;
  avatar_url?: string;
  profile_image_key?: string;
  roles: UserRole[];
  current_role: 'PASSENGER' | 'DRIVER';
  status: UserStatus;
  suspension_until?: Date | null;
  created_at: Date;
  updated_at: Date;
}

export interface AdminUserStatistics {
  totalUsers: number;
  activeUsers: number;
  suspendedUsers: number;
  recentlyRegisteredUsers: number;
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function effectiveStatusExpression(now: Date) {
  return {
    $cond: [
      {
        $and: [
          { $eq: ['$status', 'SUSPENDED'] },
          { $ne: [{ $ifNull: ['$suspension_until', null] }, null] },
          { $lte: ['$suspension_until', now] },
        ],
      },
      'ACTIVE',
      '$status',
    ],
  };
}

function baseMatch(query: AdminUserListQuery): Record<string, unknown> {
  const filter: Record<string, unknown> = {
    status: { $ne: 'DELETED' },
    deleted_at: { $exists: false },
  };
  if (query.role) filter.roles = query.role;
  if (query.fromDate || query.toDate) {
    filter.created_at = {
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
    };
  }
  if (query.search) {
    const regex = new RegExp(escapeRegex(query.search), 'i');
    filter.$or = [{ name: regex }, { email: regex }, { phone: regex }];
  }
  return filter;
}

function suspensionHistoryLookup(): PipelineStage.Lookup {
  return {
    $lookup: {
      from: UserSuspension.collection.collectionName,
      let: { targetUserId: '$_id' },
      pipeline: [
        {
          $match: {
            $expr: {
              $and: [
                { $eq: ['$user_id', '$$targetUserId'] },
                {
                  $in: ['$status', ['ACTIVE', 'EXPIRED', 'MANUALLY_LIFTED']],
                },
              ],
            },
          },
        },
        { $limit: 1 },
        { $project: { _id: 1 } },
      ],
      as: '_admin_suspension_history',
    },
  };
}

function filteredStages(query: AdminUserListQuery, now: Date): PipelineStage[] {
  const stages: PipelineStage[] = [
    { $match: baseMatch(query) },
    suspensionHistoryLookup(),
    {
      $addFields: {
        _effective_status: effectiveStatusExpression(now),
        _has_suspension_history: {
          $gt: [{ $size: '$_admin_suspension_history' }, 0],
        },
      },
    },
  ];

  if (query.status) {
    stages.push({ $match: { _effective_status: query.status } });
  }
  if (query.suspensionStatus === 'CURRENTLY_SUSPENDED') {
    stages.push({ $match: { _effective_status: 'SUSPENDED' } });
  } else if (query.suspensionStatus === 'PREVIOUSLY_SUSPENDED') {
    stages.push({
      $match: {
        _effective_status: { $ne: 'SUSPENDED' },
        _has_suspension_history: true,
      },
    });
  } else if (query.suspensionStatus === 'NEVER_SUSPENDED') {
    stages.push({ $match: { _has_suspension_history: false } });
  }
  return stages;
}

export const adminUserRepository = {
  findUsers: (query: AdminUserListQuery, now: Date) =>
    User.aggregate<AdminUserRecord>([
      ...filteredStages(query, now),
      { $sort: { created_at: -1, _id: 1 } },
      { $skip: (query.page - 1) * query.limit },
      { $limit: query.limit },
      {
        $project: {
          _id: 1,
          name: 1,
          email: 1,
          phone: 1,
          avatar_url: 1,
          profile_image_key: 1,
          roles: 1,
          current_role: 1,
          status: '$_effective_status',
          suspension_until: {
            $cond: [
              { $eq: ['$_effective_status', 'SUSPENDED'] },
              '$suspension_until',
              null,
            ],
          },
          created_at: 1,
          updated_at: 1,
        },
      },
    ]).exec(),

  countUsers: async (query: AdminUserListQuery, now: Date) => {
    const result = await User.aggregate<{ total: number }>([
      ...filteredStages(query, now),
      { $count: 'total' },
    ]).exec();
    return result[0]?.total ?? 0;
  },

  getStatistics: async (now: Date): Promise<AdminUserStatistics> => {
    const recentCutoff = new Date(
      now.getTime() - RECENT_REGISTRATION_DAYS * 24 * 60 * 60 * 1000,
    );
    const result = await User.aggregate<AdminUserStatistics>([
      {
        $match: {
          status: { $ne: 'DELETED' },
          deleted_at: { $exists: false },
        },
      },
      {
        $addFields: {
          _effective_status: effectiveStatusExpression(now),
        },
      },
      {
        $group: {
          _id: null,
          totalUsers: { $sum: 1 },
          activeUsers: {
            $sum: { $cond: [{ $eq: ['$_effective_status', 'ACTIVE'] }, 1, 0] },
          },
          suspendedUsers: {
            $sum: {
              $cond: [{ $eq: ['$_effective_status', 'SUSPENDED'] }, 1, 0],
            },
          },
          recentlyRegisteredUsers: {
            $sum: { $cond: [{ $gte: ['$created_at', recentCutoff] }, 1, 0] },
          },
        },
      },
      { $project: { _id: 0 } },
    ]).exec();
    return (
      result[0] ?? {
        totalUsers: 0,
        activeUsers: 0,
        suspendedUsers: 0,
        recentlyRegisteredUsers: 0,
      }
    );
  },
};
