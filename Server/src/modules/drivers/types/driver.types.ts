import type { Types } from 'mongoose';
import type { DocumentType } from '../../documents/types/document.types.js';
import type { VehicleType } from '../../vehicles/types/vehicleCatalog.types.js';

export const DRIVER_APPLICATION_STATUSES = [
  'DRAFT',
  'PENDING',
  'APPROVED',
  'REJECTED',
] as const;

export type DriverApplicationStatus =
  (typeof DRIVER_APPLICATION_STATUSES)[number];

export const LICENCE_CATEGORIES = ['MCWG', 'MCWOG', 'LMV', 'TRANS'] as const;

export type LicenceCategory = (typeof LICENCE_CATEGORIES)[number];

export interface DriverApplicationInput {
  licence_number: string;
  licence_expiry_date: string;
  licence_categories: LicenceCategory[];
  upi_id: string;
}

export interface IDriver {
  user_id: Types.ObjectId;
  licence_number_encrypted?: string;
  licence_number_last4?: string;
  licence_expiry_date?: Date;
  licence_categories: LicenceCategory[];
  upi_id_encrypted?: string;
  upi_id_masked?: string;
  licence_document_id?: Types.ObjectId;
  status: DriverApplicationStatus;
  rejection_reason?: string;
  reviewed_by?: Types.ObjectId;
  reviewed_at?: Date;
  submitted_at?: Date;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface DriverVehicleSummary {
  id: string;
  type: VehicleType;
  status: string;
  registration_number: string;
  make: string;
  model: string;
}

export interface DriverDocumentSummary {
  id: string;
  type: DocumentType;
  status: string;
  original_filename: string;
  rejection_reason?: string;
}
