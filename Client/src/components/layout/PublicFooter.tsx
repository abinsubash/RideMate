import Logo from "../branding/Logo";
import { useCookieConsent } from "../common/CookieConsent";
import { Link } from "react-router-dom";
interface FooterLink {
  label: string;
  href: string;
}

interface FooterColumn {
  title: string;
  links: FooterLink[];
}

const FOOTER_COLUMNS: FooterColumn[] = [
  {
    title: "Product",
    links: [
      { label: "Find a Ride", href: "#home" },
      { label: "Offer a Ride", href: "#get-started" },
      { label: "How It Works", href: "#how-it-works" },
    ],
  },
  {
    title: "Explore",
    links: [
      { label: "Why RideMate", href: "#why-ridemate" },
      { label: "FAQ", href: "#faq" },
    ],
  },
];

export default function Footer() {
  const { openPreferences } = useCookieConsent();

  return (
    <footer id="contact" className="bg-footer py-12 text-white">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-5 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
          <div className="flex flex-col gap-4 md:col-span-5">
            <Logo light />
            <p className="max-w-sm text-sm text-footer-muted">
              Daily commute ride-sharing that helps passengers and verified
              drivers travel in similar directions.
            </p>
          </div>

          {FOOTER_COLUMNS.map((column) => (
            <div
              key={column.title}
              className="flex flex-col gap-3 md:col-span-2"
            >
              <h3 className="text-base font-semibold">{column.title}</h3>
              <ul className="flex flex-col gap-2 text-sm text-footer-muted">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      className="cursor-pointer transition-colors hover:text-white"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/15 pt-6 text-sm text-footer-muted">
          <p>
            © {new Date().getFullYear()} RideMate. All rights reserved.
            <Link
              to="/privacy-policy"
              className="ml-3 underline underline-offset-2 hover:text-white"
            >
              Privacy Policy
            </Link>
            <Link
              to="/terms-and-conditions"
              className="ml-3 underline underline-offset-2 hover:text-white"
            >
              Terms and Conditions
            </Link>
            <button
              type="button"
              onClick={openPreferences}
              className="ml-3 underline underline-offset-2 hover:text-white"
            >
              Cookie Preferences
            </button>
          </p>
        </div>
      </div>
    </footer>
  );
}
