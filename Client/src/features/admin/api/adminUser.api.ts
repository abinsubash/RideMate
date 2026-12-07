import apiClient from "../../../api/client";
import type {
  AdminUserDetails,
  AdminUserListItem,
  AdminUserListQuery,
  AdminUserPagination,
  AdminUserStatistics,
  AdminUserSuspensionHistoryItem,
  SuspensionDurationUnit,
} from "../types/adminUser.types";

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface AdminUserListResult {
  users: AdminUserListItem[];
  pagination: AdminUserPagination;
  statistics: AdminUserStatistics;
}

export interface AdminUserHistoryResult {
  items: AdminUserSuspensionHistoryItem[];
  pagination: AdminUserPagination;
}

export const adminUserApi = {
  list: async (query: AdminUserListQuery): Promise<AdminUserListResult> => {
    const response = await apiClient.get<ApiResponse<AdminUserListResult>>(
      "/admin/users",
      { params: query },
    );
    return response.data.data;
  },

  get: async (userId: string): Promise<AdminUserDetails> => {
    const response = await apiClient.get<
      ApiResponse<{ user: AdminUserDetails }>
    >(`/admin/users/${userId}`);
    return response.data.data.user;
  },

  getSuspensionHistory: async (
    userId: string,
    page: number,
    limit: number,
  ): Promise<AdminUserHistoryResult> => {
    const response = await apiClient.get<ApiResponse<AdminUserHistoryResult>>(
      `/admin/users/${userId}/suspensions`,
      {
        params: { page, limit },
      },
    );
    return response.data.data;
  },

  suspend: async (
    userId: string,
    input: {
      durationValue: number;
      durationUnit: SuspensionDurationUnit;
      reason?: string;
    },
  ): Promise<AdminUserDetails> => {
    const response = await apiClient.post<
      ApiResponse<{ user: AdminUserDetails }>
    >(`/admin/users/${userId}/suspend`, {
      durationValue: input.durationValue,
      durationUnit: input.durationUnit,
      ...(input.reason?.trim() ? { reason: input.reason.trim() } : {}),
    });
    return response.data.data.user;
  },

  reactivate: async (
    userId: string,
  ): Promise<{ user: AdminUserDetails; alreadyActive: boolean }> => {
    const response = await apiClient.patch<
      ApiResponse<{ user: AdminUserDetails; alreadyActive: boolean }>
    >(`/admin/users/${userId}/reactivate`, {});
    return response.data.data;
  },
};
