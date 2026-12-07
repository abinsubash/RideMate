import type { DriverDocumentState } from "../../driver/types/driver.types";

export type VehicleType = "BIKE" | "AUTO" | "CAR";
export type VehicleOwnership = "OWN" | "RENTAL";
export type VehicleReviewStatus = "draft" | "pending" | "approved" | "rejected";
export type VehicleDocumentType =
  "rc" | "insurance" | "puc" | "rentalAgreement";

export interface VehicleCatalogEntry {
  id: string;
  type: VehicleType;
  make: string;
  model: string;
  maxSeats: number;
}

export interface VehicleFormValues {
  type: VehicleType | "";
  make: string;
  model: string;
  colour: string;
  registrationNumber: string;
  seats: string;
  ownership: VehicleOwnership;
  rentalStartDate: string;
  rentalEndDate: string;
  insuranceExpiryDate: string;
  pollutionExpiryDate: string;
}

export interface VehicleSubmission {
  id: string;
  isActive: boolean;
  details: VehicleFormValues;
  documents: Partial<
    Record<VehicleDocumentType, Exclude<DriverDocumentState, null>>
  >;
  status: VehicleReviewStatus;
  rejectionReason?: string;
}

export type VehicleSubmissionInput = Omit<
  VehicleSubmission,
  "id" | "status" | "isActive"
>;
