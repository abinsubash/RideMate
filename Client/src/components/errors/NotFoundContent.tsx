export default function NotFoundContent() {
  return (
    <div className="max-w-md text-center lg:text-left">
      <p className="text-sm font-semibold tracking-wide text-ocean">
        Error 404
      </p>
      <h1 className="mt-3 text-4xl font-semibold leading-tight text-ocean-deep sm:text-5xl">
        Oops! Wrong turn.
      </h1>
      <p className="mt-4 text-base leading-relaxed text-ink-muted">
        The page you&apos;re looking for doesn&apos;t exist or has moved.
        Don&apos;t worry, let&apos;s get you back on the right track.
      </p>
    </div>
  );
}
