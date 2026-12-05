import Icon from "../../../components/ui/Icon";

const BENEFITS = [
  { icon: "verified_user", text: "Secure password recovery." },
  { icon: "lock", text: "Private account information." },
  { icon: "bolt", text: "Quick and easy access restoration." },
];

export default function ForgotPasswordIllustration() {
  return (
    <div className="flex flex-col gap-7">
      <div>
        <h1 className="text-balance text-4xl font-bold leading-tight tracking-tight text-ink xl:text-5xl">
          Your account, always secure.
        </h1>
        <p className="mt-4 max-w-xl text-base leading-7 text-ink-muted">
          RideMate helps protect your account and makes it simple to get back to
          your everyday journeys.
        </p>
      </div>

      <div
        className="hidden overflow-hidden rounded-2xl border border-border bg-surface shadow-sm sm:block"
        role="img"
        aria-label="An email protected by a secure shield"
      >
        <svg
          viewBox="0 0 640 290"
          className="block h-auto w-full"
          fill="none"
          aria-hidden="true"
        >
          <rect width="640" height="290" fill="var(--brand-tint)" />
          <circle cx="320" cy="145" r="110" fill="var(--card)" />
          <circle
            cx="320"
            cy="145"
            r="88"
            stroke="var(--border)"
            strokeWidth="2"
            strokeDasharray="5 9"
          />

          <rect
            x="208"
            y="99"
            width="174"
            height="112"
            rx="18"
            fill="var(--card)"
            stroke="var(--border)"
            strokeWidth="3"
          />
          <path
            d="m215 113 80 61 80-61"
            stroke="var(--primary)"
            strokeWidth="8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="m215 197 55-46m105 46-55-46"
            stroke="var(--border)"
            strokeWidth="6"
            strokeLinecap="round"
          />

          <path
            d="M421 91c0 34-4 60-16 79-10 15-26 27-48 38-22-11-38-23-48-38-12-19-16-45-16-79 25-2 47-11 64-25 17 14 39 23 64 25Z"
            fill="var(--primary)"
          />
          <path
            d="m331 144 18 18 35-39"
            stroke="var(--primary-foreground)"
            strokeWidth="9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          <circle cx="157" cy="90" r="14" fill="var(--accent)" />
          <circle cx="485" cy="199" r="10" fill="var(--accent)" />
          <path
            d="M122 203h43m310-111h47"
            stroke="var(--primary)"
            strokeWidth="6"
            strokeLinecap="round"
            opacity=".45"
          />
          <circle cx="145" cy="203" r="7" fill="var(--primary)" />
          <circle cx="505" cy="92" r="7" fill="var(--primary)" />
        </svg>
      </div>

      <ul className="flex flex-col gap-4">
        {BENEFITS.map((benefit, index) => (
          <li key={benefit.text} className="flex items-center gap-4">
            <span
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                index === 2
                  ? "bg-amber-brand/20 text-ink"
                  : "bg-brand-tint text-ocean"
              }`}
              aria-hidden="true"
            >
              <Icon name={benefit.icon} className="text-xl" />
            </span>
            <span className="text-sm font-semibold text-ink">
              {benefit.text}
            </span>
          </li>
        ))}
      </ul>

      <p className="text-xs font-medium text-ink-muted">
        Your journey, your community.
      </p>
    </div>
  );
}
