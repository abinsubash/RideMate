import Icon from "../../../components/ui/Icon";

const BENEFITS = [
  { icon: "route", text: "Find rides along your route." },
  { icon: "verified_user", text: "Connect with trusted commuters." },
  { icon: "savings", text: "Save money on everyday travel." },
];

export default function LoginBenefits() {
  return (
    <ul className="flex flex-col gap-4">
      {BENEFITS.map((benefit, index) => (
        <li key={benefit.text} className="flex items-center gap-4">
          <span
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${index === 2 ? "bg-amber-brand/20 text-ocean-deep" : "bg-brand-tint text-ocean"}`}
            aria-hidden="true"
          >
            <Icon name={benefit.icon} className="text-xl" />
          </span>
          <span className="text-sm font-semibold text-ink">{benefit.text}</span>
        </li>
      ))}
    </ul>
  );
}
