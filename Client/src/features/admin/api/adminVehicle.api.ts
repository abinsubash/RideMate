import apiClient from "../../../api/client";
import type {
  AdminListResponse,
  AdminPagination,
  AdminReviewDecision,
  AdminVerificationStats,
} from "../types/admin.types";
import type { AdminVehicleListItem } from "../types/adminVehicle.types";

export interface AdminVehicleQuery {
  page: number;
  limit: number;
  search?: string;
  status?: "PENDING" | "APPROVED" | "REJECTED";
  vehicleType?: "BIKE" | "AUTO" | "CAR";
  ownershipType?: "OWN" | "RENTAL";
  fromDate?: string;
  toDate?: string;
}

export interface AdminVehicleListResult {
  items: AdminVehicleListItem[];
  pagination: AdminPagination;
  statusCounts: AdminVerificationStats;
}

export const adminVehicleApi = {
  list: async (query: AdminVehicleQuery): Promise<AdminVehicleListResult> => {
    const response = await apiClient.get<
      AdminListResponse<AdminVehicleListItem>
    >("/admin/vehicles", { params: query });
    return {
      ...response.data.data,
      statusCounts: response.data.data.statusCounts ?? {
        PENDING: 0,
        APPROVED: 0,
        REJECTED: 0,
      },
    };
  },

  review: async (
    vehicleId: string,
    decision: AdminReviewDecision,
  ): Promise<void> => {
    await apiClient.patch(`/admin/vehicles/${vehicleId}/review`, {
      decision: decision.decision,
      ...(decision.rejectionReason
        ? { rejectionReason: decision.rejectionReason }
        : {}),
    });
  },
};
