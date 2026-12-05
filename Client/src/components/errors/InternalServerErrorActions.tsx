import { useState } from "react";

interface InternalServerErrorActionsProps {
  onRetry: () => void;
}

const focus =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ocean";

export default function InternalServerErrorActions({
  onRetry,
}: InternalServerErrorActionsProps) {
  const [isRetrying, setIsRetrying] = useState(false);

  function handleRetry() {
    setIsRetrying(true);
    onRetry();
  }

  return (
    <div className="mt-8 flex w-full flex-col items-center gap-4 lg:items-start">
      <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
        <button
          type="button"
          onClick={handleRetry}
          disabled={isRetrying}
          aria-busy={isRetrying}
          className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-ocean px-6 text-sm font-semibold text-primary-foreground transition-colors hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-70 ${focus}`}
        >
          {isRetrying && (
            <svg
              className="h-4 w-4 motion-safe:animate-spin"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
              focusable="false"
            >
              <circle
                cx="12"
                cy="12"
                r="9"
                stroke="currentColor"
                strokeOpacity="0.3"
                strokeWidth="3"
              />
              <path
                d="M21 12a9 9 0 0 0-9-9"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
              />
            </svg>
          )}
          {isRetrying ? "Trying again…" : "Try Again"}
        </button>
        <a
          href="/"
          className={`inline-flex min-h-12 items-center justify-center rounded-xl border border-border bg-surface px-6 text-sm font-semibold text-ink transition-colors hover:border-ocean hover:text-ocean ${focus}`}
        >
          Back to Home
        </a>
      </div>
      <p className="text-sm text-ink-muted">
        Your journey matters to us. We&apos;ll get things back on track.
      </p>
    </div>
  );
}
