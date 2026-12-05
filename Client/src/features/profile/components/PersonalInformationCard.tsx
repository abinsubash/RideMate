import Icon from "../../../components/ui/Icon";
import type { ProfileDetails } from "../types/profile.types";
import ProfileCard from "./ProfileCard";

interface PersonalInformationCardProps {
  profile: ProfileDetails;
  onEdit: () => void;
}

const fields = [
  { key: "email", label: "Email address", icon: "mail" },
  { key: "phone", label: "Phone number", icon: "call" },
  { key: "gender", label: "Gender", icon: "person" },
  { key: "location", label: "Location", icon: "location_on" },
] as const;

export default function PersonalInformationCard({
  profile,
  onEdit,
}: PersonalInformationCardProps) {
  const visibleFields = fields.filter((field) => profile[field.key]?.trim());

  return (
    <ProfileCard
      id="personal-information"
      title="Personal information"
      action={
        <button
          type="button"
          onClick={onEdit}
          className="inline-flex min-h-9 items-center gap-1 rounded-lg px-2 text-sm font-semibold text-ocean hover:bg-brand-tint focus-visible:outline focus-visible:outline-2 focus-visible:outline-ocean"
        >
          <Icon name="edit" className="text-lg" />
          Edit
        </button>
      }
    >
      <dl className="grid gap-x-6 gap-y-5 sm:grid-cols-2">
        {visibleFields.map((field) => (
          <div key={field.key} className="flex min-w-0 items-start gap-3">
            <Icon name={field.icon} className="mt-0.5 text-xl text-ink-muted" />
            <div className="min-w-0">
              <dt className="text-xs font-medium text-ink-muted">
                {field.label}
              </dt>
              <dd className="mt-1 break-words text-sm font-medium text-ink">
                {profile[field.key]}
              </dd>
            </div>
          </div>
        ))}
      </dl>

      <div className="border-t border-border pt-4">
        <h3 className="text-sm font-semibold text-ink">About me</h3>
        <p className="mt-2 text-sm leading-6 text-ink-muted">
          {profile.bio.trim() || "No bio added yet."}
        </p>
      </div>

      {profile.memberSince && (
        <p className="text-xs text-ink-muted">
          Member since {profile.memberSince}
        </p>
      )}
    </ProfileCard>
  );
}
