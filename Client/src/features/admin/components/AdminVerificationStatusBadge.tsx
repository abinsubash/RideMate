import Icon from "../../../components/ui/Icon";

type ReviewStatus = "DRAFT" | "PENDING" | "APPROVED" | "REJECTED";

const styles: Record<
  ReviewStatus,
  { label: string; className: string; icon: string }
> = {
  DRAFT: {
    label: "Draft",
    className:
      "bg-[#F1F5F9] text-[#5B6B7C] dark:bg-[#162338] dark:text-[#9FB0C3]",
    icon: "edit",
  },
  PENDING: {
    label: "Pending review",
    className:
      "bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200",
    icon: "schedule",
  },
  APPROVED: {
    label: "Approved",
    className:
      "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200",
    icon: "verified",
  },
  REJECTED: {
    label: "Rejected",
    className: "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-200",
    icon: "error",
  },
};

export default function AdminVerificationStatusBadge({
  status,
}: {
  status: ReviewStatus;
}) {
  const config = styles[status];
  return (
    <span
      className={`inline-flex w-fit items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${config.className}`}
      role="status"
    >
      <Icon name={config.icon} />
      {config.label}
    </span>
  );
}
