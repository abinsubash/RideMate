import Icon from "../../../components/ui/Icon";

// Car + route imagery: pure SVG, so no external image can break.
export default function HeroIllustration() {
  return (
    <div className="w-full max-w-sm rounded-3xl border border-ocean-cyan/40 bg-ocean-deep p-3 shadow-2xl">
      <div className="overflow-hidden rounded-2xl bg-canvas">
        <div className="flex items-center justify-between border-b border-line bg-surface px-4 py-3">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-green-600" />
            <span className="text-base font-semibold">Live route</span>
          </div>
          <span className="rounded-full bg-brand-tint px-2 py-0.5 text-xs font-medium text-brand-dark">
            8:15 AM
          </span>
        </div>

        <div className="relative h-60 bg-brand-tint">
          <svg
            viewBox="0 0 320 256"
            className="h-full w-full"
            fill="none"
            role="img"
            aria-label="Map showing a carpool route from pickup to drop-off"
          >
            <rect width="320" height="256" fill="#E6F4FD" />
            <path
              d="M0 72H320M0 164H320M86 0V256M228 0V256"
              stroke="#fff"
              strokeWidth="10"
            />
            <rect x="20" y="20" width="52" height="36" rx="8" fill="#D2E4F5" />
            <rect
              x="104"
              y="88"
              width="108"
              height="60"
              rx="10"
              fill="#D2E4F5"
            />
            <rect
              x="244"
              y="180"
              width="56"
              height="52"
              rx="8"
              fill="#D2E4F5"
            />
            <path
              d="M68 198C95 162 126 154 164 128C202 102 224 72 252 54"
              stroke="#0878D1"
              strokeWidth="4"
              strokeDasharray="7 7"
              strokeLinecap="round"
            />
            <circle cx="68" cy="198" r="10" fill="#0878D1" />
            <circle cx="68" cy="198" r="4" fill="#fff" />
            <path
              d="M252 28C243.7 28 237 34.7 237 43C237 54.2 252 68 252 68C252 68 267 54.2 267 43C267 34.7 259.3 28 252 28Z"
              fill="#FFB703"
            />
            <circle cx="252" cy="43" r="5" fill="#063B56" />
            <g transform="translate(144,108)">
              <rect x="0" y="6" width="38" height="18" rx="6" fill="#063B56" />
              <path d="M7 6L11 0H27L31 6" fill="#20B8E8" />
              <circle cx="10" cy="24" r="4" fill="#FFB703" />
              <circle cx="28" cy="24" r="4" fill="#FFB703" />
            </g>
          </svg>
          <div className="absolute left-3 top-3 flex items-center gap-1.5 rounded-full bg-surface px-3 py-1 shadow-sm">
            <Icon name="schedule" className="text-brand" />
            <span className="text-xs font-medium">12 min away</span>
          </div>
        </div>

        <div className="space-y-2 bg-surface p-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-brand text-base font-semibold text-primary-foreground">
                D
              </span>
              <div>
                <p className="text-base font-semibold">Daniel K.</p>
                <p className="flex items-center gap-1 text-xs font-medium">
                  <span className="h-2 w-2 rounded-full bg-success" />
                  Available for this route
                </p>
              </div>
            </div>
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-tint text-brand-dark">
              <Icon name="directions_car" className="text-xl" />
            </span>
          </div>
          <div className="flex items-center justify-between border-t border-line pt-2">
            <span className="text-sm text-ink-muted">
              Silver Civic · 2 seats left
            </span>
            <span className="text-sm font-semibold text-brand">₹120</span>
          </div>
        </div>
      </div>
    </div>
  );
}
