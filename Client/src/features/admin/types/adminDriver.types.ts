import type { AdminDocument, AdminReviewer } from "./admin.types";

export type AdminReviewStatus = "PENDING" | "APPROVED" | "REJECTED";

export interface AdminDriverProfile {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  gender: string | null;
  date_of_birth: string | null;
  location: string | null;
  bio: string | null;
  avatar_url: string;
  account_status: string;
  created_at: string;
}

export interface AdminDriverListItem {
  id: string;
  user_id: string;
  status: AdminReviewStatus;
  licence_number_masked: string;
  licence_expiry_date: string;
  submitted_at: string;
  vehicles_count: number;
  profile: {
    name: string;
    email: string;
    phone: string | null;
    avatar_url: string;
  } | null;
}

export interface AdminDriverVehicle {
  id: string;
  user_id: string;
  catalog_id: string | null;
  type: "BIKE" | "AUTO" | "CAR" | null;
  make: string | null;
  model: string | null;
  colour: string | null;
  registration_number: string | null;
  seats: number | null;
  ownership_type: "OWN" | "RENTAL" | null;
  rental_start_date: string | null;
  rental_end_date: string | null;
  insurance_expiry_date: string | null;
  puc_expiry_date: string | null;
  is_active: boolean;
  status: AdminReviewStatus;
  rejection_reason: string | null;
  reviewed_at: string | null;
  reviewed_by: AdminReviewer | null;
  submitted_at: string;
  documents: AdminDocument[];
}

export interface AdminDriverDetails {
  id: string;
  user_id: string;
  profile: AdminDriverProfile;
  status: AdminReviewStatus | "DRAFT";
  licence: {
    number_masked: string | null;
    expiry_date: string | null;
    categories: string[];
    upi_id_masked: string | null;
    document: AdminDocument | null;
  };
  rejection_reason: string | null;
  reviewed_by: AdminReviewer | null;
  reviewed_at: string | null;
  submitted_at: string | null;
  is_active: boolean;
  vehicles: AdminDriverVehicle[];
}
