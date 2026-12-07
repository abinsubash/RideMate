import type { Types } from 'mongoose';

export const SUSPENSION_DURATION_UNITS = ['HOURS', 'DAYS'] as const;
export type SuspensionDurationUnit = (typeof SUSPENSION_DURATION_UNITS)[number];

export const USER_SUSPENSION_STATUSES = [
  'PENDING',
  'ACTIVE',
  'EXPIRED',
  'MANUALLY_LIFTED',
  'CANCELLED',
] as const;
export type UserSuspensionStatus = (typeof USER_SUSPENSION_STATUSES)[number];

export interface IUserSuspension {
  user_id: Types.ObjectId;
  suspended_by?: Types.ObjectId | null;
  suspended_at?: Date | null;
  suspension_until?: Date | null;
  duration_value?: number | null;
  duration_unit?: SuspensionDurationUnit | null;
  reason?: string | null;
  status: UserSuspensionStatus;
  reactivated_at?: Date;
  reactivated_by?: Types.ObjectId;
  created_at: Date;
  updated_at: Date;
}
