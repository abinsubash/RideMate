import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Icon from "../../../components/ui/Icon";
import AdminPaginationControls from "../components/AdminPaginationControls";
import AdminVerificationFilters from "../components/AdminVerificationFilters";
import AdminVerificationStatusBadge from "../components/AdminVerificationStatusBadge";
import { adminVehicleApi } from "../api/adminVehicle.api";
import type { AdminVehicleListResult } from "../api/adminVehicle.api";
import type { AdminVehicleListItem } from "../types/adminVehicle.types";

const pageSize = 20;

function getStatusFilter(value: string) {
  if (value === "PENDING" || value === "APPROVED" || value === "REJECTED") {
    return value;
  }
  return undefined;
}

function getVehicleTypeFilter(value: string) {
  if (value === "BIKE" || value === "AUTO" || value === "CAR") return value;
  return undefined;
}

function getOwnershipTypeFilter(value: string) {
  if (value === "OWN" || value === "RENTAL") return value;
  return undefined;
}

function formatDate(value: string) {
  return new Date(value).toLocaleDateString();
}

export default function VehicleVerificationPage() {
  const [result, setResult] = useState<AdminVehicleListResult | null>(null);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [vehicleType, setVehicleType] = useState("");
  const [ownershipType, setOwnershipType] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    let active = true;
    adminVehicleApi
      .list({
        page,
        limit: pageSize,
        search: search || undefined,
        status: getStatusFilter(status),
        vehicleType: getVehicleTypeFilter(vehicleType),
        ownershipType: getOwnershipTypeFilter(ownershipType),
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
              : "Unable to load vehicle submissions.",
          );
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [
    fromDate,
    ownershipType,
    page,
    reloadKey,
    search,
    status,
    toDate,
    vehicleType,
  ]);

  const updateStatus = (value: string) => {
    setIsLoading(true);
    setStatus(value);
    setPage(1);
  };
  const updatePage = (value: number) => {
    setIsLoading(true);
    setPage(value);
  };
  const stats = result?.statusCounts ?? {
    PENDING: 0,
    APPROVED: 0,
    REJECTED: 0,
  };

  return (
    <div className="space-y-6">
      <header>
        <p className="text-sm font-semibold text-[#006B5D] dark:text-[#2DD4BF]">
          Administration · Verification
        </p>
        <h1 className="mt-1 text-2xl font-bold text-[#0B1F33] dark:text-[#E6EDF5] sm:text-3xl">
          Vehicle verification
        </h1>
        <p className="mt-2 text-sm text-[#5B6B7C] dark:text-[#9FB0C3]">
          Review submitted vehicles independently. Open any vehicle in its
          driver’s shared review page.
        </p>
      </header>

      <section
        aria-label="Vehicle submission status counts"
        className="grid gap-3 sm:grid-cols-3"
      >
        {(
          [
            ["PENDING", "Pending review", "schedule"],
            ["APPROVED", "Approved", "verified"],
            ["REJECTED", "Rejected", "error"],
          ] as const
        ).map(([key, label, icon]) => (
          <button
            type="button"
            key={key}
            onClick={() => updateStatus(status === key ? "" : key)}
            aria-pressed={status === key}
            className={`flex items-center justify-between rounded-xl border bg-white p-4 text-left shadow-sm transition-colors dark:bg-[#111C2E] ${
              status === key
                ? "border-[#0F9D8A] ring-2 ring-[#0F9D8A]/20"
                : "border-[#E2E8F0] dark:border-[#223250]"
            }`}
          >
            <span>
              <span className="block text-sm text-[#5B6B7C] dark:text-[#9FB0C3]">
                {label}
              </span>
              <span className="mt-1 block text-2xl font-bold text-[#0B1F33] dark:text-[#E6EDF5]">
                {stats[key]}
              </span>
            </span>
            <Icon name={icon} className="text-2xl text-[#0F9D8A]" />
          </button>
        ))}
      </section>

      <AdminVerificationFilters
        search={searchInput}
        onSearchChange={(value) => {
          setIsLoading(true);
          setSearchInput(value);
        }}
        status={status}
        onStatusChange={updateStatus}
        fromDate={fromDate}
        onFromDateChange={(value) => {
          setIsLoading(true);
          setFromDate(value);
          setPage(1);
        }}
        toDate={toDate}
        onToDateChange={(value) => {
          setIsLoading(true);
          setToDate(value);
          setPage(1);
        }}
        vehicleType={vehicleType}
        onVehicleTypeChange={(value) => {
          setIsLoading(true);
          setVehicleType(value);
          setPage(1);
        }}
        ownershipType={ownershipType}
        onOwnershipTypeChange={(value) => {
          setIsLoading(true);
          setOwnershipType(value);
          setPage(1);
        }}
      />

      {error && (
        <section
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200"
        >
          <p>{error}</p>
          <button
            type="button"
            onClick={() => {
              setIsLoading(true);
              setReloadKey((key) => key + 1);
            }}
            className="font-semibold underline"
          >
            Retry
          </button>
        </section>
      )}

      <section className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white shadow-sm dark:border-[#223250] dark:bg-[#111C2E]">
        <div className="flex items-center justify-between gap-3 border-b border-[#E2E8F0] px-4 py-4 dark:border-[#223250] sm:px-5">
          <h2 className="font-semibold text-[#0B1F33] dark:text-[#E6EDF5]">
            Submitted vehicles
          </h2>
          <span className="text-sm text-[#5B6B7C] dark:text-[#9FB0C3]">
            {result?.pagination.total ?? 0} records
          </span>
        </div>
        {isLoading ? (
          <div
            role="status"
            className="flex min-h-48 items-center justify-center gap-2 text-sm text-[#5B6B7C] dark:text-[#9FB0C3]"
          >
            <Icon name="progress_activity" className="animate-spin text-xl" />
            Loading vehicle submissions...
          </div>
        ) : result?.items.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1000px] text-left text-sm">
              <thead className="bg-[#F7FAFC] text-xs uppercase tracking-wide text-[#5B6B7C] dark:bg-[#162338] dark:text-[#9FB0C3]">
                <tr>
                  <th scope="col" className="px-5 py-3">
                    Vehicle
                  </th>
                  <th scope="col" className="px-5 py-3">
                    Driver
                  </th>
                  <th scope="col" className="px-5 py-3">
                    Ownership
                  </th>
                  <th scope="col" className="px-5 py-3">
                    Submitted
                  </th>
                  <th scope="col" className="px-5 py-3">
                    Status
                  </th>
                  <th scope="col" className="px-5 py-3">
                    <span className="sr-only">Open</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0] dark:divide-[#223250]">
                {result.items.map((vehicle: AdminVehicleListItem) => (
                  <tr
                    key={vehicle.id}
                    className="text-[#0B1F33] hover:bg-[#F7FAFC] dark:text-[#E6EDF5] dark:hover:bg-[#162338]"
                  >
                    <td className="px-5 py-4">
                      <p className="font-semibold">
                        {vehicle.make ?? "Vehicle"} {vehicle.model ?? ""}
                      </p>
                      <p className="mt-1 text-xs text-[#5B6B7C] dark:text-[#9FB0C3]">
                        {vehicle.registration_number ??
                          "Registration unavailable"}{" "}
                        · {vehicle.type ?? "Type unavailable"}
                      </p>
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-semibold">
                        {vehicle.driver.name ?? "Profile unavailable"}
                      </p>
                      <p className="mt-1 text-xs text-[#5B6B7C] dark:text-[#9FB0C3]">
                        {vehicle.driver.email ?? vehicle.user_id}
                      </p>
                      <p className="mt-1 text-xs text-[#5B6B7C] dark:text-[#9FB0C3]">
                        Licence: {vehicle.driver.licence_status ?? "Unknown"}
                      </p>
                    </td>
                    <td className="px-5 py-4">
                      {vehicle.ownership_type === "RENTAL" ? "Rental" : "Owned"}
                    </td>
                    <td className="px-5 py-4">
                      {formatDate(vehicle.submitted_at)}
                    </td>
                    <td className="px-5 py-4">
                      <AdminVerificationStatusBadge status={vehicle.status} />
                    </td>
                    <td className="px-5 py-4 text-right">
                      {vehicle.driver.driver_application_id ? (
                        <Link
                          to={`/admin/drivers/${vehicle.driver.driver_application_id}?vehicleId=${vehicle.id}`}
                          className="inline-flex min-h-9 items-center gap-1 rounded-lg bg-[#0F9D8A] px-3 text-xs font-semibold text-white hover:bg-[#087E70]"
                        >
                          Review
                          <Icon name="arrow_forward" />
                        </Link>
                      ) : (
                        <span className="text-xs text-[#8291A0]">
                          Driver profile unavailable
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="px-4 py-12 text-center">
            <Icon name="search_off" className="text-3xl text-[#8291A0]" />
            <p className="mt-2 font-semibold text-[#0B1F33] dark:text-[#E6EDF5]">
              No vehicle submissions found
            </p>
            <p className="mt-1 text-sm text-[#5B6B7C] dark:text-[#9FB0C3]">
              Try changing the search text or filters.
            </p>
          </div>
        )}
      </section>

      {result && (
        <AdminPaginationControls
          page={result.pagination.page}
          totalPages={result.pagination.totalPages ?? 1}
          total={result.pagination.total}
          onPageChange={updatePage}
        />
      )}
    </div>
  );
}
