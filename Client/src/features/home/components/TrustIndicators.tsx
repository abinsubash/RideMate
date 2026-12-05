import Icon from "../../../components/ui/Icon";

const ITEMS = [
  { icon: "payments", label: "Affordable Daily Commutes" },
  { icon: "route", label: "Convenient Ride Matching" },
  { icon: "verified", label: "Driver Verification Process" },
  { icon: "groups", label: "Smarter Shared Travel" },
];

export default function TrustIndicators() {
  return (
    <section
      aria-label="RideMate benefits"
      className="border-b border-line bg-surface"
    >
      <div className="mx-auto grid max-w-7xl grid-cols-1 divide-y divide-line px-5 sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4 lg:px-8">
        {ITEMS.map((item) => (
          <div
            key={item.label}
            className="flex min-h-24 items-center justify-center gap-3 px-4 py-5 text-center"
          >
            <Icon name={item.icon} className="text-2xl text-ocean" />
            <span className="text-sm font-semibold text-ink">{item.label}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
