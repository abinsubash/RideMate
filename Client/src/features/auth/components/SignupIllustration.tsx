import SignupBenefits from "./SignupBenefits";

export default function SignupIllustration() {
  return (
    <div className="flex flex-col gap-7">
      <div>
        <h1 className="text-balance text-4xl font-bold leading-tight tracking-tight text-ink xl:text-5xl">
          Your everyday journey starts here.
        </h1>
        <p className="mt-4 max-w-xl text-base leading-7 text-ink-muted">
          Join RideMate and make your daily commute easier, cheaper and more
          sustainable.
        </p>
      </div>

      <div
        className="hidden overflow-hidden rounded-2xl border border-border bg-surface shadow-sm lg:block"
        role="img"
        aria-label="Two commuters sharing a car along a route between map pins"
      >
        <svg
          viewBox="0 0 640 290"
          className="block h-auto w-full"
          fill="none"
          aria-hidden="true"
        >
          <rect width="640" height="290" fill="#EAF5FC" />
          <path
            d="M0 68H640M0 224H640M112 0V290M488 0V290"
            stroke="white"
            strokeWidth="14"
          />
          <rect x="34" y="24" width="72" height="35" rx="8" fill="#D6E8F3" />
          <rect x="520" y="231" width="75" height="36" rx="8" fill="#D6E8F3" />
          <path
            d="M28 181C113 181 121 99 211 99C299 99 314 207 405 207C495 207 505 106 614 106"
            stroke="#20B8E8"
            strokeWidth="12"
            strokeLinecap="round"
            strokeDasharray="2 18"
          />
          <path
            d="M28 181C113 181 121 99 211 99C299 99 314 207 405 207C495 207 505 106 614 106"
            stroke="#0878D1"
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray="4 11"
          />
          <circle cx="28" cy="181" r="13" fill="#0878D1" />
          <circle cx="28" cy="181" r="5" fill="white" />
          <path
            d="M614 80C600 80 589 91 589 105C589 123 614 145 614 145C614 145 639 123 639 105C639 91 628 80 614 80Z"
            fill="#FFB703"
          />
          <circle cx="614" cy="105" r="7" fill="#063B56" />
          <g transform="translate(282 134)">
            <rect x="0" y="12" width="76" height="38" rx="12" fill="#063B56" />
            <path d="M13 12L23 0H53L64 12" fill="#20B8E8" />
            <circle cx="19" cy="50" r="8" fill="#FFB703" />
            <circle cx="59" cy="50" r="8" fill="#FFB703" />
            <circle cx="29" cy="25" r="5" fill="#EAF2FA" />
            <circle cx="49" cy="25" r="5" fill="#EAF2FA" />
          </g>
        </svg>
      </div>

      <SignupBenefits />
      <p className="text-xs font-medium text-ink-muted">
        Less traffic. Lower costs. Better journeys.
      </p>
    </div>
  );
}
