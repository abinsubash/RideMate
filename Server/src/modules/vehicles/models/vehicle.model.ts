import { Schema, model } from 'mongoose';

import { VEHICLE_TYPES } from '../types/vehicleCatalog.types.js';
import {
  VEHICLE_OWNERSHIP_TYPES,
  VEHICLE_REVIEW_STATUSES,
} from '../types/vehicle.types.js';
import type { IVehicle } from '../types/vehicle.types.js';

const vehicleSchema = new Schema<IVehicle>(
  {
    user_id: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    catalog_id: {
      type: Schema.Types.ObjectId,
      ref: 'VehicleCatalog',
    },
    type: {
      type: String,
      enum: VEHICLE_TYPES,
    },
    make: {
      type: String,
      trim: true,
    },
    model: {
      type: String,
      trim: true,
    },
    colour: {
      type: String,
      trim: true,
      maxlength: 50,
    },
    registration_number: {
      type: String,
      trim: true,
      uppercase: true,
    },
    seats: {
      type: Number,
      min: 1,
      max: 8,
    },
    ownership_type: {
      type: String,
      enum: VEHICLE_OWNERSHIP_TYPES,
    },
    rental_start_date: Date,
    rental_end_date: Date,
    insurance_expiry_date: Date,
    puc_expiry_date: Date,
    submission_ready: {
      type: Boolean,
      default: false,
      required: true,
    },
    is_active: {
      type: Boolean,
      default: false,
      required: true,
    },
    status: {
      type: String,
      enum: VEHICLE_REVIEW_STATUSES,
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
      default: Date.now,
      required: true,
    },
  },
  {
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
    versionKey: false,
  },
);

vehicleSchema.index({ user_id: 1, submitted_at: -1 });
vehicleSchema.index({ status: 1, submission_ready: 1, submitted_at: 1 });
vehicleSchema.index(
  { registration_number: 1 },
  {
    unique: true,
    name: 'vehicle_owned_registration_unique',
    partialFilterExpression: {
      ownership_type: 'OWN',
      submission_ready: true,
    },
  },
);

export const Vehicle = model<IVehicle>('Vehicle', vehicleSchema, 'vehicles');
