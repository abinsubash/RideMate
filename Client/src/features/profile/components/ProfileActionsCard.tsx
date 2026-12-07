import { Link } from "react-router-dom";
import Icon from "../../../components/ui/Icon";
import ProfileCard from "./ProfileCard";

interface ProfileActionsCardProps {
  hasPassword: boolean;
  onEdit: () => void;
  onOpenPassword: () => void;
  onOpenCookiePreferences: () => void;
  onOpenDelete: () => void;
}
export default function ProfileActionsCard({
  hasPassword,
  onEdit,
  onOpenPassword,
  onOpenCookiePreferences,
  onOpenDelete,
}: ProfileActionsCardProps) {
  return (
    <ProfileCard id="profile-actions" title="Account actions">
      <div className="flex flex-col gap-2">
        <Link
          to="/become-driver"
          className="flex min-h-11 items-center gap-3 rounded-lg px-3 text-left text-sm font-medium text-ink transition-colors hover:bg-canvas focus-visible:outline focus-visible:outline-2 focus-visible:outline-ocean"
        >
          <Icon name="directions_car" className="text-xl text-ink-muted" />
          Become a Driver
        </Link>
        <button
          type="button"
          onClick={onEdit}
          className="flex min-h-11 items-center gap-3 rounded-lg px-3 text-left text-sm font-medium text-ink transition-colors hover:bg-canvas focus-visible:outline focus-visible:outline-2 focus-visible:outline-ocean"
        >
          <Icon name="manage_accounts" className="text-xl text-ink-muted" />
          Profile settings
        </button>
        <button
          type="button"
          onClick={onOpenPassword}
          className="flex min-h-11 items-center gap-3 rounded-lg px-3 text-left text-sm font-medium text-ink transition-colors hover:bg-canvas focus-visible:outline focus-visible:outline-2 focus-visible:outline-ocean"
        >
          <Icon name="lock" className="text-xl text-ink-muted" />
          {hasPassword ? "Change password" : "Set password"}
        </button>
        <button
          type="button"
          onClick={onOpenCookiePreferences}
          className="flex min-h-11 items-center gap-3 rounded-lg px-3 text-left text-sm font-medium text-ink transition-colors hover:bg-canvas focus-visible:outline focus-visible:outline-2 focus-visible:outline-ocean"
        >
          <Icon name="tune" className="text-xl text-ink-muted" />
          Cookie preferences
        </button>
        <button
          type="button"
          onClick={onOpenDelete}
          className="flex min-h-11 items-center gap-3 rounded-lg px-3 text-left text-sm font-medium text-error transition-colors hover:bg-error/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-error"
        >
          <Icon name="delete" className="text-xl" />
          Delete account
        </button>
      </div>
    </ProfileCard>
  );
}
