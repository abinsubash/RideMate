import { Link } from "react-router-dom";

interface LogoProps {
  light?: boolean;
}

export default function Logo({ light = false }: LogoProps) {
  return (
    <Link
      to="/"
      aria-label="RideMate home"
      className="flex w-fit items-center gap-2 rounded focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
    >
      <span
        className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand text-primary-foreground shadow-sm"
        aria-hidden="true"
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
          <path
            d="M5 13L6.6 8.2C7 7 8.1 6.2 9.4 6.2H14.6C15.9 6.2 17 7 17.4 8.2L19 13"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <rect
            x="3.5"
            y="12.5"
            width="17"
            height="5.5"
            rx="2.2"
            fill="currentColor"
          />
          <circle cx="7.5" cy="18.5" r="1.8" fill="#FFB703" />
          <circle cx="16.5" cy="18.5" r="1.8" fill="#FFB703" />
        </svg>
      </span>
      <span
        className={`text-[22px] font-semibold ${
          light ? "text-white" : "text-ink"
        }`}
      >
        RideMate
      </span>
    </Link>
  );
}
