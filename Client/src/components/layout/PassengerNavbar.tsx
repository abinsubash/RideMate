import NavigationBar from "../navigation/shared/NavigationBar";
import type {
  NavigationLink,
  NavigationNotification,
  NavigationUser,
} from "../navigation/types/navigation.types";

interface PassengerNavbarProps {
  user: NavigationUser;
  links: NavigationLink[];
  notifications?: NavigationNotification[];
  profileLinks?: NavigationLink[];
  onLogout: () => void;
  canSwitchToDriver: boolean;
  onSwitchToDriver?: () => void;
  onBecomeDriver?: () => void;
}

export default function PassengerNavbar({
  user,
  links,
  notifications = [],
  profileLinks = [],
  onLogout,
  canSwitchToDriver,
  onSwitchToDriver,
  onBecomeDriver,
}: PassengerNavbarProps) {
  const modeAction =
    canSwitchToDriver && onSwitchToDriver
      ? { label: "Switch to Driver", onSwitch: onSwitchToDriver }
      : !canSwitchToDriver && onBecomeDriver
        ? { label: "Become a Driver", onSwitch: onBecomeDriver }
        : undefined;

  return (
    <NavigationBar
      mode="passenger"
      user={user}
      links={links}
      profileLinks={profileLinks}
      notifications={notifications}
      onLogout={onLogout}
      onModeSwitch={modeAction?.onSwitch}
      modeSwitchLabel={modeAction?.label}
    />
  );
}
