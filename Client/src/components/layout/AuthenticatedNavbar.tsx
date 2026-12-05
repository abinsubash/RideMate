import { useState } from "react";
import { Link } from "react-router-dom";

import Logo from "../branding/Logo";
import Icon from "../ui/Icon";
import ThemeToggleButton from "../theme/ThemeToggleButton";
import { useAuth } from "../../features/auth/context/useAuth";

export default function AuthenticatedNavbar() {
  const [open, setOpen] = useState(false);
  const { user, logout } = useAuth();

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
          <ThemeToggleButton />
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
          <ThemeToggleButton />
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
