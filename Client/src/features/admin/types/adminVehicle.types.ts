import type { AdminReviewStatus } from "./adminDriver.types";

export interface AdminVehicleDriverSummary {
  user_id: string;
  driver_application_id: string | null;
  name: string | null;
  email: string | null;
  phone: string | null;
  avatar_url: string;
  licence_status: AdminReviewStatus | "DRAFT" | null;
}

export interface AdminVehicleListItem {
  id: string;
  user_id: string;
  type: "BIKE" | "AUTO" | "CAR" | null;
  make: string | null;
  model: string | null;
  colour: string | null;
  registration_number: string | null;
  seats: number | null;
  ownership_type: "OWN" | "RENTAL" | null;
  rental_start_date: string | null;
  rental_end_date: string | null;
  is_active: boolean;
  status: AdminReviewStatus;
  rejection_reason: string | null;
  reviewed_by: string | null;
  reviewed_at: string | null;
  submitted_at: string;
  driver: AdminVehicleDriverSummary;
}
