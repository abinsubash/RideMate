import type { ProfilePreviewState } from "../types/profile.types";

const previewStates: Array<{ value: ProfilePreviewState; label: string }> = [
  { value: "default", label: "Default" },
  { value: "pending-driver", label: "Driver pending" },
  { value: "driver-approved", label: "Driver verified" },
  { value: "no-photo", label: "No photo" },
  { value: "empty-bio", label: "Empty bio" },
  { value: "loading", label: "Loading" },
  { value: "error", label: "Error" },
];

interface ProfileStatePreviewProps {
  value: ProfilePreviewState;
  onChange: (value: ProfilePreviewState) => void;
}

export default function ProfileStatePreview({
  value,
  onChange,
}: ProfileStatePreviewProps) {
  return (
    <section className="flex flex-col gap-3 rounded-xl border border-border bg-surface px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-sm font-medium text-ink-muted">
        Profile state preview
      </p>
      <div
        role="group"
        aria-label="Profile state preview"
        className="flex flex-wrap gap-2"
      >
        {previewStates.map((state) => (
          <button
            key={state.value}
            type="button"
            aria-pressed={value === state.value}
            onClick={() => onChange(state.value)}
            className={`min-h-9 rounded-full px-3 text-xs font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ocean ${
              value === state.value
                ? "bg-ocean text-primary-foreground"
                : "text-ink-muted hover:bg-canvas hover:text-ink"
            }`}
          >
            {state.label}
          </button>
        ))}
      </div>
    </section>
  );
}
