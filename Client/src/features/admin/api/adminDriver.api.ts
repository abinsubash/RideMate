import apiClient from "../../../api/client";
import type {
  AdminListResponse,
  AdminPagination,
  AdminReviewDecision,
  AdminVerificationStats,
} from "../types/admin.types";
import type {
  AdminDriverDetails,
  AdminDriverListItem,
} from "../types/adminDriver.types";

export interface AdminDriverQuery {
  page: number;
  limit: number;
  search?: string;
  status?: "PENDING" | "APPROVED" | "REJECTED";
  fromDate?: string;
  toDate?: string;
}

export interface AdminDriverListResult {
  items: AdminDriverListItem[];
  pagination: AdminPagination;
  statusCounts: AdminVerificationStats;
}

interface DriverDetailsResponse {
  success: boolean;
  message: string;
  data: { application: AdminDriverDetails };
}

export const adminDriverApi = {
  list: async (query: AdminDriverQuery): Promise<AdminDriverListResult> => {
    const response = await apiClient.get<
      AdminListResponse<AdminDriverListItem>
    >("/admin/drivers/applications", { params: query });
    return {
      ...response.data.data,
      statusCounts: response.data.data.statusCounts ?? {
        PENDING: 0,
        APPROVED: 0,
        REJECTED: 0,
      },
    };
  },

  get: async (driverId: string): Promise<AdminDriverDetails> => {
    const response = await apiClient.get<DriverDetailsResponse>(
      `/admin/drivers/applications/${driverId}`,
    );
    return response.data.data.application;
  },

  review: async (
    driverId: string,
    decision: AdminReviewDecision,
  ): Promise<void> => {
    await apiClient.patch(`/admin/drivers/applications/${driverId}/review`, {
      decision: decision.decision,
      ...(decision.rejectionReason
        ? { rejectionReason: decision.rejectionReason }
        : {}),
    });
  },

  downloadDocument: async (documentId: string): Promise<Blob> => {
    const response = await apiClient.get<Blob>(
      `/admin/documents/${documentId}/content`,
      { responseType: "blob" },
    );
    return response.data;
  },

  reviewDocument: async (
    documentId: string,
    status: "APPROVED" | "REJECTED",
    rejectionReason?: string,
  ): Promise<void> => {
    await apiClient.patch(`/admin/documents/${documentId}/review`, {
      status,
      ...(rejectionReason ? { rejection_reason: rejectionReason } : {}),
    });
  },
};
