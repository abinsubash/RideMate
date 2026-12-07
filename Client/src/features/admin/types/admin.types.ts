export interface AdminPagination {
  page: number;
  limit: number;
  total: number;
  totalPages?: number;
}

export interface AdminListResponse<T> {
  success: boolean;
  message: string;
  data: {
    items: T[];
    pagination: AdminPagination;
    statusCounts?: AdminVerificationStats;
  };
}

export interface AdminVerificationStats {
  PENDING: number;
  APPROVED: number;
  REJECTED: number;
}

export interface AdminReviewDecision {
  decision: "APPROVE" | "REJECT";
  rejectionReason?: string;
}

export interface AdminDocument {
  id: string;
  vehicle_id: string | null;
  type: "LICENCE" | "RC" | "INSURANCE" | "PUC" | "RENTAL_AGREEMENT";
  original_filename: string;
  mime_type: "application/pdf" | "image/jpeg" | "image/png";
  size_bytes: number;
  status: string;
  expires_at: string | null;
  rejection_reason: string | null;
  reviewed_at: string | null;
  reviewed_by: string | null;
  submitted_at: string;
}

export interface AdminReviewer {
  id: string;
  name: string | null;
}

export interface DriverApplicationSummary {
  id: string;
  user_id: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
  licence_number_masked: string;
  licence_expiry_date: string;
  submitted_at: string;
}

export interface VehicleSubmissionSummary {
  id: string;
  user_id: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
  submitted_at: string;
}

export interface AdminDashboardMetrics {
  approvedDrivers: number;
  pendingDriverApplications: number;
  totalVehicles: number;
}
