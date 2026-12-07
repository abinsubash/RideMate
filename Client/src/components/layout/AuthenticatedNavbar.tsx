import { useState } from "react";
import { Link } from "react-router-dom";

import Logo from "../branding/Logo";
import Icon from "../ui/Icon";
import ThemeToggleButton from "../theme/ThemeToggleButton";
import { useAuth } from "../../features/auth/context/useAuth";
import ProfileAvatar from "../../features/profile/components/ProfileAvatar";
import { authApi } from "../../features/auth/api/auth.api";

export default function AuthenticatedNavbar() {
  const [open, setOpen] = useState(false);
  const { user, logout, updateUser } = useAuth();
  const [modeError, setModeError] = useState("");
  const [switchingMode, setSwitchingMode] = useState(false);

  async function handleModeSwitch() {
    if (!user || switchingMode) return;
    setModeError("");
    setSwitchingMode(true);
    try {
      const current_role =
        user.current_role === "DRIVER" ? "PASSENGER" : "DRIVER";
      const response = await authApi.updateCurrentRole(current_role);
      updateUser(response.data.user);
    } catch (error) {
      setModeError(
        error instanceof Error ? error.message : "Unable to switch mode.",
      );
    } finally {
      setSwitchingMode(false);
    }
  }

  async function handleLogout() {
    try {
      await logout();
    } catch (error) {
      console.error("Logout failed:", error);
    }
  }

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-surface/95 shadow-sm backdrop-blur">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-6 px-5 lg:px-8">
        <Logo />

        {/* Desktop navigation */}
        <nav className="hidden items-center gap-8 md:flex">
          <Link
            to="/"
            className="font-semibold text-ink-muted hover:text-brand"
          >
            Home
          </Link>
          <Link
            to="/profile"
            className="font-semibold text-ink-muted hover:text-brand"
          >
            Profile
          </Link>
        </nav>

        {/* Desktop actions */}
        <div className="hidden items-center gap-4 md:flex">
          {user?.roles.includes("DRIVER") && (
            <button
              type="button"
              onClick={() => void handleModeSwitch()}
              disabled={switchingMode}
              className="rounded-full border border-line px-4 py-2 text-sm font-semibold text-ink-muted hover:bg-canvas disabled:opacity-60"
            >
              {switchingMode
                ? "Switching…"
                : user.current_role === "DRIVER"
                  ? "Switch to Passenger"
                  : "Switch to Driver"}
            </button>
          )}
          <ThemeToggleButton />
          <Link
            to="/profile"
            aria-label="Open your profile"
            className="rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ocean"
          >
            <ProfileAvatar
              name={user?.name ?? "User"}
              imageUrl={user?.avatar_url}
              size="navigation"
            />
          </Link>
          <span className="text-sm font-medium text-ink">{user?.name}</span>
          <button
            type="button"
            onClick={handleLogout}
            className="rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-brand-dark"
          >
            Logout
          </button>
        </div>

        {/* Mobile actions */}
        <div className="flex items-center gap-2 md:hidden">
          {user?.roles.includes("DRIVER") && (
            <button
              type="button"
              onClick={() => void handleModeSwitch()}
              disabled={switchingMode}
              className="rounded-full border border-line px-3 py-2 text-xs font-semibold text-ink-muted disabled:opacity-60"
            >
              {user.current_role === "DRIVER" ? "Passenger" : "Driver"}
            </button>
          )}
          <ThemeToggleButton />
          <Link
            to="/profile"
            aria-label="Open your profile"
            className="rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ocean"
          >
            <ProfileAvatar
              name={user?.name ?? "User"}
              imageUrl={user?.avatar_url}
              size="navigation"
            />
          </Link>
          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-label={open ? "Close menu" : "Open menu"}
            className="flex h-10 w-10 items-center justify-center rounded-lg text-ink hover:bg-canvas"
          >
            <Icon name={open ? "close" : "menu"} className="text-3xl" />
          </button>
        </div>
        {modeError && (
          <p className="border-t border-line bg-surface px-5 py-2 text-center text-sm text-error" role="alert">
            {modeError}
          </p>
        )}
      </div>

      {/* Mobile menu */}
      <div
        className={`overflow-hidden border-t border-line bg-surface px-5 transition-all duration-300 md:hidden ${
          open ? "max-h-64 opacity-100" : "max-h-0 opacity-0"
        }`}
      >
        <nav className="flex flex-col py-2">
          <Link
            to="/"
            onClick={() => setOpen(false)}
            className="rounded-lg px-2 py-3 font-medium text-ink hover:bg-canvas"
          >
            Home
          </Link>
          <Link
            to="/profile"
            onClick={() => setOpen(false)}
            className="rounded-lg px-2 py-3 font-medium text-ink hover:bg-canvas"
          >
            Profile
          </Link>
        </nav>

        <div className="flex items-center justify-between gap-3 border-t border-line py-3">
          <span className="truncate text-sm font-medium text-ink">
            {user?.name}
          </span>
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              void handleLogout();
            }}
            className="rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-primary-foreground"
          >
            Logout
          </button>
        </div>
      </div>
    </header>
  );
}
