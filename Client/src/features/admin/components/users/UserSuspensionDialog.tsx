import { useState } from "react";
import Icon from "../../../../components/ui/Icon";
import {
  MAX_SUSPENSION_DAYS,
  MAX_SUSPENSION_HOURS,
} from "../../constants/adminUser.constants";
import type { SuspensionDurationUnit } from "../../types/adminUser.types";

interface UserSuspensionDialogProps {
  userName: string;
  isSubmitting: boolean;
  error?: string;
  onCancel: () => void;
  onConfirm: (input: {
    durationValue: number;
    durationUnit: SuspensionDurationUnit;
    reason?: string;
  }) => void;
}

const durationOptions: Array<{
  label: string;
  value: number;
  unit: SuspensionDurationUnit;
}> = [
  { label: "1 Hour", value: 1, unit: "HOURS" },
  { label: "6 Hours", value: 6, unit: "HOURS" },
  { label: "12 Hours", value: 12, unit: "HOURS" },
  { label: "24 Hours", value: 24, unit: "HOURS" },
  { label: "3 Days", value: 3, unit: "DAYS" },
  { label: "7 Days", value: 7, unit: "DAYS" },
  { label: "15 Days", value: 15, unit: "DAYS" },
  { label: "30 Days", value: 30, unit: "DAYS" },
];

const inputClassName =
  "min-h-10 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 text-sm text-[#0B1F33] outline-none focus:border-[#0F9D8A] focus:ring-2 focus:ring-[#0F9D8A]/20 dark:border-[#31445F] dark:bg-[#111C2E] dark:text-[#E6EDF5]";

export default function UserSuspensionDialog({
  userName,
  isSubmitting,
  error,
  onCancel,
  onConfirm,
}: UserSuspensionDialogProps) {
  const [selectedDuration, setSelectedDuration] = useState("7:DAYS");
  const [customValue, setCustomValue] = useState("1");
  const [customUnit, setCustomUnit] = useState<SuspensionDurationUnit>("HOURS");
  const [reason, setReason] = useState("");

  const isCustom = selectedDuration === "CUSTOM";
  const selectedPreset = durationOptions.find(
    (option) => `${option.value}:${option.unit}` === selectedDuration,
  );
  const durationValue = isCustom
    ? Number(customValue)
    : (selectedPreset?.value ?? 7);
  const durationUnit = isCustom ? customUnit : (selectedPreset?.unit ?? "DAYS");
  const durationHours = durationValue * (durationUnit === "DAYS" ? 24 : 1);
  const isValidDuration =
    Number.isInteger(durationValue) &&
    durationHours > 0 &&
    durationHours <= MAX_SUSPENSION_HOURS;

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!isValidDuration || isSubmitting) return;
    onConfirm({
      durationValue,
      durationUnit,
      ...(reason.trim() ? { reason: reason.trim() } : {}),
    });
  }

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-[#0B1F33]/60 p-4">
      <form
        role="dialog"
        aria-modal="true"
        aria-labelledby="user-suspension-title"
        onSubmit={submit}
        className="w-full max-w-lg space-y-5 rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-2xl dark:border-[#223250] dark:bg-[#111C2E] sm:p-6"
      >
        <div>
          <p className="text-sm font-semibold text-[#006B5D] dark:text-[#2DD4BF]">
            Account access
          </p>
          <h2
            id="user-suspension-title"
            className="mt-1 text-xl font-bold text-[#0B1F33] dark:text-[#E6EDF5]"
          >
            Suspend {userName}
          </h2>
          <p className="mt-2 text-sm text-[#5B6B7C] dark:text-[#9FB0C3]">
            The user will be signed out and unable to use protected features
            until the suspension ends.
          </p>
        </div>

        <label className="block">
          <span className="mb-1.5 block text-sm font-semibold text-[#0B1F33] dark:text-[#E6EDF5]">
            Suspension duration
          </span>
          <select
            className={inputClassName}
            value={selectedDuration}
            onChange={(event) => setSelectedDuration(event.target.value)}
            disabled={isSubmitting}
          >
            {durationOptions.map((option) => (
              <option
                key={`${option.value}:${option.unit}`}
                value={`${option.value}:${option.unit}`}
              >
                {option.label}
              </option>
            ))}
            <option value="CUSTOM">Custom Duration</option>
          </select>
        </label>

        {isCustom && (
          <div className="grid gap-3 sm:grid-cols-2">
            <label>
              <span className="mb-1.5 block text-sm font-semibold text-[#0B1F33] dark:text-[#E6EDF5]">
                Custom amount
              </span>
              <input
                className={inputClassName}
                type="number"
                min={1}
                max={
                  customUnit === "DAYS"
                    ? MAX_SUSPENSION_DAYS
                    : MAX_SUSPENSION_HOURS
                }
                step={1}
                value={customValue}
                onChange={(event) => setCustomValue(event.target.value)}
                disabled={isSubmitting}
              />
            </label>
            <label>
              <span className="mb-1.5 block text-sm font-semibold text-[#0B1F33] dark:text-[#E6EDF5]">
                Unit
              </span>
              <select
                className={inputClassName}
                value={customUnit}
                onChange={(event) =>
                  setCustomUnit(event.target.value as SuspensionDurationUnit)
                }
                disabled={isSubmitting}
              >
                <option value="HOURS">Hours</option>
                <option value="DAYS">Days</option>
              </select>
            </label>
          </div>
        )}

        {isValidDuration ? (
          <p className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-950 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-100">
            Access will be suspended for{" "}
            <strong>
              {durationValue} {durationUnit.toLowerCase()}
            </strong>{" "}
            starting when you submit. The server calculates the authoritative
            expiry time.
          </p>
        ) : (
          <p role="alert" className="text-sm text-red-700 dark:text-red-300">
            Choose a whole-number duration from 1 hour to {MAX_SUSPENSION_DAYS}{" "}
            days.
          </p>
        )}

        <label className="block">
          <span className="mb-1.5 block text-sm font-semibold text-[#0B1F33] dark:text-[#E6EDF5]">
            Suspension reason (optional)
          </span>
          <textarea
            className={`${inputClassName} min-h-24 py-2`}
            maxLength={1000}
            placeholder="Enter a reason for suspending this account..."
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            disabled={isSubmitting}
          />
        </label>

        {error && (
          <p
            role="alert"
            className="rounded-lg bg-red-50 p-3 text-sm text-red-800 dark:bg-red-950/40 dark:text-red-200"
          >
            {error}
          </p>
        )}

        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            disabled={isSubmitting}
            className="min-h-10 rounded-full border border-[#CBD5E1] px-4 text-sm font-semibold text-[#0B1F33] disabled:opacity-50 dark:border-[#31445F] dark:text-[#E6EDF5]"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting || !isValidDuration}
            className="inline-flex min-h-10 items-center gap-2 rounded-full bg-amber-600 px-4 text-sm font-semibold text-white hover:bg-amber-700 disabled:opacity-50"
          >
            <Icon
              name={isSubmitting ? "progress_activity" : "block"}
              className={isSubmitting ? "animate-spin" : ""}
            />
            {isSubmitting ? "Suspending..." : "Confirm Suspension"}
          </button>
        </div>
      </form>
    </div>
  );
}
