import type { Types } from 'mongoose';

export const GENDERS = ['MALE', 'FEMALE', 'OTHER'] as const;

export type Gender = (typeof GENDERS)[number];

export const USER_ROLES = ['PASSENGER', 'DRIVER', 'ADMIN'] as const;

export type UserRole = (typeof USER_ROLES)[number];

export const CURRENT_ROLES = ['PASSENGER', 'DRIVER'] as const;

export type CurrentRole = (typeof CURRENT_ROLES)[number];

export const USER_STATUSES = ['ACTIVE', 'SUSPENDED', 'DELETED'] as const;

export type UserStatus = (typeof USER_STATUSES)[number];

export interface IUser {
  name: string;
  email: string;
  phone?: string;
  password_hash?: string;
  google_id?: string;

  gender: Gender;
  date_of_birth?: Date;
  location?: string;
  bio?: string;
  avatar_url?: string;
  profile_image_key?: string;

  roles: UserRole[];
  current_role: CurrentRole;

  email_verified: boolean;
  phone_verified: boolean;

  terms_accepted_at: Date;

  status: UserStatus;
  suspended_reason?: string;
  suspended_at?: Date;
  suspension_until?: Date;
  suspended_by?: Types.ObjectId;
  active_suspension_id?: Types.ObjectId;

  passenger_rating_avg: number;
  passenger_rating_count: number;

  passenger_penalty_due: number;
  penalty_due: number;

  notification_prefs: {
    bookings: boolean;
    requests: boolean;
    system: boolean;
  };

  deleted_at?: Date;
  created_at: Date;
  updated_at: Date;
}
