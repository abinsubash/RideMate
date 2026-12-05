export default function CallToAction() {
  return (
    <section
      id="get-started"
      className="bg-gradient-to-r from-ocean-deep via-ocean to-ocean-cyan py-12 lg:py-20 dark:from-[#07101D] dark:via-[#0A1424] dark:to-[#101F33]"
    >
      <div className="mx-auto flex max-w-5xl flex-col items-center gap-6 px-5 text-center lg:px-8">
        <div className="flex flex-col gap-2">
          <h2 className="text-balance text-[28px] font-bold leading-9 text-white lg:text-4xl">
            Your next commute could be better.
          </h2>
          <p className="mx-auto max-w-xl text-balance text-base text-[#E2F3FC] lg:text-lg">
            Make your everyday journey more affordable and convenient with
            RideMate.
          </p>
        </div>
        <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:justify-center">
          <a
            href="#how-it-works"
            className="inline-flex cursor-pointer items-center justify-center rounded-full border border-white/20 bg-brand px-8 py-3.5 text-[15px] font-semibold text-primary-foreground shadow-md transition-all hover:bg-brand-dark active:scale-95"
          >
            Find Your Ride
          </a>
          <a
            href="#how-it-works"
            className="inline-flex cursor-pointer items-center justify-center rounded-full border border-border bg-surface px-8 py-3.5 text-[15px] font-semibold text-brand shadow-md transition-colors hover:bg-canvas active:scale-95"
          >
            Become a Driver
          </a>
        </div>
      </div>
    </section>
  );
}
