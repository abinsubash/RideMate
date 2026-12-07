import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import AlertBanner from "../../../components/common/AlertBanner";
import Button from "../../../components/ui/Button";
import Icon from "../../../components/ui/Icon";
import { useAuth } from "../../auth/context/useAuth";
import AdminDashboardStats from "../components/AdminDashboardStats";
import AdminRecentActivity from "../components/AdminRecentActivity";
import { adminApi } from "../api/admin.api";
import type { AdminDashboardMetrics } from "../types/admin.types";

const quickActions = [
  {
    label: "Review driver applications",
    icon: "verified_user",
    to: "/admin/drivers",
  },
  {
    label: "Review vehicle submissions",
    icon: "directions_car",
    to: "/admin/vehicles",
  },
  { label: "Manage users", icon: "group", to: "/admin/users" },
  { label: "View transactions", icon: "receipt_long" },
];

export default function AdminDashboardPage() {
  const { user } = useAuth();
  const [metrics, setMetrics] = useState<AdminDashboardMetrics | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let isMounted = true;

    async function fetchMetrics() {
      setIsLoading(true);
      setError("");
      setMetrics(null);
      try {
        const dashboardMetrics = await adminApi.getDashboardMetrics();
        if (isMounted) setMetrics(dashboardMetrics);
      } catch (loadError) {
        if (isMounted) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Unable to load dashboard metrics.",
          );
        }
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    void fetchMetrics();
    return () => {
      isMounted = false;
    };
  }, [reloadKey]);

  const firstName = user?.name.trim().split(/\s+/)[0] || "Administrator";

  return (
    <div className="space-y-6">
      <section className="flex flex-col justify-between gap-4 rounded-xl bg-[#0B1F33] p-5 text-white sm:flex-row sm:items-center sm:p-7">
        <div>
          <p className="text-sm font-medium text-[#B9DAD4]">
            Secure administration workspace
          </p>
          <h1 className="mt-1 text-2xl font-bold sm:text-3xl">
            Welcome, {firstName}
          </h1>
          <p className="mt-2 text-sm text-[#D4E1EA]">
            Review RideMate operations and keep the community moving.
          </p>
        </div>
        <span className="inline-flex w-fit items-center gap-2 rounded-full bg-white/10 px-3 py-2 text-xs font-semibold text-[#E6F4EF]">
          <Icon name="admin_panel_settings" className="text-lg" />
          Administrator
        </span>
      </section>

      {error && (
        <div className="space-y-3">
          <AlertBanner
            variant="error"
            title="Dashboard data unavailable"
            message={error}
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setReloadKey((key) => key + 1)}
            className="gap-2"
          >
            <Icon name="refresh" />
            Retry
          </Button>
        </div>
      )}

      {isLoading ? (
        <div
          role="status"
          className="flex min-h-48 items-center justify-center gap-3 rounded-xl border border-[#E2E8F0] bg-white text-sm text-[#5B6B7C] dark:border-[#223250] dark:bg-[#111C2E] dark:text-[#9FB0C3]"
        >
          <Icon
            name="progress_activity"
            className="animate-spin text-xl text-[#0F9D8A]"
          />
          Loading dashboard metrics...
        </div>
      ) : metrics ? (
        <AdminDashboardStats metrics={metrics} />
      ) : null}

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.4fr)_minmax(18rem,0.8fr)]">
        <AdminRecentActivity />
        <section
          aria-labelledby="admin-quick-actions-title"
          className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-sm sm:p-6 dark:border-[#223250] dark:bg-[#111C2E]"
        >
          <h2
            id="admin-quick-actions-title"
            className="text-lg font-bold text-[#0B1F33] dark:text-[#E6EDF5]"
          >
            Quick actions
          </h2>
          <p className="mt-1 text-sm text-[#5B6B7C] dark:text-[#9FB0C3]">
            Driver and vehicle verification are ready to review.
          </p>
          <div className="mt-4 space-y-2">
            {quickActions.map((action) =>
              action.to ? (
                <Link
                  key={action.label}
                  to={action.to}
                  className="flex min-h-12 items-center justify-between gap-3 rounded-lg border border-[#E2E8F0] px-3 text-sm font-semibold text-[#0B1F33] hover:border-[#0F9D8A] hover:bg-[#F7FAFC] dark:border-[#223250] dark:text-[#E6EDF5] dark:hover:bg-[#162338]"
                >
                  <span className="flex items-center gap-3">
                    <Icon
                      name={action.icon}
                      className="text-xl text-[#0F9D8A]"
                    />
                    {action.label}
                  </span>
                  <Icon name="arrow_forward" />
                </Link>
              ) : (
                <div
                  key={action.label}
                  aria-disabled="true"
                  className="flex min-h-12 items-center justify-between gap-3 rounded-lg border border-[#E2E8F0] px-3 text-sm text-[#8291A0] dark:border-[#223250] dark:text-[#70849A]"
                >
                  <span className="flex items-center gap-3">
                    <Icon name={action.icon} className="text-xl" />
                    {action.label}
                  </span>
                  <span className="shrink-0 rounded-full bg-[#F1F5F9] px-2 py-1 text-[10px] font-semibold dark:bg-[#162338]">
                    Coming soon
                  </span>
                </div>
              ),
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
