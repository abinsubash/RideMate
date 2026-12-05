import LoginBenefits from "./LoginBenefits";

export default function LoginIllustration() {
  return (
    <div className="flex flex-col gap-7">
      <div>
        <h1
          id="login-heading"
          className="text-balance text-4xl font-bold leading-tight tracking-tight text-ink xl:text-5xl"
        >
          Welcome back to RideMate!
        </h1>
        <p className="mt-4 max-w-xl text-base leading-7 text-ink-muted">
          Your daily commute is just a login away. Find your next ride and
          travel smarter.
        </p>
      </div>

      <div
        className="hidden overflow-hidden rounded-2xl border border-border bg-surface shadow-sm lg:block"
        role="img"
        aria-label="Illustration of a shared car journey travelling along a route between two locations"
      >
        <svg
          viewBox="0 0 640 290"
          className="block h-auto w-full"
          fill="none"
          aria-hidden="true"
        >
          <rect width="640" height="290" fill="#EAF5FC" />
          <path
            d="M0 75H640M0 218H640M105 0V290M470 0V290"
            stroke="white"
            strokeWidth="13"
          />
          <path
            d="M25 168C102 168 124 90 207 90C287 90 315 214 400 214C493 214 488 104 615 104"
            stroke="#20B8E8"
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray="2 18"
          />
          <path
            d="M25 168C102 168 124 90 207 90C287 90 315 214 400 214C493 214 488 104 615 104"
            stroke="#0878D1"
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray="4 11"
          />
          <circle cx="25" cy="168" r="13" fill="#0878D1" />
          <circle cx="25" cy="168" r="5" fill="white" />
          <path
            d="M615 80C601 80 590 91 590 105C590 123 615 145 615 145C615 145 640 123 640 105C640 91 629 80 615 80Z"
            fill="#FFB703"
          />
          <circle cx="615" cy="104" r="7" fill="#063B56" />
          <g transform="translate(282 133)">
            <rect x="0" y="12" width="72" height="37" rx="12" fill="#063B56" />
            <path d="M13 12L23 0H50L61 12" fill="#20B8E8" />
            <circle cx="17" cy="49" r="8" fill="#FFB703" />
            <circle cx="56" cy="49" r="8" fill="#FFB703" />
          </g>
          <rect x="54" y="34" width="108" height="24" rx="12" fill="white" />
          <circle cx="68" cy="46" r="5" fill="#0878D1" />
          <rect x="80" y="42" width="67" height="8" rx="4" fill="#B5CDDD" />
          <rect
            x="439"
            y="247"
            width="135"
            height="25"
            rx="12.5"
            fill="white"
          />
          <circle cx="455" cy="259" r="5" fill="#FFB703" />
          <rect x="468" y="255" width="91" height="8" rx="4" fill="#B5CDDD" />
        </svg>
      </div>

      <LoginBenefits />
      <p className="text-xs font-medium text-ink-muted">
        Your journey, your community.
      </p>
    </div>
  );
}
