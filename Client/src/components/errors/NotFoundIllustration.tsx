import "./not-found.css";

const ROAD = "M30 300 C150 300 170 180 280 180 S420 100 490 70";
const DETOUR = "M280 180 C340 180 360 250 440 270";

export default function NotFoundIllustration() {
  return (
    <div className="w-full max-w-xl" aria-hidden="true">
      <div className="select-none text-center text-[7rem] font-bold leading-none text-ocean-deep sm:text-[9rem] lg:text-[10rem]">
        404
      </div>

      <svg
        viewBox="0 0 520 330"
        className="-mt-2 h-auto w-full"
        focusable="false"
      >
        <ellipse cx="260" cy="300" rx="240" ry="22" fill="#E8F1F8" />

        <path
          d={ROAD}
          fill="none"
          stroke="#E2E8F0"
          strokeWidth="38"
          strokeLinecap="round"
        />
        <path
          d={DETOUR}
          fill="none"
          stroke="#E2E8F0"
          strokeWidth="38"
          strokeLinecap="round"
        />
        <path
          d={ROAD}
          fill="none"
          stroke="#fff"
          strokeWidth="30"
          strokeLinecap="round"
        />
        <path
          d={DETOUR}
          fill="none"
          stroke="#fff"
          strokeWidth="30"
          strokeLinecap="round"
        />

        <g opacity="0.45">
          <path
            d="M490 28c-13 0-22 9-22 21 0 16 22 34 22 34s22-18 22-34c0-12-9-21-22-21z"
            fill="none"
            stroke="#647789"
            strokeWidth="2.5"
            strokeDasharray="4 4"
          />
          <circle
            cx="490"
            cy="49"
            r="7"
            fill="none"
            stroke="#647789"
            strokeWidth="2.5"
          />
        </g>

        <path
          d={ROAD}
          fill="none"
          stroke="#20B8E8"
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray="1 13"
          className="nf-route-flow"
        />
        <path
          d={DETOUR}
          fill="none"
          stroke="#0878D1"
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray="1 13"
          className="nf-route-flow"
        />

        <circle
          cx="30"
          cy="300"
          r="9"
          fill="#fff"
          stroke="#0878D1"
          strokeWidth="4"
        />

        <g transform="translate(446 262) rotate(-20)">
          <rect x="-4" y="-22" width="8" height="44" rx="3" fill="#063B56" />
          <rect x="-4" y="-22" width="8" height="12" rx="3" fill="#FFB703" />
          <rect x="-4" y="2" width="8" height="12" rx="3" fill="#FFB703" />
        </g>

        <g className="nf-pin-bob">
          <path
            d="M395 196c-14 0-24 10-24 23 0 17 24 37 24 37s24-20 24-37c0-13-10-23-24-23z"
            fill="#FFB703"
          />
          <circle cx="395" cy="219" r="10" fill="#fff" />
          <text
            x="395"
            y="224"
            textAnchor="middle"
            fontSize="15"
            fontWeight="700"
            fill="#063B56"
            fontFamily="Poppins, sans-serif"
          >
            ?
          </text>
        </g>

        <g className="nf-car-drift">
          <g transform="translate(222 150)">
            <rect x="0" y="12" width="64" height="24" rx="9" fill="#0878D1" />
            <path d="M14 12l7-11h22l9 11z" fill="#063B56" />
            <path d="M22 11l4-7h13l5 7z" fill="#20B8E8" />
            <circle cx="16" cy="37" r="7" fill="#263B50" />
            <circle cx="48" cy="37" r="7" fill="#263B50" />
            <circle cx="16" cy="37" r="2.5" fill="#E2E8F0" />
            <circle cx="48" cy="37" r="2.5" fill="#E2E8F0" />
            <rect x="58" y="19" width="6" height="5" rx="2" fill="#FFB703" />
          </g>
        </g>
      </svg>
    </div>
  );
}
