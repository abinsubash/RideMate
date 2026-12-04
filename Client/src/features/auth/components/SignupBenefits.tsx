import Icon from "../../../components/ui/Icon";

const BENEFITS = [
  { icon: "savings", label: "Share your travel costs.", highlight: true },
  { icon: "verified_user", label: "Connect with verified commuters." },
  { icon: "eco", label: "Make everyday journeys smarter." },
];

export default function SignupBenefits() {
  return (
    <ul className="flex flex-col gap-4">
      {BENEFITS.map((benefit) => (
        <li key={benefit.label} className="flex items-center gap-4">
          <span
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${benefit.highlight ? "bg-amber-brand/20 text-ocean-deep" : "bg-brand-tint text-ocean"}`}
            aria-hidden="true"
          >
            <Icon name={benefit.icon} className="text-xl" />
          </span>
          <span className="text-sm font-semibold text-ink">
            {benefit.label}
          </span>
        </li>
      ))}
    </ul>
  );
}
