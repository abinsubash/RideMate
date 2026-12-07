import { Schema, model } from 'mongoose';

import {
  SUSPENSION_DURATION_UNITS,
  USER_SUSPENSION_STATUSES,
} from '../types/userSuspension.types.js';
import type { IUserSuspension } from '../types/userSuspension.types.js';

const userSuspensionSchema = new Schema<IUserSuspension>(
  {
    user_id: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    suspended_by: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    suspended_at: {
      type: Date,
      default: null,
    },
    suspension_until: {
      type: Date,
      default: null,
    },
    duration_value: {
      type: Number,
      min: 1,
      default: null,
    },
    duration_unit: {
      type: String,
      enum: SUSPENSION_DURATION_UNITS,
      default: null,
    },
    reason: {
      type: String,
      trim: true,
      default: null,
    },
    status: {
      type: String,
      enum: USER_SUSPENSION_STATUSES,
      required: true,
    },
    reactivated_at: {
      type: Date,
    },
    reactivated_by: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  {
    timestamps: {
      createdAt: 'created_at',
      updatedAt: 'updated_at',
    },
    versionKey: false,
  },
);

userSuspensionSchema.index({ user_id: 1, suspended_at: -1 });
userSuspensionSchema.index({ status: 1, suspension_until: 1 });
userSuspensionSchema.index(
  { user_id: 1 },
  { unique: true, partialFilterExpression: { status: 'ACTIVE' } },
);

export const UserSuspension = model<IUserSuspension>(
  'UserSuspension',
  userSuspensionSchema,
);
