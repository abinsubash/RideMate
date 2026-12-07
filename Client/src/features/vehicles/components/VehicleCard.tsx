import Icon from "../../../components/ui/Icon";
import { VEHICLE_TYPES } from "../data/vehicle.data";
import type { VehicleSubmission } from "../types/vehicle.types";

interface VehicleCardProps {
  vehicle: VehicleSubmission;
  onEdit: (vehicle: VehicleSubmission) => void;
  onSetAvailability: (vehicleId: string, isActive: boolean) => void;
  isUpdatingAvailability: boolean;
}

const reviewStatus = {
  draft: {
    label: "Draft",
    className:
      "bg-driver-canvas text-driver-muted dark:bg-[#162338] dark:text-[#9FB0C3]",
    icon: "edit",
  },
  pending: {
    label: "Pending review",
    className: "bg-driver-amber/15 text-driver-navy dark:text-driver-amber",
    icon: "schedule",
  },
  approved: {
    label: "Approved",
    className: "bg-success/10 text-success",
    icon: "verified",
  },
  rejected: {
    label: "Changes requested",
    className: "bg-error/10 text-error",
    icon: "error",
  },
};

export default function VehicleCard({
  vehicle,
  onEdit,
  onSetAvailability,
  isUpdatingAvailability,
}: VehicleCardProps) {
  const status = reviewStatus[vehicle.status];
  const { details } = vehicle;

  return (
    <article className="rounded-xl border border-driver-outline bg-white p-5 shadow-sm dark:border-[#223250] dark:bg-[#111C2E]">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-driver-tint text-driver-teal-deep dark:bg-[#13353A] dark:text-driver-teal">
            <Icon name="directions_car" className="text-2xl" />
          </span>
          <div className="min-w-0">
            <h3 className="font-semibold text-driver-navy dark:text-[#E6EDF5]">
              {details.make} {details.model}
            </h3>
            <p className="mt-0.5 text-sm text-driver-muted dark:text-[#9FB0C3]">
              {details.registrationNumber.toUpperCase()} · {details.colour}
            </p>
          </div>
        </div>
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${status.className}`}
          role="status"
        >
          <Icon name={status.icon} />
          {status.label}
        </span>
      </header>

      <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-driver-outline pt-4 text-sm dark:border-[#223250] sm:grid-cols-3">
        <div>
          <dt className="text-xs text-driver-muted dark:text-[#9FB0C3]">
            Vehicle type
          </dt>
          <dd className="mt-1 font-medium text-driver-navy dark:text-[#E6EDF5]">
            {VEHICLE_TYPES.find((type) => type.value === details.type)?.label ??
              details.type ??
              "Not selected"}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-driver-muted dark:text-[#9FB0C3]">
            Seats
          </dt>
          <dd className="mt-1 font-medium text-driver-navy dark:text-[#E6EDF5]">
            {details.seats || "—"}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-driver-muted dark:text-[#9FB0C3]">
            Ownership
          </dt>
          <dd className="mt-1 font-medium text-driver-navy dark:text-[#E6EDF5]">
            {details.ownership === "OWN"
              ? "Own"
              : details.ownership === "RENTAL"
                ? "Rental"
                : "Not selected"}
          </dd>
        </div>
      </dl>

      {vehicle.status === "approved" && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg bg-success/5 p-3">
          <p className="flex items-center gap-2 text-sm text-success">
            <Icon name="check_circle" />
            {vehicle.isActive
              ? "This vehicle is available for driver mode."
              : "This vehicle is approved and ready to activate."}
          </p>
          <button
            type="button"
            disabled={isUpdatingAvailability}
            onClick={() => onSetAvailability(vehicle.id, !vehicle.isActive)}
            className="min-h-9 rounded-full border border-success/30 px-4 text-xs font-semibold text-success hover:bg-success/10 disabled:opacity-60"
          >
            {isUpdatingAvailability
              ? "Updating..."
              : vehicle.isActive
                ? "Pause availability"
                : "Make available"}
          </button>
        </div>
      )}
      {vehicle.status === "rejected" && (
        <div className="mt-4 rounded-lg border border-error/20 bg-error/5 p-3">
          <p className="text-sm font-semibold text-error">Reason for changes</p>
          <p className="mt-1 text-sm text-error">
            {vehicle.rejectionReason ??
              "Please update the vehicle details or documents."}
          </p>
        </div>
      )}

      <footer className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-driver-muted dark:text-[#9FB0C3]">
          Admin review is required before this vehicle can be approved.
        </p>
        <div className="flex items-center gap-2">
          {(vehicle.status === "rejected" || vehicle.status === "draft") && (
            <button
              type="button"
              onClick={() => onEdit(vehicle)}
              className="min-h-10 rounded-full bg-driver-teal-deep px-4 text-sm font-semibold text-white hover:opacity-90 dark:bg-driver-teal dark:text-[#0B1F33]"
            >
              {vehicle.status === "draft"
                ? "Continue draft"
                : "Correct and resubmit"}
            </button>
          )}
        </div>
      </footer>
    </article>
  );
}
