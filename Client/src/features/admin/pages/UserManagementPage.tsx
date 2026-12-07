import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Icon from "../../../components/ui/Icon";
import AdminPaginationControls from "../components/AdminPaginationControls";
import UserActionConfirmDialog from "../components/users/UserActionConfirmDialog";
import UserStatusBadge from "../components/users/UserStatusBadge";
import UserSuspensionDialog from "../components/users/UserSuspensionDialog";
import { adminUserApi } from "../api/adminUser.api";
import type { AdminUserListResult } from "../api/adminUser.api";
import type {
  AdminUserListItem,
  AdminUserRole,
  SuspensionDurationUnit,
} from "../types/adminUser.types";

type DatePreset = "ALL" | "TODAY" | "LAST_7_DAYS" | "LAST_30_DAYS" | "CUSTOM";

const inputClassName =
  "min-h-10 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 text-sm text-[#0B1F33] outline-none focus:border-[#0F9D8A] focus:ring-2 focus:ring-[#0F9D8A]/20 dark:border-[#31445F] dark:bg-[#111C2E] dark:text-[#E6EDF5]";

function localDateString(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getDateRange(preset: DatePreset) {
  if (preset === "ALL" || preset === "CUSTOM")
    return { fromDate: "", toDate: "" };
  const today = new Date();
  const toDate = localDateString(today);
  const days = preset === "TODAY" ? 0 : preset === "LAST_7_DAYS" ? 6 : 29;
  const from = new Date(today);
  from.setDate(from.getDate() - days);
  return { fromDate: localDateString(from), toDate };
}

function formatDate(value: string | null, includeTime = false) {
  if (!value) return "—";
  return includeTime
    ? new Date(value).toLocaleString()
    : new Date(value).toLocaleDateString();
}

function UserAvatar({ user }: { user: AdminUserListItem }) {
  return user.avatar_url ? (
    <img
      src={user.avatar_url}
      alt=""
      className="size-10 rounded-full object-cover"
    />
  ) : (
    <span className="flex size-10 items-center justify-center rounded-full bg-[#E6F4EF] font-semibold text-[#006B5D] dark:bg-[#13353A] dark:text-[#2DD4BF]">
      {user.name.trim().slice(0, 1).toUpperCase() || "?"}
    </span>
  );
}

export default function UserManagementPage() {
  const [result, setResult] = useState<AdminUserListResult | null>(null);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [role, setRole] = useState<AdminUserRole | "">("");
  const [suspensionStatus, setSuspensionStatus] = useState("");
  const [datePreset, setDatePreset] = useState<DatePreset>("ALL");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [loadedRequestKey, setLoadedRequestKey] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [suspensionTarget, setSuspensionTarget] =
    useState<AdminUserListItem | null>(null);
  const [reactivationTarget, setReactivationTarget] =
    useState<AdminUserListItem | null>(null);
  const [isMutating, setIsMutating] = useState(false);
  const [actionError, setActionError] = useState("");
  const requestKey = JSON.stringify([
    fromDate,
    limit,
    page,
    reloadKey,
    role,
    search,
    status,
    suspensionStatus,
    toDate,
  ]);
  const isLoading = loadedRequestKey !== requestKey;

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 350);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    let active = true;
    adminUserApi
      .list({
        page,
        limit,
        search: search || undefined,
        status:
          status === "ACTIVE" || status === "SUSPENDED" ? status : undefined,
        role: role || undefined,
        suspensionStatus:
          suspensionStatus === "CURRENTLY_SUSPENDED" ||
          suspensionStatus === "PREVIOUSLY_SUSPENDED" ||
          suspensionStatus === "NEVER_SUSPENDED"
            ? suspensionStatus
            : undefined,
        fromDate: fromDate || undefined,
        toDate: toDate || undefined,
      })
      .then((response) => {
        if (active) {
          setResult(response);
          setError("");
        }
      })
      .catch((loadError: unknown) => {
        if (active) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Unable to load users.",
          );
        }
      })
      .finally(() => {
        if (active) setLoadedRequestKey(requestKey);
      });
    return () => {
      active = false;
    };
  }, [
    fromDate,
    limit,
    page,
    reloadKey,
    role,
    requestKey,
    search,
    status,
    suspensionStatus,
    toDate,
  ]);

  function changeDatePreset(value: DatePreset) {
    setDatePreset(value);
    if (value !== "CUSTOM") {
      const range = getDateRange(value);
      setFromDate(range.fromDate);
      setToDate(range.toDate);
    }
    setPage(1);
  }

  function resetFilters() {
    setSearchInput("");
    setSearch("");
    setStatus("");
    setRole("");
    setSuspensionStatus("");
    setDatePreset("ALL");
    setFromDate("");
    setToDate("");
    setPage(1);
  }

  async function submitSuspension(input: {
    durationValue: number;
    durationUnit: SuspensionDurationUnit;
    reason?: string;
  }) {
    if (!suspensionTarget || isMutating) return;
    setIsMutating(true);
    setActionError("");
    try {
      await adminUserApi.suspend(suspensionTarget.id, input);
      setSuspensionTarget(null);
      setNotice(`${suspensionTarget.name} was suspended.`);
      setReloadKey((key) => key + 1);
    } catch (actionFailure) {
      setActionError(
        actionFailure instanceof Error
          ? actionFailure.message
          : "Unable to suspend this user.",
      );
    } finally {
      setIsMutating(false);
    }
  }

  async function confirmReactivation() {
    if (!reactivationTarget || isMutating) return;
    setIsMutating(true);
    setActionError("");
    try {
      await adminUserApi.reactivate(reactivationTarget.id);
      setNotice(`${reactivationTarget.name} has access again.`);
      setReactivationTarget(null);
      setReloadKey((key) => key + 1);
    } catch (actionFailure) {
      setActionError(
        actionFailure instanceof Error
          ? actionFailure.message
          : "Unable to reactivate this user.",
      );
    } finally {
      setIsMutating(false);
    }
  }

  const statistics = result?.statistics;

  return (
    <div className="space-y-6">
      <header>
        <p className="text-sm font-semibold text-[#006B5D] dark:text-[#2DD4BF]">
          Administration · Accounts
        </p>
        <h1 className="mt-1 text-2xl font-bold text-[#0B1F33] dark:text-[#E6EDF5] sm:text-3xl">
          User Management
        </h1>
        <p className="mt-2 text-sm text-[#5B6B7C] dark:text-[#9FB0C3]">
          Manage registered users, monitor account status, and control account
          access.
        </p>
      </header>

      <section
        aria-label="User statistics"
        className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4"
      >
        {(
          [
            ["Total Users", statistics?.totalUsers, "group"],
            ["Active Users", statistics?.activeUsers, "check_circle"],
            ["Suspended Users", statistics?.suspendedUsers, "block"],
            [
              "Recently Registered",
              statistics?.recentlyRegisteredUsers,
              "person_add",
            ],
          ] as const
        ).map(([label, count, icon]) => (
          <div
            key={label}
            className="flex items-center justify-between rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-sm dark:border-[#223250] dark:bg-[#111C2E]"
          >
            <div>
              <p className="text-sm text-[#5B6B7C] dark:text-[#9FB0C3]">
                {label}
              </p>
              <p className="mt-1 text-2xl font-bold text-[#0B1F33] dark:text-[#E6EDF5]">
                {count ?? "—"}
              </p>
            </div>
            <Icon name={icon} className="text-2xl text-[#0F9D8A]" />
          </div>
        ))}
      </section>

      {notice && (
        <p
          role="status"
          className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-200"
        >
          {notice}
        </p>
      )}

      <section
        aria-label="User filters"
        className="grid gap-3 rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-sm dark:border-[#223250] dark:bg-[#111C2E] sm:grid-cols-2 xl:grid-cols-6"
      >
        <label className="sm:col-span-2">
          <span className="mb-1 block text-xs font-semibold text-[#5B6B7C] dark:text-[#9FB0C3]">
            Search users
          </span>
          <input
            className={inputClassName}
            type="search"
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Name, email, or phone"
          />
        </label>
        <label>
          <span className="mb-1 block text-xs font-semibold text-[#5B6B7C] dark:text-[#9FB0C3]">
            Account status
          </span>
          <select
            className={inputClassName}
            value={status}
            onChange={(event) => {
              setStatus(event.target.value);
              setPage(1);
            }}
          >
            <option value="">All statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="SUSPENDED">Suspended</option>
          </select>
        </label>
        <label>
          <span className="mb-1 block text-xs font-semibold text-[#5B6B7C] dark:text-[#9FB0C3]">
            Role
          </span>
          <select
            className={inputClassName}
            value={role}
            onChange={(event) => {
              setRole(event.target.value as AdminUserRole | "");
              setPage(1);
            }}
          >
            <option value="">All roles</option>
            <option value="PASSENGER">Passenger</option>
            <option value="DRIVER">Driver</option>
            <option value="ADMIN">Admin</option>
          </select>
        </label>
        <label>
          <span className="mb-1 block text-xs font-semibold text-[#5B6B7C] dark:text-[#9FB0C3]">
            Suspension history
          </span>
          <select
            className={inputClassName}
            value={suspensionStatus}
            onChange={(event) => {
              setSuspensionStatus(event.target.value);
              setPage(1);
            }}
          >
            <option value="">All</option>
            <option value="CURRENTLY_SUSPENDED">Currently suspended</option>
            <option value="PREVIOUSLY_SUSPENDED">Previously suspended</option>
            <option value="NEVER_SUSPENDED">Never suspended</option>
          </select>
        </label>
        <label>
          <span className="mb-1 block text-xs font-semibold text-[#5B6B7C] dark:text-[#9FB0C3]">
            Registration date
          </span>
          <select
            className={inputClassName}
            value={datePreset}
            onChange={(event) =>
              changeDatePreset(event.target.value as DatePreset)
            }
          >
            <option value="ALL">All time</option>
            <option value="TODAY">Today</option>
            <option value="LAST_7_DAYS">Last 7 days</option>
            <option value="LAST_30_DAYS">Last 30 days</option>
            <option value="CUSTOM">Custom range</option>
          </select>
        </label>
        {datePreset === "CUSTOM" && (
          <>
            <label>
              <span className="mb-1 block text-xs font-semibold text-[#5B6B7C] dark:text-[#9FB0C3]">
                Registered from
              </span>
              <input
                className={inputClassName}
                type="date"
                value={fromDate}
                onChange={(event) => {
                  setFromDate(event.target.value);
                  setPage(1);
                }}
              />
            </label>
            <label>
              <span className="mb-1 block text-xs font-semibold text-[#5B6B7C] dark:text-[#9FB0C3]">
                Registered to
              </span>
              <input
                className={inputClassName}
                type="date"
                value={toDate}
                onChange={(event) => {
                  setToDate(event.target.value);
                  setPage(1);
                }}
              />
            </label>
          </>
        )}
        <div className="flex items-end">
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-[#CBD5E1] px-3 text-sm font-semibold text-[#0B1F33] hover:bg-[#F7FAFC] dark:border-[#31445F] dark:text-[#E6EDF5] dark:hover:bg-[#162338]"
          >
            <Icon name="filter_alt_off" />
            Reset filters
          </button>
        </div>
      </section>

      {error && (
        <section
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200"
        >
          <p>{error}</p>
          <button
            type="button"
            onClick={() => setReloadKey((key) => key + 1)}
            className="font-semibold underline"
          >
            Retry
          </button>
        </section>
      )}

      <section className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white shadow-sm dark:border-[#223250] dark:bg-[#111C2E]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] px-4 py-4 dark:border-[#223250] sm:px-5">
          <h2 className="font-semibold text-[#0B1F33] dark:text-[#E6EDF5]">
            Registered users
          </h2>
          <div className="flex items-center gap-3">
            <span className="text-sm text-[#5B6B7C] dark:text-[#9FB0C3]">
              {result?.pagination.total ?? 0} records
            </span>
            <label className="flex items-center gap-2 text-xs text-[#5B6B7C] dark:text-[#9FB0C3]">
              Rows
              <select
                className="min-h-9 rounded-lg border border-[#CBD5E1] bg-white px-2 text-sm text-[#0B1F33] dark:border-[#31445F] dark:bg-[#111C2E] dark:text-[#E6EDF5]"
                value={limit}
                onChange={(event) => {
                  setLimit(Number(event.target.value));
                  setPage(1);
                }}
              >
                {[10, 20, 50].map((size) => (
                  <option key={size} value={size}>
                    {size}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>

        {isLoading ? (
          <div
            role="status"
            className="flex min-h-48 items-center justify-center gap-2 text-sm text-[#5B6B7C] dark:text-[#9FB0C3]"
          >
            <Icon name="progress_activity" className="animate-spin text-xl" />
            Loading users...
          </div>
        ) : result?.users.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1050px] text-left text-sm">
              <thead className="bg-[#F7FAFC] text-xs uppercase tracking-wide text-[#5B6B7C] dark:bg-[#162338] dark:text-[#9FB0C3]">
                <tr>
                  <th scope="col" className="px-5 py-3">
                    User
                  </th>
                  <th scope="col" className="px-5 py-3">
                    Email
                  </th>
                  <th scope="col" className="px-5 py-3">
                    Phone
                  </th>
                  <th scope="col" className="px-5 py-3">
                    Role
                  </th>
                  <th scope="col" className="px-5 py-3">
                    Joined
                  </th>
                  <th scope="col" className="px-5 py-3">
                    Status
                  </th>
                  <th scope="col" className="px-5 py-3">
                    Suspension
                  </th>
                  <th scope="col" className="px-5 py-3">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0] dark:divide-[#223250]">
                {result.users.map((user) => (
                  <tr
                    key={user.id}
                    className="text-[#0B1F33] hover:bg-[#F7FAFC] dark:text-[#E6EDF5] dark:hover:bg-[#162338]"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <UserAvatar user={user} />
                        <span className="font-semibold">{user.name}</span>
                      </div>
                    </td>
                    <td className="px-5 py-4">{user.email}</td>
                    <td className="px-5 py-4">{user.phone ?? "—"}</td>
                    <td className="px-5 py-4">
                      <div className="flex flex-wrap gap-1">
                        {user.roles.map((userRole) => (
                          <span
                            key={userRole}
                            className="rounded-full bg-slate-100 px-2 py-1 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                          >
                            {userRole.charAt(0) +
                              userRole.slice(1).toLowerCase()}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-5 py-4">{formatDate(user.created_at)}</td>
                    <td className="px-5 py-4">
                      <UserStatusBadge status={user.status} />
                    </td>
                    <td className="px-5 py-4">
                      {user.status === "SUSPENDED"
                        ? formatDate(user.suspension_until, true)
                        : "—"}
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <Link
                          to={`/admin/users/${user.id}`}
                          className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-[#CBD5E1] px-3 text-xs font-semibold text-[#0B1F33] hover:border-[#0F9D8A] dark:border-[#31445F] dark:text-[#E6EDF5]"
                        >
                          View details
                        </Link>
                        {user.status === "ACTIVE" &&
                        !user.roles.includes("ADMIN") ? (
                          <button
                            type="button"
                            onClick={() => {
                              setActionError("");
                              setSuspensionTarget(user);
                            }}
                            className="inline-flex min-h-9 items-center gap-1 rounded-lg bg-amber-600 px-3 text-xs font-semibold text-white hover:bg-amber-700"
                          >
                            Suspend
                          </button>
                        ) : user.status === "SUSPENDED" ? (
                          <button
                            type="button"
                            onClick={() => {
                              setActionError("");
                              setReactivationTarget(user);
                            }}
                            className="inline-flex min-h-9 items-center gap-1 rounded-lg bg-[#0F9D8A] px-3 text-xs font-semibold text-white hover:bg-[#087E70]"
                          >
                            Reactivate
                          </button>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="px-4 py-12 text-center">
            <Icon name="person_search" className="text-3xl text-[#8291A0]" />
            <p className="mt-2 font-semibold text-[#0B1F33] dark:text-[#E6EDF5]">
              No users found
            </p>
            <p className="mt-1 text-sm text-[#5B6B7C] dark:text-[#9FB0C3]">
              Try changing your search or filters.
            </p>
          </div>
        )}
      </section>

      {result && (
        <AdminPaginationControls
          page={result.pagination.page}
          totalPages={result.pagination.totalPages}
          total={result.pagination.total}
          onPageChange={setPage}
        />
      )}

      {suspensionTarget && (
        <UserSuspensionDialog
          userName={suspensionTarget.name}
          isSubmitting={isMutating}
          error={actionError}
          onCancel={() => {
            if (!isMutating) setSuspensionTarget(null);
          }}
          onConfirm={(input) => void submitSuspension(input)}
        />
      )}

      {reactivationTarget && (
        <UserActionConfirmDialog
          title={`Reactivate ${reactivationTarget.name}?`}
          message="This account will regain access to RideMate immediately. Previous suspension history will be preserved."
          confirmLabel="Reactivate account"
          isSubmitting={isMutating}
          error={actionError}
          onCancel={() => {
            if (!isMutating) setReactivationTarget(null);
          }}
          onConfirm={() => void confirmReactivation()}
        />
      )}
    </div>
  );
}
