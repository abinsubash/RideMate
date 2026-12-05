import Icon from "../../../components/ui/Icon";
import type { ProfileActivity } from "../types/profile.types";
import ProfileCard from "./ProfileCard";

interface RecentActivityCardProps {
  activities: ProfileActivity[];
}

const toneClasses = {
  primary: "bg-brand-tint text-ocean",
  accent: "bg-amber-tint text-ink",
  success: "bg-success/10 text-success",
  muted: "bg-muted text-ink-muted",
};

export default function RecentActivityCard({
  activities,
}: RecentActivityCardProps) {
  return (
    <ProfileCard id="recent-activity" title="Recent activity">
      <ol className="space-y-5">
        {activities.map((activity) => (
          <li key={activity.id} className="flex items-start gap-3">
            <span
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${toneClasses[activity.tone]}`}
            >
              <Icon name={activity.icon} className="text-lg" />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-medium leading-5 text-ink">
                {activity.title}
              </p>
              <p className="mt-1 text-xs text-ink-muted">{activity.date}</p>
            </div>
          </li>
        ))}
      </ol>
    </ProfileCard>
  );
}
