import { Schema, model } from 'mongoose';
import { VEHICLE_TYPES } from '../types/vehicleCatalog.types.js';
import type { IVehicleCatalog } from '../types/vehicleCatalog.types.js';

const vehicleCatalogSchema = new Schema<IVehicleCatalog>(
  {
    type: {
      type: String,
      enum: VEHICLE_TYPES,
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
    deactivation_reason: {
      type: String,
      trim: true,
      maxlength: 500,
    },
  },
  {
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
    versionKey: false,
  },
);

vehicleCatalogSchema.index(
  { type: 1, make: 1, model: 1 },
  {
    unique: true,
    name: 'vehicle_catalog_type_make_model_ci_unique',
    collation: { locale: 'en', strength: 2 },
  },
);
vehicleCatalogSchema.index({ is_active: 1, type: 1, make: 1, model: 1 });

export const VehicleCatalog = model<IVehicleCatalog>(
  'VehicleCatalog',
  vehicleCatalogSchema,
  'vehicle_catalog',
);
