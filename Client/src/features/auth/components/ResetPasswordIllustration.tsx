import Icon from "../../../components/ui/Icon";

const SECURITY_DETAILS = [
  { icon: "lock", text: "Choose a password only you know." },
  { icon: "verified_user", text: "Keep your account details protected." },
];

export default function ResetPasswordIllustration() {
  return (
    <div className="flex flex-col gap-7">
      <div>
        <h1 className="text-balance text-4xl font-bold leading-tight tracking-tight text-ink xl:text-5xl">
          Your account, protected.
        </h1>
        <p className="mt-4 max-w-xl text-base leading-7 text-ink-muted">
          Create a strong password and get back to enjoying your daily commute.
        </p>
      </div>

      <div
        className="hidden overflow-hidden rounded-2xl border border-border bg-surface shadow-sm sm:block"
        role="img"
        aria-label="A secure RideMate account represented by a lock and shield"
      >
        <svg
          viewBox="0 0 640 290"
          className="block h-auto w-full"
          fill="none"
          aria-hidden="true"
        >
          <rect width="640" height="290" fill="var(--brand-tint)" />
          <circle cx="320" cy="145" r="112" fill="var(--card)" />
          <circle
            cx="320"
            cy="145"
            r="91"
            stroke="var(--border)"
            strokeWidth="2"
            strokeDasharray="5 9"
          />

          <path
            d="M321 57c31 24 61 29 88 31 0 70-12 110-88 151-76-41-88-81-88-151 27-2 57-7 88-31Z"
            fill="var(--primary)"
          />
          <path
            d="M294 137v-13a27 27 0 0 1 54 0v13"
            stroke="var(--primary-foreground)"
            strokeWidth="9"
            strokeLinecap="round"
          />
          <rect
            x="282"
            y="133"
            width="78"
            height="61"
            rx="12"
            fill="var(--card)"
          />
          <circle cx="321" cy="159" r="7" fill="var(--primary)" />
          <path d="m321 166-4 12h8l-4-12Z" fill="var(--primary)" />

          <circle cx="176" cy="97" r="13" fill="var(--accent)" />
          <circle cx="465" cy="193" r="10" fill="var(--accent)" />
          <path
            d="M125 193h67m307-101h54"
            stroke="var(--primary)"
            strokeWidth="6"
            strokeLinecap="round"
            opacity=".5"
          />
          <circle cx="145" cy="193" r="7" fill="var(--primary)" />
          <circle cx="516" cy="92" r="7" fill="var(--primary)" />
        </svg>
      </div>

      <ul className="flex flex-col gap-4">
        {SECURITY_DETAILS.map((detail) => (
          <li key={detail.text} className="flex items-center gap-4">
            <span
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-tint text-ocean"
              aria-hidden="true"
            >
              <Icon name={detail.icon} className="text-xl" />
            </span>
            <span className="text-sm font-semibold text-ink">
              {detail.text}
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
