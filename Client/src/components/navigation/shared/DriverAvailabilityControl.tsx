import { useState } from "react";
import type { DriverAvailability } from "../types/navigation.types";

interface DriverAvailabilityControlProps {
  availability: DriverAvailability;
  onAvailabilityChange: (availability: DriverAvailability) => Promise<void>;
  compact?: boolean;
}

export default function DriverAvailabilityControl({
  availability,
  onAvailabilityChange,
  compact = false,
}: DriverAvailabilityControlProps) {
  const [isUpdating, setIsUpdating] = useState(false);
  const [error, setError] = useState("");

  async function changeAvailability(nextAvailability: DriverAvailability) {
    if (nextAvailability === availability || isUpdating) return;
    setIsUpdating(true);
    setError("");
    try {
      await onAvailabilityChange(nextAvailability);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Could not update your availability. Please try again.",
      );
    } finally {
      setIsUpdating(false);
    }
  }

  return (
    <div
      className={
        compact ? "flex flex-col gap-2" : "flex flex-col items-end gap-1"
      }
    >
      <div
        role="group"
        aria-label="Driver availability"
        aria-busy={isUpdating}
        className="inline-flex items-center gap-1 rounded-full border border-border bg-canvas p-1"
      >
        {(["available", "offline"] as const).map((status) => {
          const selected = availability === status;
          return (
            <button
              key={status}
              type="button"
              disabled={isUpdating}
              aria-pressed={selected}
              onClick={() => changeAvailability(status)}
              className={`inline-flex min-h-8 items-center gap-1.5 rounded-full px-3 text-xs font-semibold capitalize transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-ocean disabled:cursor-wait disabled:opacity-70 ${
                selected
                  ? status === "available"
                    ? "bg-success/10 text-success"
                    : "bg-ink/5 text-ink-muted"
                  : "text-ink-muted hover:text-ink"
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  status === "available" ? "bg-success" : "bg-ink-muted"
                }`}
                aria-hidden="true"
              />
              {status}
            </button>
          );
        })}
      </div>
      {isUpdating && (
        <span className="text-[11px] text-ink-muted">Updating...</span>
      )}
      {error && (
        <p role="alert" className="max-w-56 text-right text-[11px] text-error">
          {error}
        </p>
      )}
    </div>
  );
}
