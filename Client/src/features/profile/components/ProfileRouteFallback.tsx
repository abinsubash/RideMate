export default function ProfileRouteFallback() {
  return (
    <main
      aria-busy="true"
      className="mx-auto min-h-screen w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8"
    >
      <p role="status" className="text-sm text-ink-muted">
        Loading profile…
      </p>
    </main>
  );
}
