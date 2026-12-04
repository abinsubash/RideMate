import { NavLink } from "react-router-dom";
import type { NavigationLink } from "../types/navigation.types";

interface NavbarLinksProps {
  links: NavigationLink[];
  onNavigate?: () => void;
  mobile?: boolean;
}

export default function NavbarLinks({
  links,
  onNavigate,
  mobile = false,
}: NavbarLinksProps) {
  if (links.length === 0) return null;

  return (
    <nav
      aria-label="Main navigation"
      className={mobile ? "flex flex-col gap-1" : "flex items-center gap-1"}
    >
      {links.map((link) => (
        <NavLink
          key={`${link.to}-${link.label}`}
          to={link.to}
          end={link.to === "/"}
          onClick={onNavigate}
          className={({ isActive }) =>
            `rounded-lg px-3 py-2 text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ocean ${
              isActive
                ? "bg-brand-tint text-ocean"
                : "text-ink-muted hover:bg-canvas hover:text-ink"
            } ${mobile ? "min-h-11" : ""}`
          }
        >
          {link.label}
        </NavLink>
      ))}
    </nav>
  );
}
