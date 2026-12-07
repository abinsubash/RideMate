import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Icon from "../../../components/ui/Icon";
import AdminPaginationControls from "../components/AdminPaginationControls";
import UserActionConfirmDialog from "../components/users/UserActionConfirmDialog";
import UserStatusBadge from "../components/users/UserStatusBadge";
import UserSuspensionDialog from "../components/users/UserSuspensionDialog";
import { adminUserApi } from "../api/adminUser.api";
import type {
  AdminUserDetails,
  AdminUserSuspensionHistoryItem,
} from "../types/adminUser.types";
import type { SuspensionDurationUnit } from "../types/adminUser.types";

const historyPageSize = 10;

function formatDate(value: string | null | undefined, includeTime = false) {
  if (!value) return "—";
  return new Date(value).toLocaleString(undefined, {
    dateStyle: "medium",
    ...(includeTime ? { timeStyle: "short" as const } : {}),
  });
}

function InfoField({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs font-medium text-[#5B6B7C] dark:text-[#9FB0C3]">
        {label}
      </dt>
      <dd className="mt-1 break-words text-sm font-medium text-[#0B1F33] dark:text-[#E6EDF5]">
        {value || "—"}
      </dd>
    </div>
  );
}

function UserHistoryStatus({ status }: { status: string }) {
  const label =
    status === "ACTIVE"
      ? "Active"
      : status === "EXPIRED"
        ? "Expired"
        : "Manually lifted";
  const className =
    status === "ACTIVE"
      ? "bg-amber-100 text-amber-900 dark:bg-amber-950/50 dark:text-amber-200"
      : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300";
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${className}`}
    >
      {label}
    </span>
  );
}

export default function UserDetailsPage() {
  const { userId = "" } = useParams();
  const [user, setUser] = useState<AdminUserDetails | null>(null);
  const [history, setHistory] = useState<{
    items: AdminUserSuspensionHistoryItem[];
    pagination: { page: number; totalPages: number; total: number };
  } | null>(null);
  const [historyPage, setHistoryPage] = useState(1);
  const [loadedRequestKey, setLoadedRequestKey] = useState("");
  const [loadError, setLoadError] = useState("");
  const [notice, setNotice] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [isMutating, setIsMutating] = useState(false);
  const [actionError, setActionError] = useState("");
  const [isSuspending, setIsSuspending] = useState(false);
  const [isReactivating, setIsReactivating] = useState(false);
  const requestKey = JSON.stringify([historyPage, reloadKey, userId]);
  const isLoading = loadedRequestKey !== requestKey;

  useEffect(() => {
    let active = true;
    Promise.all([
      adminUserApi.get(userId),
      adminUserApi.getSuspensionHistory(userId, historyPage, historyPageSize),
    ])
      .then(([details, suspensionHistory]) => {
        if (active) {
          setUser(details);
          setHistory(suspensionHistory);
          setLoadError("");
        }
      })
      .catch((loadFailure: unknown) => {
        if (active) {
          setLoadError(
            loadFailure instanceof Error
              ? loadFailure.message
              : "Unable to load this user.",
          );
        }
      })
      .finally(() => {
        if (active) setLoadedRequestKey(requestKey);
      });
    return () => {
      active = false;
    };
  }, [historyPage, reloadKey, requestKey, userId]);

  async function submitSuspension(input: {
    durationValue: number;
    durationUnit: SuspensionDurationUnit;
    reason?: string;
  }) {
    if (!user || isMutating) return;
    setIsMutating(true);
    setActionError("");
    try {
      await adminUserApi.suspend(user.profile.id, input);
      setIsSuspending(false);
      setNotice("The account was suspended successfully.");
      setReloadKey((key) => key + 1);
    } catch (failure) {
      setActionError(
        failure instanceof Error
          ? failure.message
          : "Unable to suspend this user.",
      );
    } finally {
      setIsMutating(false);
    }
  }

  async function confirmReactivation() {
    if (!user || isMutating) return;
    setIsMutating(true);
    setActionError("");
    try {
      await adminUserApi.reactivate(user.profile.id);
      setIsReactivating(false);
      setNotice(
        "The account is active again. Suspension history was retained.",
      );
      setReloadKey((key) => key + 1);
    } catch (failure) {
      setActionError(
        failure instanceof Error
          ? failure.message
          : "Unable to reactivate this user.",
      );
    } finally {
      setIsMutating(false);
    }
  }

  return (
    <div className="space-y-6">
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm">
        <Link
          to="/admin/users"
          className="font-medium text-[#006B5D] hover:underline dark:text-[#2DD4BF]"
        >
          User Management
        </Link>
        <Icon name="chevron_right" className="text-[#8291A0]" />
        <span className="text-[#5B6B7C] dark:text-[#9FB0C3]">User details</span>
      </nav>

      {notice && (
        <p
          role="status"
          className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-200"
        >
          {notice}
        </p>
      )}

      {loadError && (
        <section
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200"
        >
          <p>{loadError}</p>
          <button
            type="button"
            onClick={() => setReloadKey((key) => key + 1)}
            className="font-semibold underline"
          >
            Retry
          </button>
        </section>
      )}

      {isLoading ? (
        <div
          role="status"
          className="flex min-h-64 items-center justify-center gap-2 rounded-xl border border-[#E2E8F0] bg-white text-sm text-[#5B6B7C] dark:border-[#223250] dark:bg-[#111C2E] dark:text-[#9FB0C3]"
        >
          <Icon name="progress_activity" className="animate-spin text-xl" />
          Loading user details...
        </div>
      ) : user ? (
        <>
          <header className="flex flex-col justify-between gap-4 rounded-xl bg-[#0B1F33] p-5 text-white sm:flex-row sm:items-center sm:p-7">
            <div className="flex items-center gap-4">
              {user.profile.avatar_url ? (
                <img
                  src={user.profile.avatar_url}
                  alt=""
                  className="size-16 rounded-full border-2 border-white/40 object-cover"
                />
              ) : (
                <span className="flex size-16 items-center justify-center rounded-full bg-white/10 text-2xl font-bold">
                  {user.profile.name.trim().slice(0, 1).toUpperCase() || "?"}
                </span>
              )}
              <div>
                <p className="text-sm font-medium text-[#B9DAD4]">
                  User account
                </p>
                <h1 className="mt-1 text-2xl font-bold">{user.profile.name}</h1>
                <p className="mt-1 text-sm text-[#D4E1EA]">
                  {user.profile.email}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <UserStatusBadge status={user.account.status} />
              {user.account.status === "ACTIVE" &&
              !user.account.roles.includes("ADMIN") ? (
                <button
                  type="button"
                  onClick={() => {
                    setActionError("");
                    setIsSuspending(true);
                  }}
                  className="inline-flex min-h-10 items-center gap-2 rounded-full bg-amber-500 px-4 text-sm font-semibold text-[#0B1F33] hover:bg-amber-400"
                >
                  <Icon name="block" />
                  Suspend account
                </button>
              ) : user.account.status === "SUSPENDED" ? (
                <button
                  type="button"
                  onClick={() => {
                    setActionError("");
                    setIsReactivating(true);
                  }}
                  className="inline-flex min-h-10 items-center gap-2 rounded-full bg-[#0F9D8A] px-4 text-sm font-semibold text-white hover:bg-[#087E70]"
                >
                  <Icon name="lock_open" />
                  Reactivate account
                </button>
              ) : null}
            </div>
          </header>

          <div className="grid gap-5 xl:grid-cols-2">
            <section className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-sm dark:border-[#223250] dark:bg-[#111C2E]">
              <h2 className="text-lg font-bold text-[#0B1F33] dark:text-[#E6EDF5]">
                Profile Information
              </h2>
              <dl className="mt-4 grid gap-4 sm:grid-cols-2">
                <InfoField label="Full name" value={user.profile.name} />
                <InfoField label="Email" value={user.profile.email} />
                <InfoField label="Phone" value={user.profile.phone ?? "—"} />
                <InfoField label="User ID" value={user.profile.id} />
              </dl>
            </section>

            <section className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-sm dark:border-[#223250] dark:bg-[#111C2E]">
              <h2 className="text-lg font-bold text-[#0B1F33] dark:text-[#E6EDF5]">
                Account Information
              </h2>
              <dl className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <dt className="text-xs font-medium text-[#5B6B7C] dark:text-[#9FB0C3]">
                    Account status
                  </dt>
                  <dd className="mt-1">
                    <UserStatusBadge status={user.account.status} />
                  </dd>
                </div>
                <InfoField
                  label="Current role"
                  value={
                    user.account.current_role === "DRIVER"
                      ? "Driver"
                      : "Passenger"
                  }
                />
                <InfoField
                  label="Email verified"
                  value={user.account.email_verified ? "Yes" : "No"}
                />
                <InfoField
                  label="Phone verified"
                  value={user.account.phone_verified ? "Yes" : "No"}
                />
                <InfoField
                  label="Account created"
                  value={formatDate(user.account.created_at, true)}
                />
                <InfoField
                  label="Last updated"
                  value={formatDate(user.account.updated_at, true)}
                />
              </dl>
            </section>
          </div>

          <section className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-sm dark:border-[#223250] dark:bg-[#111C2E]">
            <h2 className="text-lg font-bold text-[#0B1F33] dark:text-[#E6EDF5]">
              Role Information
            </h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {user.account.roles.map((role) => (
                <span
                  key={role}
                  className="rounded-full bg-[#E6F4EF] px-3 py-1.5 text-sm font-semibold text-[#006B5D] dark:bg-[#13353A] dark:text-[#2DD4BF]"
                >
                  {role.charAt(0) + role.slice(1).toLowerCase()}
                </span>
              ))}
            </div>
          </section>

          <section className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-sm dark:border-[#223250] dark:bg-[#111C2E]">
            <h2 className="text-lg font-bold text-[#0B1F33] dark:text-[#E6EDF5]">
              Current Suspension
            </h2>
            {user.current_suspension ? (
              <>
                <p className="mt-2 text-sm text-[#5B6B7C] dark:text-[#9FB0C3]">
                  This account is currently suspended. Access will resume when
                  the suspension expires or an admin reactivates the account.
                </p>
                <dl className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                  <InfoField
                    label="Suspended at"
                    value={formatDate(
                      user.current_suspension.suspended_at,
                      true,
                    )}
                  />
                  <InfoField
                    label="Suspension expires"
                    value={formatDate(
                      user.current_suspension.suspension_until,
                      true,
                    )}
                  />
                  <InfoField
                    label="Suspended by"
                    value={user.current_suspension.suspended_by?.name ?? "—"}
                  />
                  <InfoField
                    label="Reason"
                    value={
                      user.current_suspension.reason ?? "No reason provided"
                    }
                  />
                </dl>
              </>
            ) : (
              <p className="mt-2 text-sm text-[#5B6B7C] dark:text-[#9FB0C3]">
                This user does not have an active suspension.
              </p>
            )}
          </section>

          <section className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white shadow-sm dark:border-[#223250] dark:bg-[#111C2E]">
            <div className="flex items-center justify-between gap-3 border-b border-[#E2E8F0] px-5 py-4 dark:border-[#223250]">
              <div>
                <h2 className="text-lg font-bold text-[#0B1F33] dark:text-[#E6EDF5]">
                  Suspension History
                </h2>
                <p className="mt-1 text-sm text-[#5B6B7C] dark:text-[#9FB0C3]">
                  Recorded suspension and reactivation events for this user.
                </p>
              </div>
              <span className="text-sm text-[#5B6B7C] dark:text-[#9FB0C3]">
                {history?.pagination.total ?? 0} records
              </span>
            </div>
            {history?.items.length ? (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[980px] text-left text-sm">
                  <thead className="bg-[#F7FAFC] text-xs uppercase tracking-wide text-[#5B6B7C] dark:bg-[#162338] dark:text-[#9FB0C3]">
                    <tr>
                      <th scope="col" className="px-5 py-3">
                        Started
                      </th>
                      <th scope="col" className="px-5 py-3">
                        Expires
                      </th>
                      <th scope="col" className="px-5 py-3">
                        Reason
                      </th>
                      <th scope="col" className="px-5 py-3">
                        Suspended by
                      </th>
                      <th scope="col" className="px-5 py-3">
                        Reactivated
                      </th>
                      <th scope="col" className="px-5 py-3">
                        Reactivated by
                      </th>
                      <th scope="col" className="px-5 py-3">
                        Outcome
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0] dark:divide-[#223250]">
                    {history.items.map((entry) => (
                      <tr key={entry.id}>
                        <td className="px-5 py-4">
                          {formatDate(entry.suspended_at, true)}
                        </td>
                        <td className="px-5 py-4">
                          {formatDate(entry.suspension_until, true)}
                        </td>
                        <td className="max-w-56 whitespace-normal px-5 py-4">
                          {entry.reason ?? "No reason provided"}
                        </td>
                        <td className="px-5 py-4">
                          {entry.suspended_by?.name ?? "Unavailable"}
                        </td>
                        <td className="px-5 py-4">
                          {formatDate(entry.reactivated_at, true)}
                        </td>
                        <td className="px-5 py-4">
                          {entry.reactivated_by?.name ?? "—"}
                        </td>
                        <td className="px-5 py-4">
                          <UserHistoryStatus status={entry.status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="px-5 py-10 text-center">
                <p className="font-semibold text-[#0B1F33] dark:text-[#E6EDF5]">
                  No suspension history
                </p>
                <p className="mt-1 text-sm text-[#5B6B7C] dark:text-[#9FB0C3]">
                  No suspension events have been recorded for this account.
                </p>
              </div>
            )}
          </section>

          {history && (
            <AdminPaginationControls
              page={history.pagination.page}
              totalPages={history.pagination.totalPages}
              total={history.pagination.total}
              onPageChange={setHistoryPage}
            />
          )}
        </>
      ) : null}

      {isSuspending && user && (
        <UserSuspensionDialog
          userName={user.profile.name}
          isSubmitting={isMutating}
          error={actionError}
          onCancel={() => {
            if (!isMutating) setIsSuspending(false);
          }}
          onConfirm={(input) => void submitSuspension(input)}
        />
      )}

      {isReactivating && user && (
        <UserActionConfirmDialog
          title={`Reactivate ${user.profile.name}?`}
          message="This account will regain access to RideMate immediately. Previous suspension history will be preserved."
          confirmLabel="Reactivate account"
          isSubmitting={isMutating}
          error={actionError}
          onCancel={() => {
            if (!isMutating) setIsReactivating(false);
          }}
          onConfirm={() => void confirmReactivation()}
        />
      )}
    </div>
  );
}
