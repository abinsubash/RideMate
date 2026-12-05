import Logo from "../../branding/Logo";
import Icon from "../../ui/Icon";
import ThemeToggleButton from "../../theme/ThemeToggleButton";
import type {
  DriverAvailability,
  NavigationLink,
  NavigationNotification,
  NavigationUser,
} from "../types/navigation.types";
import DriverAvailabilityControl from "./DriverAvailabilityControl";
import MobileNavigation from "./MobileNavigation";
import ModeSwitchButton from "./ModeSwitchButton";
import NavbarLinks from "./NavbarLinks";
import NotificationMenu from "./NotificationMenu";
import ProfileMenu from "./ProfileMenu";
import useDismissableMenu from "./useDismissableMenu";

interface NavigationBarProps {
  mode: "passenger" | "driver";
  user: NavigationUser;
  links: NavigationLink[];
  profileLinks: NavigationLink[];
  notifications: NavigationNotification[];
  onLogout: () => void;
  onModeSwitch?: () => void;
  modeSwitchLabel?: string;
  availability?: DriverAvailability;
  onAvailabilityChange?: (availability: DriverAvailability) => Promise<void>;
  verificationLabel?: string;
}

export default function NavigationBar({
  mode,
  user,
  links,
  profileLinks,
  notifications,
  onLogout,
  onModeSwitch,
  modeSwitchLabel,
  availability,
  onAvailabilityChange,
  verificationLabel,
}: NavigationBarProps) {
  const {
    isOpen: isMobileMenuOpen,
    toggle: toggleMobileMenu,
    close: closeMobileMenu,
    containerRef,
  } = useDismissableMenu();

  const modeAction =
    onModeSwitch && modeSwitchLabel ? (
      <ModeSwitchButton
        label={modeSwitchLabel}
        onSwitch={onModeSwitch}
        onNavigate={closeMobileMenu}
      />
    ) : null;

  const availabilityControl =
    availability && onAvailabilityChange ? (
      <DriverAvailabilityControl
        availability={availability}
        onAvailabilityChange={onAvailabilityChange}
      />
    ) : null;

  const mobileActions =
    onModeSwitch && modeSwitchLabel ? (
      <div className="flex flex-col gap-3">
        {mode === "driver" && availability && onAvailabilityChange && (
          <DriverAvailabilityControl
            availability={availability}
            onAvailabilityChange={onAvailabilityChange}
            compact
          />
        )}
        <ModeSwitchButton
          label={modeSwitchLabel}
          onSwitch={onModeSwitch}
          onNavigate={closeMobileMenu}
        />
      </div>
    ) : mode === "driver" && availability && onAvailabilityChange ? (
      <DriverAvailabilityControl
        availability={availability}
        onAvailabilityChange={onAvailabilityChange}
        compact
      />
    ) : null;

  return (
    <div ref={containerRef} className="relative z-40">
      <header className="border-b border-border bg-surface shadow-sm">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <Logo />

          <div className="hidden min-w-0 flex-1 items-center justify-between gap-4 md:flex">
            <NavbarLinks links={links} />
            <div className="flex shrink-0 items-center gap-2">
              {availabilityControl}
              {modeAction}
              <NotificationMenu notifications={notifications} />
              <ThemeToggleButton />
              <ProfileMenu
                user={user}
                menuLinks={profileLinks}
                onLogout={onLogout}
                verificationLabel={verificationLabel}
              />
            </div>
          </div>

          <div className="flex items-center gap-1 md:hidden">
            <ThemeToggleButton />
            <button
              type="button"
              aria-label={
                isMobileMenuOpen
                  ? "Close navigation menu"
                  : "Open navigation menu"
              }
              aria-expanded={isMobileMenuOpen}
              aria-controls={`${mode}-mobile-navigation`}
              onClick={toggleMobileMenu}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-ink hover:bg-canvas focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ocean"
            >
              <Icon
                name={isMobileMenuOpen ? "close" : "menu"}
                className="text-2xl"
              />
            </button>
          </div>
        </div>

        <div
          id={`${mode}-mobile-navigation`}
          aria-hidden={!isMobileMenuOpen}
          inert={!isMobileMenuOpen}
          className={`max-h-[80vh] overflow-y-auto transition-[max-height,opacity] duration-300 md:hidden ${
            isMobileMenuOpen
              ? "opacity-100"
              : "pointer-events-none max-h-0 opacity-0"
          }`}
        >
          <MobileNavigation
            links={links}
            user={user}
            notifications={notifications}
            profileLinks={profileLinks}
            onLogout={onLogout}
            onClose={closeMobileMenu}
            actions={mobileActions}
            verificationLabel={verificationLabel}
          />
        </div>
      </header>
    </div>
  );
}
