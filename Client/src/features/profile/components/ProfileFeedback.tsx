import Icon from "../../../components/ui/Icon";
import type { ProfilePreviewState } from "../types/profile.types";

interface ProfileFeedbackProps {
  state: ProfilePreviewState;
  onRetry: () => void;
}

export default function ProfileFeedback({
  state,
  onRetry,
}: ProfileFeedbackProps) {
  if (state === "loading") {
    return (
      <section
        aria-label="Loading profile"
        aria-busy="true"
        className="grid gap-5 lg:grid-cols-[minmax(0,1.35fr)_minmax(18rem,0.65fr)]"
      >
        <div className="space-y-5">
          <div className="h-56 animate-pulse rounded-2xl bg-surface" />
          <div className="h-52 animate-pulse rounded-2xl bg-surface" />
        </div>
        <div className="space-y-5">
          <div className="h-72 animate-pulse rounded-2xl bg-surface" />
          <div className="h-52 animate-pulse rounded-2xl bg-surface" />
        </div>
      </section>
    );
  }

  if (state === "error") {
    return (
      <section
        role="alert"
        className="flex flex-col items-center rounded-2xl border border-border bg-surface px-5 py-12 text-center shadow-sm"
      >
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-error/10 text-error">
          <Icon name="cloud_off" className="text-3xl" />
        </span>
        <h2 className="mt-4 text-xl font-semibold text-ink">
          We couldn&apos;t load this profile
        </h2>
        <p className="mt-2 max-w-md text-sm leading-6 text-ink-muted">
          This preview is using sample profile data. Try again to return to the
          profile preview.
        </p>
        <button
          type="button"
          onClick={onRetry}
          className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-lg bg-ocean px-4 text-sm font-semibold text-primary-foreground hover:bg-brand-dark focus-visible:outline focus-visible:outline-2 focus-visible:outline-ocean"
        >
          <Icon name="refresh" />
          Try again
        </button>
      </section>
    );
  }

  return null;
}
