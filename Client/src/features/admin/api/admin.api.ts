import apiClient from "../../../api/client";
import type {
  AdminDashboardMetrics,
  AdminListResponse,
  DriverApplicationSummary,
  VehicleSubmissionSummary,
} from "../types/admin.types";

type ReviewStatus = "PENDING" | "APPROVED" | "REJECTED";

async function getDriverApplicationCount(
  status: ReviewStatus,
): Promise<number> {
  const response = await apiClient.get<
    AdminListResponse<DriverApplicationSummary>
  >("/admin/drivers/applications", {
    params: { status, page: 1, limit: 1 },
  });

  return response.data.data.pagination.total;
}

async function getVehicleSubmissionCount(
  status: ReviewStatus,
): Promise<number> {
  const response = await apiClient.get<
    AdminListResponse<VehicleSubmissionSummary>
  >("/admin/vehicles", {
    params: { status, page: 1, limit: 1 },
  });

  return response.data.data.pagination.total;
}

export const adminApi = {
  getDashboardMetrics: async (): Promise<AdminDashboardMetrics> => {
    const [
      approvedDrivers,
      pendingDriverApplications,
      pendingVehicles,
      approvedVehicles,
      rejectedVehicles,
    ] = await Promise.all([
      getDriverApplicationCount("APPROVED"),
      getDriverApplicationCount("PENDING"),
      getVehicleSubmissionCount("PENDING"),
      getVehicleSubmissionCount("APPROVED"),
      getVehicleSubmissionCount("REJECTED"),
    ]);

    return {
      approvedDrivers,
      pendingDriverApplications,
      totalVehicles: pendingVehicles + approvedVehicles + rejectedVehicles,
    };
  },
};
