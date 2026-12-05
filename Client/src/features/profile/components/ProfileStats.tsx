import Icon from "../../../components/ui/Icon";

interface ProfileStatsProps {
  stats: ReadonlyArray<{
    label: string;
    value: string;
    detail: string;
    icon: string;
    tone: "accent" | "primary";
  }>;
}

export default function ProfileStats({ stats }: ProfileStatsProps) {
  return (
    <section
      aria-label="Profile statistics"
      className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4"
    >
      {stats.map((stat) => (
        <article
          key={stat.label}
          className="flex min-w-0 items-start gap-3 rounded-2xl border border-border bg-surface p-4 shadow-sm sm:p-5"
        >
          <span
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
              stat.tone === "accent"
                ? "bg-amber-tint text-amber-brand"
                : "bg-brand-tint text-ocean"
            }`}
          >
            <Icon
              name={stat.icon}
              filled={stat.icon === "star"}
              className="text-2xl"
            />
          </span>
          <div className="min-w-0">
            <p className="text-sm text-ink-muted">{stat.label}</p>
            <p className="mt-1 text-lg font-bold text-ink">{stat.value}</p>
            <p className="mt-0.5 text-xs text-ink-muted">{stat.detail}</p>
          </div>
        </article>
      ))}
    </section>
  );
}
