import type { AdminUserStatus } from "../../types/adminUser.types";

export default function UserStatusBadge({
  status,
}: {
  status: AdminUserStatus;
}) {
  const isSuspended = status === "SUSPENDED";
  const label =
    status === "ACTIVE"
      ? "Active"
      : status === "SUSPENDED"
        ? "Suspended"
        : "Deleted";

  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
        isSuspended
          ? "bg-amber-100 text-amber-900 dark:bg-amber-950/50 dark:text-amber-200"
          : status === "ACTIVE"
            ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200"
            : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
      }`}
    >
      {label}
    </span>
  );
}
