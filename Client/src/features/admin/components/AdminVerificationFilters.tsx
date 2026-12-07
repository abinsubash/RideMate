interface AdminVerificationFiltersProps {
  search: string;
  onSearchChange: (value: string) => void;
  status: string;
  onStatusChange: (value: string) => void;
  fromDate: string;
  onFromDateChange: (value: string) => void;
  toDate: string;
  onToDateChange: (value: string) => void;
  vehicleType?: string;
  onVehicleTypeChange?: (value: string) => void;
  ownershipType?: string;
  onOwnershipTypeChange?: (value: string) => void;
}

const inputClassName =
  "min-h-10 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 text-sm text-[#0B1F33] outline-none focus:border-[#0F9D8A] focus:ring-2 focus:ring-[#0F9D8A]/20 dark:border-[#31445F] dark:bg-[#111C2E] dark:text-[#E6EDF5]";

export default function AdminVerificationFilters({
  search,
  onSearchChange,
  status,
  onStatusChange,
  fromDate,
  onFromDateChange,
  toDate,
  onToDateChange,
  vehicleType,
  onVehicleTypeChange,
  ownershipType,
  onOwnershipTypeChange,
}: AdminVerificationFiltersProps) {
  return (
    <section
      aria-label="Filter verification records"
      className="grid gap-3 rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-sm dark:border-[#223250] dark:bg-[#111C2E] sm:grid-cols-2 xl:grid-cols-6"
    >
      <label className="sm:col-span-2 xl:col-span-2">
        <span className="mb-1 block text-xs font-semibold text-[#5B6B7C] dark:text-[#9FB0C3]">
          Search
        </span>
        <input
          className={inputClassName}
          type="search"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Name, email, phone, licence or vehicle"
        />
      </label>
      <label>
        <span className="mb-1 block text-xs font-semibold text-[#5B6B7C] dark:text-[#9FB0C3]">
          Status
        </span>
        <select
          className={inputClassName}
          value={status}
          onChange={(event) => onStatusChange(event.target.value)}
        >
          <option value="">All statuses</option>
          <option value="PENDING">Pending</option>
          <option value="APPROVED">Approved</option>
          <option value="REJECTED">Rejected</option>
        </select>
      </label>
      {onVehicleTypeChange && (
        <label>
          <span className="mb-1 block text-xs font-semibold text-[#5B6B7C] dark:text-[#9FB0C3]">
            Vehicle type
          </span>
          <select
            className={inputClassName}
            value={vehicleType ?? ""}
            onChange={(event) => onVehicleTypeChange(event.target.value)}
          >
            <option value="">All types</option>
            <option value="BIKE">Bike</option>
            <option value="AUTO">Auto</option>
            <option value="CAR">Car</option>
          </select>
        </label>
      )}
      {onOwnershipTypeChange && (
        <label>
          <span className="mb-1 block text-xs font-semibold text-[#5B6B7C] dark:text-[#9FB0C3]">
            Ownership
          </span>
          <select
            className={inputClassName}
            value={ownershipType ?? ""}
            onChange={(event) => onOwnershipTypeChange(event.target.value)}
          >
            <option value="">All ownership</option>
            <option value="OWN">Owned</option>
            <option value="RENTAL">Rental</option>
          </select>
        </label>
      )}
      <label>
        <span className="mb-1 block text-xs font-semibold text-[#5B6B7C] dark:text-[#9FB0C3]">
          Submitted from
        </span>
        <input
          className={inputClassName}
          type="date"
          value={fromDate}
          onChange={(event) => onFromDateChange(event.target.value)}
        />
      </label>
      <label>
        <span className="mb-1 block text-xs font-semibold text-[#5B6B7C] dark:text-[#9FB0C3]">
          Submitted to
        </span>
        <input
          className={inputClassName}
          type="date"
          value={toDate}
          onChange={(event) => onToDateChange(event.target.value)}
        />
      </label>
    </section>
  );
}
