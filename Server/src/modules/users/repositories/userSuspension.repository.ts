import { Types } from 'mongoose';

import { UserSuspension } from '../models/userSuspension.model.js';
import type {
  SuspensionDurationUnit,
  UserSuspensionStatus,
} from '../types/userSuspension.types.js';

interface CreateSuspensionInput {
  id: string;
  userId: string;
  adminId: string;
  suspendedAt: Date;
  suspensionUntil: Date;
  durationValue: number;
  durationUnit: SuspensionDurationUnit;
  reason: string | null;
}

interface CreateLegacyReactivationInput {
  id: string;
  userId: string;
  adminId: string;
  suspendedAt: Date | null;
  suspensionUntil: Date | null;
  suspendedBy: string | null;
  reason: string | null;
  reactivatedAt: Date;
}

export const userSuspensionRepository = {
  createPending: (input: CreateSuspensionInput) =>
    UserSuspension.create({
      _id: new Types.ObjectId(input.id),
      user_id: new Types.ObjectId(input.userId),
      suspended_by: new Types.ObjectId(input.adminId),
      suspended_at: input.suspendedAt,
      suspension_until: input.suspensionUntil,
      duration_value: input.durationValue,
      duration_unit: input.durationUnit,
      reason: input.reason,
      status: 'PENDING',
    }),

  createLegacyReactivation: (input: CreateLegacyReactivationInput) =>
    UserSuspension.create({
      _id: new Types.ObjectId(input.id),
      user_id: new Types.ObjectId(input.userId),
      suspended_by: input.suspendedBy
        ? new Types.ObjectId(input.suspendedBy)
        : null,
      suspended_at: input.suspendedAt,
      suspension_until: input.suspensionUntil,
      reason: input.reason,
      status: 'MANUALLY_LIFTED',
      reactivated_at: input.reactivatedAt,
      reactivated_by: new Types.ObjectId(input.adminId),
    }),

  findById: (suspensionId: string) =>
    UserSuspension.findById(suspensionId).exec(),

  activatePending: (suspensionId: string) =>
    UserSuspension.findOneAndUpdate(
      { _id: suspensionId, status: 'PENDING' },
      { $set: { status: 'ACTIVE' } },
      { returnDocument: 'after', runValidators: true },
    ).exec(),

  cancelPending: (suspensionId: string) =>
    UserSuspension.findOneAndUpdate(
      { _id: suspensionId, status: 'PENDING' },
      { $set: { status: 'CANCELLED' } },
      { returnDocument: 'after', runValidators: true },
    ).exec(),

  expireIfDue: (suspensionId: string, now: Date) =>
    UserSuspension.findOneAndUpdate(
      {
        _id: suspensionId,
        status: 'ACTIVE',
        suspension_until: { $lte: now },
      },
      { $set: { status: 'EXPIRED' } },
      { returnDocument: 'after', runValidators: true },
    ).exec(),

  liftManually: (suspensionId: string, adminId: string, reactivatedAt: Date) =>
    UserSuspension.findOneAndUpdate(
      { _id: suspensionId, status: 'ACTIVE' },
      {
        $set: {
          status: 'MANUALLY_LIFTED',
          reactivated_at: reactivatedAt,
          reactivated_by: new Types.ObjectId(adminId),
        },
      },
      { returnDocument: 'after', runValidators: true },
    ).exec(),

  findForUser: (userId: string, page: number, limit: number) => {
    const filter = {
      user_id: new Types.ObjectId(userId),
      status: {
        $in: ['ACTIVE', 'EXPIRED', 'MANUALLY_LIFTED'] as UserSuspensionStatus[],
      },
    };
    return Promise.all([
      UserSuspension.find(filter)
        .sort({ suspended_at: -1, _id: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .exec(),
      UserSuspension.countDocuments(filter).exec(),
    ]);
  },
};
