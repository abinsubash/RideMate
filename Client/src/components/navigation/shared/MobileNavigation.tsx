import type { ReactNode } from "react";
import NavbarLinks from "./NavbarLinks";
import NotificationMenu from "./NotificationMenu";
import ProfileMenu from "./ProfileMenu";
import type {
  NavigationLink,
  NavigationNotification,
  NavigationUser,
} from "../types/navigation.types";

interface MobileNavigationProps {
  links: NavigationLink[];
  user: NavigationUser;
  notifications: NavigationNotification[];
  profileLinks: NavigationLink[];
  onLogout: () => void;
  onClose: () => void;
  actions?: ReactNode;
  verificationLabel?: string;
}

export default function MobileNavigation({
  links,
  user,
  notifications,
  profileLinks,
  onLogout,
  onClose,
  actions,
  verificationLabel,
}: MobileNavigationProps) {
  return (
    <div className="border-t border-border bg-surface px-4 pb-4 pt-3 md:hidden">
      <NavbarLinks links={links} mobile onNavigate={onClose} />
      <div className="flex flex-col gap-3 border-t border-border pt-3">
        <div className="flex items-center justify-between gap-3">
          <span className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
            {actions ? "Account actions" : "Notifications"}
          </span>
          <NotificationMenu notifications={notifications} />
        </div>
        {actions}
      </div>
      <ProfileMenu
        user={user}
        menuLinks={profileLinks}
        onLogout={onLogout}
        mobile
        verificationLabel={verificationLabel}
        onNavigate={onClose}
      />
    </div>
  );
}
