import "./not-found.css";
import "./internal-server-error.css";

const ROAD_LEFT = "M30 285 C110 285 150 240 215 228";
const ROAD_RIGHT = "M305 205 C365 190 410 145 470 113";
const GAP = "M215 228 C250 221 272 212 305 205";

export default function InternalServerErrorIllustration() {
  return (
    <div className="w-full max-w-xl" aria-hidden="true">
      <div className="select-none text-center text-[7rem] font-bold leading-none text-ocean-deep sm:text-[9rem] lg:text-[10rem]">
        500
      </div>

      <svg
        viewBox="0 0 520 330"
        className="-mt-2 h-auto w-full"
        focusable="false"
      >
        <ellipse cx="260" cy="305" rx="240" ry="20" fill="#E8F1F8" />

        <path
          d={ROAD_LEFT}
          fill="none"
          stroke="#E2E8F0"
          strokeWidth="38"
          strokeLinecap="round"
        />
        <path
          d={ROAD_RIGHT}
          fill="none"
          stroke="#E2E8F0"
          strokeWidth="38"
          strokeLinecap="round"
        />
        <path
          d={ROAD_LEFT}
          fill="none"
          stroke="#fff"
          strokeWidth="30"
          strokeLinecap="round"
        />
        <path
          d={ROAD_RIGHT}
          fill="none"
          stroke="#fff"
          strokeWidth="30"
          strokeLinecap="round"
        />

        <path
          d={GAP}
          fill="none"
          stroke="#CBD5E1"
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray="3 9"
        />
        <path
          d={ROAD_LEFT}
          fill="none"
          stroke="#20B8E8"
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray="1 13"
          className="nf-route-flow"
        />
        <path
          d={ROAD_RIGHT}
          fill="none"
          stroke="#20B8E8"
          strokeOpacity="0.35"
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray="1 13"
        />

        <circle
          cx="30"
          cy="285"
          r="9"
          fill="#fff"
          stroke="#0878D1"
          strokeWidth="4"
        />

        <g className="nf-pin-bob">
          <path
            d="M470 59c-13 0-22 9-22 21 0 16 22 33 22 33s22-17 22-33c0-12-9-21-22-21z"
            fill="#0878D1"
          />
          <circle cx="470" cy="80" r="8" fill="#fff" />
        </g>

        <g transform="translate(260 188)">
          <circle r="20" fill="#FFB703" className="ise-pulse" />
          <path
            d="M0-16 L16 11 H-16 Z"
            fill="#FFB703"
            stroke="#fff"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <rect x="-1.5" y="-6" width="3" height="9" rx="1.5" fill="#063B56" />
          <circle cx="0" cy="6.5" r="1.8" fill="#063B56" />
        </g>

        <g className="nf-car-drift">
          <g transform="translate(112 196) rotate(-10 32 24)">
            <rect x="0" y="12" width="64" height="24" rx="9" fill="#0878D1" />
            <path d="M14 12l7-11h22l9 11z" fill="#063B56" />
            <path d="M22 11l4-7h13l5 7z" fill="#20B8E8" />
            <circle cx="16" cy="37" r="7" fill="#263B50" />
            <circle cx="48" cy="37" r="7" fill="#263B50" />
            <circle cx="16" cy="37" r="2.5" fill="#E2E8F0" />
            <circle cx="48" cy="37" r="2.5" fill="#E2E8F0" />
            <rect x="58" y="19" width="6" height="5" rx="2" fill="#FFB703" />
            <rect x="0" y="19" width="5" height="5" rx="2" fill="#FFB703" />
          </g>
        </g>

        <g transform="translate(70 120)">
          <rect x="0" y="16" width="6" height="8" rx="2" fill="#0878D1" />
          <rect x="10" y="10" width="6" height="14" rx="2" fill="#0878D1" />
          <rect x="20" y="4" width="6" height="20" rx="2" fill="#CBD5E1" />
          <rect x="30" y="-2" width="6" height="26" rx="2" fill="#CBD5E1" />
        </g>
      </svg>
    </div>
  );
}
