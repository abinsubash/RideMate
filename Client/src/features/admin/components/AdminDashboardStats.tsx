import type { AdminDashboardMetrics } from "../types/admin.types";
import Icon from "../../../components/ui/Icon";

interface AdminDashboardStatsProps {
  metrics: AdminDashboardMetrics;
}

const unavailableMetrics = [
  { label: "Total users", icon: "group" },
  { label: "Total rides", icon: "route" },
  { label: "Platform revenue", icon: "payments" },
  { label: "Platform commissions", icon: "account_balance_wallet" },
  { label: "Outstanding penalties", icon: "gavel" },
];

export default function AdminDashboardStats({
  metrics,
}: AdminDashboardStatsProps) {
  const connectedMetrics = [
    {
      label: "Approved driver applications",
      value: metrics.approvedDrivers,
      icon: "verified_user",
    },
    {
      label: "Pending driver applications",
      value: metrics.pendingDriverApplications,
      icon: "pending_actions",
    },
    {
      label: "Total vehicles",
      value: metrics.totalVehicles,
      icon: "directions_car",
    },
  ];

  return (
    <section aria-label="Platform overview statistics">
      <div className="mb-4">
        <h2 className="text-lg font-bold text-[#0B1F33] dark:text-[#E6EDF5]">
          Platform overview
        </h2>
        <p className="mt-1 text-sm text-[#5B6B7C] dark:text-[#9FB0C3]">
          Counts are loaded from existing admin review endpoints.
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {connectedMetrics.map((metric) => (
          <article
            key={metric.label}
            className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-sm dark:border-[#223250] dark:bg-[#111C2E]"
          >
            <div className="flex items-start justify-between gap-3">
              <p className="text-sm font-medium text-[#5B6B7C] dark:text-[#9FB0C3]">
                {metric.label}
              </p>
              <Icon
                name={metric.icon}
                className="text-xl text-[#0F9D8A] dark:text-[#2DD4BF]"
              />
            </div>
            <p className="mt-4 text-3xl font-bold tabular-nums text-[#0B1F33] dark:text-[#E6EDF5]">
              {metric.value.toLocaleString()}
            </p>
            <p className="mt-1 text-xs text-[#5B6B7C] dark:text-[#9FB0C3]">
              Live count from RideMate
            </p>
          </article>
        ))}
        {unavailableMetrics.map((metric) => (
          <article
            key={metric.label}
            className="rounded-xl border border-dashed border-[#D8E5E1] bg-white p-5 dark:border-[#223250] dark:bg-[#111C2E]"
          >
            <div className="flex items-start justify-between gap-3">
              <p className="text-sm font-medium text-[#5B6B7C] dark:text-[#9FB0C3]">
                {metric.label}
              </p>
              <Icon
                name={metric.icon}
                className="text-xl text-[#8291A0] dark:text-[#70849A]"
              />
            </div>
            <p className="mt-4 text-sm font-semibold text-[#5B6B7C] dark:text-[#9FB0C3]">
              Analytics will be available soon
            </p>
            <p className="mt-1 text-xs text-[#8291A0] dark:text-[#70849A]">
              No backend metric is available yet.
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}
