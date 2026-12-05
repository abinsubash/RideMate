import { Link } from "react-router-dom";
import Logo from "../branding/Logo";
import ThemeToggleButton from "../theme/ThemeToggleButton";

const linkClass =
  "rounded-lg px-3 py-2 text-sm font-medium text-ink-muted transition-colors hover:text-ocean focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ocean";

export default function NotFoundNavbar() {
  return (
    <header className="border-b border-border bg-surface">
      <nav
        aria-label="Primary"
        className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4 sm:px-6"
      >
        <Logo />
        <div className="flex items-center gap-1">
          <ThemeToggleButton />
          <Link to="/" className={linkClass}>
            Home
          </Link>
          <Link to="/login" className={linkClass}>
            Login
          </Link>
        </div>
      </nav>
    </header>
  );
}
