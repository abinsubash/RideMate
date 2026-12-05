import Icon from "../../../components/ui/Icon";
import type { ProfileDetails } from "../types/profile.types";

interface ProfileOverviewProps {
  profile: ProfileDetails;
  onEdit: () => void;
}

export default function ProfileOverview({
  profile,
  onEdit,
}: ProfileOverviewProps) {
  const initials = profile.name
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <section className="overflow-hidden rounded-2xl border border-border bg-surface shadow-sm">
      <div className="h-28 bg-gradient-to-r from-brand-tint via-surface to-amber-tint sm:h-36" />

      <div className="px-5 pb-6 sm:px-7">
        <div className="-mt-12 flex flex-col gap-5 sm:-mt-14 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-end">
            <div
              className="flex h-24 w-24 shrink-0 items-center justify-center rounded-full border-4 border-surface bg-brand-tint text-2xl font-bold text-ocean shadow-md sm:h-28 sm:w-28"
              aria-label={`${profile.name} profile initials`}
              role="img"
            >
              {initials}
            </div>

            <div className="pb-1">
              <h1 className="text-2xl font-bold text-ink sm:text-3xl">
                {profile.name}
              </h1>

              {profile.location && (
                <p className="mt-2 flex items-center gap-1.5 text-sm text-ink-muted">
                  <Icon name="location_on" className="text-base" />
                  {profile.location}
                </p>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={onEdit}
            className="inline-flex min-h-11 items-center justify-center gap-2 self-start rounded-xl border border-border bg-surface px-4 text-sm font-semibold text-ink transition-colors hover:bg-canvas focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ocean sm:self-end"
          >
            <Icon name="edit" />
            Edit profile
          </button>
        </div>
      </div>
    </section>
  );
}
