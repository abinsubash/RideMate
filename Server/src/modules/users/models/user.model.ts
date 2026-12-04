import { Schema, model } from 'mongoose';

import {
  GENDERS,
  USER_ROLES,
  CURRENT_ROLES,
  USER_STATUSES,
} from '../types/user.types.js';

import type { IUser } from '../types/user.types.js';

const userSchema = new Schema<IUser>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    phone: {
      type: String,
      required: true,
      unique: true,
      sparse: true,
      trim: true,
    },

    password_hash: {
      type: String,
      select: false,
    },

    google_id: {
      type: String,
      unique: true,
      sparse: true,
      select: false,
    },

    gender: {
      type: String,
      enum: GENDERS,
    },

    date_of_birth: {
      type: Date,
    },

    location: {
      type: String,
      trim: true,
    },

    bio: {
      type: String,
      trim: true,
      maxlength: 200,
    },

    avatar_url: {
      type: String,
      trim: true,
    },

    roles: {
      type: [String],
      enum: USER_ROLES,
      default: ['PASSENGER'],
      required: true,
    },

    current_role: {
      type: String,
      enum: CURRENT_ROLES,
      default: 'PASSENGER',
      required: true,
    },

    email_verified: {
      type: Boolean,
      default: false,
    },

    phone_verified: {
      type: Boolean,
      default: false,
    },

    terms_accepted_at: {
      type: Date,
      required: true,
    },

    status: {
      type: String,
      enum: USER_STATUSES,
      default: 'ACTIVE',
      required: true,
    },

    suspended_reason: {
      type: String,
      trim: true,
    },

    suspended_at: {
      type: Date,
    },

    passenger_rating_avg: {
      type: Number,
      default: 0,
      min: 0,
    },

    passenger_rating_count: {
      type: Number,
      default: 0,
      min: 0,
    },

    passenger_penalty_due: {
      type: Number,
      default: 0,
      min: 0,
    },

    penalty_due: {
      type: Number,
      default: 0,
      min: 0,
    },

    notification_prefs: {
      bookings: {
        type: Boolean,
        default: true,
      },
      requests: {
        type: Boolean,
        default: true,
      },
      system: {
        type: Boolean,
        default: true,
      },
    },

    deleted_at: {
      type: Date,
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

export const User = model<IUser>('User', userSchema);
