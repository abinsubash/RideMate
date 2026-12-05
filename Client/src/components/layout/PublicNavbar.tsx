import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Logo from "../branding/Logo";
import Icon from "../ui/Icon";
import ThemeToggleButton from "../theme/ThemeToggleButton";

const NAV_LINKS = [
  { label: "Home", href: "#home" },
  { label: "How It Works", href: "#how-it-works" },
  { label: "Why RideMate", href: "#why-ridemate" },
  { label: "FAQ", href: "#faq" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const updateHeader = () => setScrolled(window.scrollY > 12);
    updateHeader();
    window.addEventListener("scroll", updateHeader, { passive: true });
    return () => window.removeEventListener("scroll", updateHeader);
  }, []);

  return (
    <header
      className={`sticky top-0 z-50 border-b transition-shadow ${scrolled ? "border-line bg-surface/95 shadow-sm backdrop-blur" : "border-transparent bg-surface"}`}
    >
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-6 px-5 lg:px-8">
        <Logo />

        {/* Desktop links */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-8 md:flex"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="cursor-pointer pb-1 text-[15px] font-semibold text-ink-muted transition-colors hover:border-b-2 hover:border-brand hover:text-brand"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Desktop auth buttons */}
        <div className="hidden items-center gap-3 md:flex">
          <ThemeToggleButton />
          <Link
            to="/login"
            className="inline-flex h-10 cursor-pointer items-center rounded-full border border-brand bg-surface px-6 text-[15px] font-semibold text-brand transition-colors hover:bg-canvas"
          >
            Login
          </Link>
          <a
            href="#get-started"
            className="inline-flex h-10 cursor-pointer items-center rounded-full bg-brand px-6 text-[15px] font-semibold text-primary-foreground shadow-sm transition-all hover:bg-brand-dark active:scale-95"
          >
            Get Started
          </a>
        </div>

        {/* Mobile menu button */}
        <div className="flex items-center gap-1 md:hidden">
          <ThemeToggleButton />
          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg text-ink hover:bg-canvas"
          >
            <Icon name={open ? "close" : "menu"} className="text-3xl" />
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      <div
        id="mobile-menu"
        className={`overflow-hidden border-t border-line bg-surface px-5 transition-[max-height,opacity] duration-300 md:hidden ${open ? "max-h-[420px] opacity-100" : "max-h-0 opacity-0"}`}
      >
        <nav aria-label="Mobile navigation" className="flex flex-col py-2">
          {NAV_LINKS.map((link) => (
            <a
              key={link.label}
              href={link.href}
              onClick={() => setOpen(false)}
              className="cursor-pointer rounded-lg px-2 py-3 text-base font-medium text-ink hover:bg-canvas"
            >
              {link.label}
            </a>
          ))}
        </nav>
        <div className="flex gap-3">
          <Link
            to="/login"
            onClick={() => setOpen(false)}
            className="flex h-11 flex-1 cursor-pointer items-center justify-center rounded-full border border-brand font-semibold text-brand"
          >
            Login
          </Link>
          <a
            href="#get-started"
            onClick={() => setOpen(false)}
            className="flex h-11 flex-1 cursor-pointer items-center justify-center rounded-full bg-brand font-semibold text-primary-foreground"
          >
            Get Started
          </a>
        </div>
      </div>
    </header>
  );
}
