export default function InternalServerErrorContent() {
  return (
    <div className="max-w-md text-center lg:text-left">
      <p className="text-sm font-semibold tracking-wide text-ocean">
        Error 500
      </p>
      <h1 className="mt-3 text-4xl font-semibold leading-tight text-ocean-deep sm:text-5xl">
        We hit a roadblock.
      </h1>
      <p className="mt-4 text-base leading-relaxed text-ink-muted">
        Something went wrong while loading this page. Try again, or head back
        home and continue your journey.
      </p>
    </div>
  );
}
