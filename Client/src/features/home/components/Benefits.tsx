import Icon from "../../../components/ui/Icon";

const BENEFITS = [
  {
    icon: "savings",
    title: "Save on commute expenses",
    text: "Share part of a journey and reduce the cost of everyday travel.",
  },
  {
    icon: "schedule",
    title: "Make travel convenient",
    text: "Coordinate daily rides around routes and timings you already use.",
  },
  {
    icon: "conversion_path",
    title: "Meet similar-route commuters",
    text: "Connect with passengers and drivers travelling in compatible directions.",
  },
  {
    icon: "eco",
    title: "Reduce individual vehicles",
    text: "Shared trips can help reduce the number of cars used for commuting.",
  },
];

export default function Benefits() {
  return (
    <section className="bg-canvas py-16 lg:py-24">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <div className="mb-10 max-w-2xl">
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.18em] text-ocean">
            Built for everyday movement
          </p>
          <h2 className="text-balance text-3xl font-bold leading-tight text-ink lg:text-4xl">
            A better way to share the daily commute
          </h2>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {BENEFITS.map((benefit) => (
            <article
              key={benefit.title}
              className="group rounded-2xl border border-line bg-surface p-6 transition-all duration-300 hover:-translate-y-1 hover:border-ocean-cyan/60 hover:shadow-lg"
            >
              <span className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-brand-tint text-ocean transition-colors group-hover:bg-ocean group-hover:text-primary-foreground">
                <Icon name={benefit.icon} className="text-2xl" />
              </span>
              <h3 className="text-lg font-semibold text-ink">
                {benefit.title}
              </h3>
              <p className="mt-2 text-sm leading-6 text-ink-muted">
                {benefit.text}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
