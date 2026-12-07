import { Schema, model } from 'mongoose';

import {
  DRIVER_APPLICATION_STATUSES,
  LICENCE_CATEGORIES,
} from '../types/driver.types.js';
import type { IDriver } from '../types/driver.types.js';

const driverSchema = new Schema<IDriver>(
  {
    user_id: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    licence_number_encrypted: {
      type: String,
      select: false,
    },
    licence_number_last4: {
      type: String,
      minlength: 4,
      maxlength: 4,
    },
    licence_expiry_date: {
      type: Date,
    },
    licence_categories: {
      type: [String],
      enum: LICENCE_CATEGORIES,
      default: [],
    },
    upi_id_encrypted: {
      type: String,
      select: false,
    },
    upi_id_masked: {
      type: String,
    },
    licence_document_id: {
      type: Schema.Types.ObjectId,
      ref: 'Document',
    },
    status: {
      type: String,
      enum: DRIVER_APPLICATION_STATUSES,
      default: 'PENDING',
      required: true,
    },
    rejection_reason: {
      type: String,
      trim: true,
      maxlength: 1000,
    },
    reviewed_by: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
    reviewed_at: Date,
    submitted_at: {
      type: Date,
    },
    is_active: {
      type: Boolean,
      default: false,
      required: true,
    },
  },
  {
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
    versionKey: false,
  },
);

driverSchema.index({ status: 1, submitted_at: 1 });

export const Driver = model<IDriver>('Driver', driverSchema, 'drivers');
