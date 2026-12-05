import { Link } from "react-router-dom";
import Logo from "../branding/Logo";
import ThemeToggleButton from "../theme/ThemeToggleButton";

interface AuthNavbarProps {
  actionLabel?: string;
  actionTo?: string;
}

export default function AuthNavbar({
  actionLabel = "Log in",
  actionTo = "/login",
}: AuthNavbarProps) {
  return (
    <header className="w-full border-b border-border bg-surface/90">
      <nav
        aria-label="Account navigation"
        className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 lg:px-8"
      >
        <Logo />
        <div className="flex items-center gap-2 sm:gap-5">
          <ThemeToggleButton />
          <Link
            to="/"
            className="hidden rounded-md px-3 py-2 text-sm font-semibold text-ink-muted transition-colors hover:text-ocean focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ocean sm:inline-flex"
          >
            Home
          </Link>
          <Link
            to={actionTo}
            className="rounded-full bg-ocean px-4 py-2 text-sm font-semibold text-primary-foreground transition-colors hover:bg-brand-dark focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ocean"
          >
            {actionLabel}
          </Link>
        </div>
      </nav>
    </header>
  );
}
