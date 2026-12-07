export type AdminUserStatus = "ACTIVE" | "SUSPENDED" | "DELETED";
export type AdminUserRole = "PASSENGER" | "DRIVER" | "ADMIN";
export type SuspensionDurationUnit = "HOURS" | "DAYS";
export type SuspensionHistoryStatus = "ACTIVE" | "EXPIRED" | "MANUALLY_LIFTED";

export interface AdminUserListItem {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  avatar_url: string;
  roles: AdminUserRole[];
  current_role: "PASSENGER" | "DRIVER";
  status: AdminUserStatus;
  suspension_until: string | null;
  created_at: string;
}

export interface AdminUserStatistics {
  totalUsers: number;
  activeUsers: number;
  suspendedUsers: number;
  recentlyRegisteredUsers: number;
}

export interface AdminUserPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface AdminUserListQuery {
  page: number;
  limit: number;
  search?: string;
  status?: "ACTIVE" | "SUSPENDED";
  role?: AdminUserRole;
  suspensionStatus?:
    "CURRENTLY_SUSPENDED" | "PREVIOUSLY_SUSPENDED" | "NEVER_SUSPENDED";
  fromDate?: string;
  toDate?: string;
}

export interface AdminUserReviewer {
  id: string;
  name: string;
}

export interface AdminCurrentSuspension {
  id: string;
  suspended_at: string | null;
  suspension_until: string | null;
  reason: string | null;
  suspended_by: AdminUserReviewer | null;
}

export interface AdminUserDetails {
  profile: {
    id: string;
    name: string;
    email: string;
    phone: string | null;
    avatar_url: string;
  };
  account: {
    status: AdminUserStatus;
    current_role: "PASSENGER" | "DRIVER";
    roles: AdminUserRole[];
    email_verified: boolean;
    phone_verified: boolean;
    created_at: string;
    updated_at: string;
  };
  current_suspension: AdminCurrentSuspension | null;
}

export interface AdminUserSuspensionHistoryItem {
  id: string;
  suspended_at: string | null;
  suspension_until: string | null;
  duration_value: number | null;
  duration_unit: SuspensionDurationUnit | null;
  reason: string | null;
  status: SuspensionHistoryStatus;
  suspended_by: AdminUserReviewer | null;
  reactivated_at: string | null;
  reactivated_by: AdminUserReviewer | null;
}
