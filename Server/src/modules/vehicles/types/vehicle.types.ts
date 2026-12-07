import type { Types } from 'mongoose';
import type { VehicleType } from './vehicleCatalog.types.js';

export const VEHICLE_OWNERSHIP_TYPES = ['OWN', 'RENTAL'] as const;
export type VehicleOwnershipType = (typeof VEHICLE_OWNERSHIP_TYPES)[number];

export const VEHICLE_REVIEW_STATUSES = [
  'DRAFT',
  'PENDING',
  'APPROVED',
  'REJECTED',
] as const;
export type VehicleReviewStatus = (typeof VEHICLE_REVIEW_STATUSES)[number];

export interface VehicleInput {
  catalog_id: string;
  colour: string;
  registration_number: string;
  seats: number;
  ownership_type: VehicleOwnershipType;
  rental_start_date?: string;
  rental_end_date?: string;
  insurance_expiry_date: string;
  puc_expiry_date: string;
}

export type VehicleDraftInput = {
  catalog_id?: string | null;
  colour?: string | null;
  registration_number?: string | null;
  seats?: number | null;
  ownership_type?: VehicleOwnershipType | null;
  rental_start_date?: string | null;
  rental_end_date?: string | null;
  insurance_expiry_date?: string | null;
  puc_expiry_date?: string | null;
};

export interface IVehicle {
  user_id: Types.ObjectId;
  catalog_id?: Types.ObjectId;
  type?: VehicleType;
  make?: string;
  model?: string;
  colour?: string;
  registration_number?: string;
  seats?: number;
  ownership_type?: VehicleOwnershipType;
  rental_start_date?: Date;
  rental_end_date?: Date;
  insurance_expiry_date?: Date;
  puc_expiry_date?: Date;
  is_active: boolean;
  submission_ready: boolean;
  status: VehicleReviewStatus;
  rejection_reason?: string;
  reviewed_by?: Types.ObjectId;
  reviewed_at?: Date;
  submitted_at: Date;
  created_at: Date;
  updated_at: Date;
}
