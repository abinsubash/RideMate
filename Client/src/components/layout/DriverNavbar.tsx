import { Link } from "react-router-dom";
import Logo from "../branding/Logo";
import NavigationBar from "../navigation/shared/NavigationBar";
import ThemeToggleButton from "../theme/ThemeToggleButton";
import type {
  DriverAvailability,
  NavigationLink,
  NavigationNotification,
  NavigationUser,
} from "../navigation/types/navigation.types";

interface DriverNavbarProps {
  user: NavigationUser;
  links: NavigationLink[];
  notifications?: NavigationNotification[];
  profileLinks?: NavigationLink[];
  onLogout: () => void;
  isVerifiedDriver: boolean;
  availability: DriverAvailability;
  onAvailabilityChange: (availability: DriverAvailability) => Promise<void>;
  onSwitchToPassenger?: () => void;
}

export default function DriverNavbar({
  user,
  links,
  notifications = [],
  profileLinks = [],
  onLogout,
  isVerifiedDriver,
  availability,
  onAvailabilityChange,
  onSwitchToPassenger,
}: DriverNavbarProps) {
  if (!isVerifiedDriver) {
    return (
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex min-h-16 max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-2 sm:px-6 lg:px-8">
          <Logo />
          <div className="flex items-center gap-3">
            <p role="status" className="text-sm text-ink-muted">
              Driver mode is available after verification approval.
            </p>
            <ThemeToggleButton />
            <Link
              to="/"
              className="rounded-lg px-3 py-2 text-sm font-semibold text-ocean hover:bg-brand-tint focus-visible:outline focus-visible:outline-2 focus-visible:outline-ocean"
            >
              Return home
            </Link>
          </div>
        </div>
      </header>
    );
  }

  return (
    <NavigationBar
      mode="driver"
      user={user}
      links={links}
      profileLinks={profileLinks}
      notifications={notifications}
      onLogout={onLogout}
      onModeSwitch={onSwitchToPassenger}
      modeSwitchLabel={onSwitchToPassenger ? "Switch to Passenger" : undefined}
      availability={availability}
      onAvailabilityChange={onAvailabilityChange}
      verificationLabel="Verified driver"
    />
  );
}
