import Icon from "../../../components/ui/Icon";
import type { ProfilePenalty } from "../types/profile.types";
import ProfileCard from "./ProfileCard";

interface PenaltiesCardProps {
  penalties: ProfilePenalty[];
  onViewDetails: () => void;
}

const currency = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

export default function PenaltiesCard({
  penalties,
  onViewDetails,
}: PenaltiesCardProps) {
  const sortedPenalties = [...penalties].sort(
    (first, second) =>
      new Date(second.date).getTime() - new Date(first.date).getTime(),
  );
  const unpaidBalance = penalties
    .filter((penalty) => penalty.status === "Unpaid")
    .reduce((total, penalty) => total + penalty.amount, 0);

  return (
    <ProfileCard
      id="penalties"
      title="Penalties"
      action={
        <button
          type="button"
          onClick={onViewDetails}
          className="min-h-9 rounded-lg px-2 text-sm font-semibold text-ocean hover:bg-brand-tint focus-visible:outline focus-visible:outline-2 focus-visible:outline-ocean"
        >
          View all
        </button>
      }
    >
      <div className="rounded-xl bg-canvas p-4">
        <p className="text-xs font-medium text-ink-muted">
          Outstanding balance
        </p>
        <p className="mt-1 text-2xl font-bold text-ink">
          {currency.format(unpaidBalance)}
        </p>
      </div>
      <ul className="space-y-3">
        {sortedPenalties.slice(0, 2).map((penalty) => (
          <li key={penalty.id} className="flex items-start gap-3">
            <Icon
              name={penalty.status === "Paid" ? "check_circle" : "error"}
              className={`mt-0.5 text-xl ${
                penalty.status === "Paid" ? "text-success" : "text-error"
              }`}
            />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-ink">{penalty.reason}</p>
              <p className="mt-1 text-xs text-ink-muted">{penalty.dateLabel}</p>
            </div>
            <div className="shrink-0 text-right">
              <p className="text-sm font-semibold text-ink">
                {currency.format(penalty.amount)}
              </p>
              <p
                className={`mt-1 text-xs font-medium ${
                  penalty.status === "Paid" ? "text-success" : "text-error"
                }`}
              >
                {penalty.status}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </ProfileCard>
  );
}
