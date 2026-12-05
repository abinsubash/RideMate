import Icon from "../../../components/ui/Icon";
import HeroIllustration from "./HeroIllustration";
export default function Hero() {
  return (
    <section
      id="home"
      className="relative overflow-hidden bg-gradient-to-br from-ocean-deep via-ocean to-ocean-cyan py-14 lg:py-20 dark:from-[#07101D] dark:via-[#0A1424] dark:to-[#101F33]"
    >
      <svg
        className="pointer-events-none absolute right-0 top-8 hidden opacity-25 lg:block"
        width="520"
        height="360"
        viewBox="0 0 520 360"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M40 310C130 220 210 260 290 170C370 80 430 110 490 40"
          stroke="#FFB703"
          strokeWidth="3"
          strokeDasharray="8 8"
          strokeLinecap="round"
        />
      </svg>

      <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-5 lg:grid-cols-12 lg:px-8">
        <div className="flex flex-col gap-6 lg:col-span-7">
          <span className="inline-flex w-fit items-center gap-2 rounded-full bg-amber-brand px-3.5 py-1 text-xs font-medium text-ink shadow-sm">
            <Icon name="bolt" className="text-base" />
            Daily commute ride-sharing
          </span>

          <h1 className="text-balance text-[32px] font-bold leading-10 tracking-tight text-white lg:text-[52px] lg:leading-[60px]">
            Share the ride. Split the cost.
          </h1>

          <p className="max-w-prose text-pretty text-base text-[#E2F3FC] lg:text-lg">
            Your daily commute just got smarter. Find people travelling your
            way, share the journey, and make every trip more affordable.
          </p>

          <div className="flex flex-col gap-3 sm:flex-row">
            <a
              href="#how-it-works"
              className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-brand px-8 py-3.5 text-[15px] font-semibold text-primary-foreground shadow-md transition-all hover:bg-brand-dark active:scale-95"
            >
              <Icon name="search" className="text-xl" />
              Find a Ride
            </a>
            <a
              href="#get-started"
              className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full border border-border bg-surface px-8 py-3.5 text-[15px] font-semibold text-brand shadow-md transition-colors hover:bg-canvas active:scale-95"
            >
              <Icon name="directions_car" className="text-xl" />
              Offer a Ride
            </a>
          </div>
        </div>

        <div className="flex justify-center lg:col-span-5">
          <HeroIllustration />
        </div>
      </div>
    </section>
  );
}
