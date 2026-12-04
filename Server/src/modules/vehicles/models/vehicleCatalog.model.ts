import { Schema, model } from 'mongoose';
import type { IVehicleCatalog } from '../types/vehicleCatalog.types.js';

const vehicleCatalogSchema = new Schema<IVehicleCatalog>(
  {
    type: {
      type: String,
      enum: ['BIKE', 'AUTO', 'CAR'],
      required: true,
    },
    make: {
      type: String,
      required: true,
      trim: true,
    },
    model: {
      type: String,
      required: true,
      trim: true,
    },
    max_seats: {
      type: Number,
      required: true,
      min: 1,
    },
    is_active: {
      type: Boolean,
      default: true,
    },
    created_at: {
      type: Date,
      default: Date.now,
    },
  },
  {
    versionKey: false,
  },
);

vehicleCatalogSchema.index({ type: 1, make: 1, model: 1 }, { unique: true });

export const VehicleCatalog = model<IVehicleCatalog>(
  'VehicleCatalog',
  vehicleCatalogSchema,
  'vehicle_catalog',
);
