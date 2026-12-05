import Icon from "../../../components/ui/Icon";

const FEATURES = [
  {
    icon: "verified_user",
    title: "Verification process",
    text: "Designed around driver and vehicle verification.",
    tint: "bg-brand-tint",
  },
  {
    icon: "savings",
    title: "Transparent pricing",
    text: "Ride fares are presented clearly for trip coordination.",
    tint: "bg-amber-tint",
  },
  {
    icon: "route",
    title: "Ride coordination",
    text: "Connect around compatible routes, timing, and available seats.",
    tint: "bg-brand-tint",
  },
  {
    icon: "pin",
    title: "OTP pickup verification",
    text: "Planned pickup coordination includes OTP-based verification.",
    tint: "bg-brand-tint",
  },
  {
    icon: "share_location",
    title: "Live ride tracking",
    text: "Planned live tracking is available after the ride starts.",
    tint: "bg-brand-tint",
  },
];

export default function WhyRideMate() {
  return (
    <section
      id="why-ridemate"
      className="border-y border-line bg-canvas py-16 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <div className="mb-10 max-w-2xl">
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.18em] text-ocean">
            Designed around trust
          </p>
          <h2 className="text-balance text-3xl font-bold text-ink lg:text-4xl">
            Why RideMate
          </h2>
          <p className="mt-3 text-base text-ink-muted">
            A composed experience built around trust, safety, and convenient
            coordination.
          </p>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-6">
          {FEATURES.map((feature, index) => (
            <article
              key={feature.title}
              className={`rounded-2xl border border-line bg-surface p-6 shadow-sm ${index < 2 ? "lg:col-span-3" : "lg:col-span-2"}`}
            >
              <span
                className={`mb-5 flex h-12 w-12 items-center justify-center rounded-xl text-ocean ${feature.tint}`}
              >
                <Icon name={feature.icon} className="text-2xl" />
              </span>
              <h3 className="text-lg font-semibold text-ink">
                {feature.title}
              </h3>
              <p className="mt-2 text-sm leading-6 text-ink-muted">
                {feature.text}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
