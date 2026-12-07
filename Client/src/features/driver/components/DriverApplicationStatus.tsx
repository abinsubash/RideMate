import Icon from "../../../components/ui/Icon";
import type { DriverReviewStatus } from "../types/driver.types";

interface DriverApplicationStatusProps {
  status: DriverReviewStatus;
  rejectionReason?: string;
  onCorrect?: () => void;
}

const statusContent: Record<
  DriverReviewStatus,
  { title: string; message: string; icon: string; tone: string; label: string }
> = {
  "not-submitted": {
    title: "Your application is not submitted",
    message: "Complete your licence details and submit them for review.",
    icon: "pending_actions",
    tone: "border-driver-outline bg-white",
    label: "Not submitted",
  },
  draft: {
    title: "Driver application draft saved",
    message: "Continue the draft to submit your licence details.",
    icon: "edit",
    tone: "border-driver-outline bg-white",
    label: "Draft",
  },
  pending: {
    title: "Driving licence under review",
    message:
      "Your licence is pending review. You can continue adding vehicle details while this review is in progress.",
    icon: "schedule",
    tone: "border-driver-amber/50 bg-driver-amber/10",
    label: "Pending",
  },
  approved: {
    title: "Driving licence approved",
    message:
      "Your driver verification is approved. You can now submit one or more vehicles for review.",
    icon: "verified",
    tone: "border-success/30 bg-success/5",
    label: "Approved",
  },
  rejected: {
    title: "Changes requested for your licence",
    message: "Review the reason below, correct your details, and resubmit.",
    icon: "error",
    tone: "border-error/30 bg-error/5",
    label: "Action required",
  },
};

export default function DriverApplicationStatus({
  status,
  rejectionReason,
  onCorrect,
}: DriverApplicationStatusProps) {
  const content = statusContent[status];

  return (
    <section
      className={`flex flex-col gap-4 rounded-xl border p-5 sm:p-6 ${content.tone}`}
      aria-labelledby="driver-status-heading"
      aria-live="polite"
    >
      <div className="flex items-start gap-3">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-white/70 text-driver-teal-deep dark:bg-[#162338] dark:text-driver-teal">
          <Icon name={content.icon} className="text-2xl" />
        </span>
        <div className="min-w-0">
          <span className="inline-flex rounded-full bg-white/70 px-2.5 py-1 text-xs font-semibold text-driver-muted dark:bg-[#162338] dark:text-[#9FB0C3]">
            {content.label}
          </span>
          <h2
            id="driver-status-heading"
            className="mt-2 text-lg font-semibold text-driver-navy dark:text-[#E6EDF5]"
          >
            {content.title}
          </h2>
          <p className="mt-1 text-sm leading-6 text-driver-muted dark:text-[#9FB0C3]">
            {status === "rejected"
              ? (rejectionReason ?? content.message)
              : content.message}
          </p>
        </div>
      </div>
      {status === "rejected" && onCorrect && (
        <button
          type="button"
          onClick={onCorrect}
          className="w-fit rounded-full bg-driver-teal-deep px-5 py-2.5 text-sm font-semibold text-white hover:opacity-90 dark:bg-driver-teal dark:text-[#0B1F33]"
        >
          Correct and resubmit
        </button>
      )}
    </section>
  );
}
