import Icon from "../ui/Icon";

export type AlertVariant = "error" | "warning" | "success";

interface AlertBannerProps {
  variant: AlertVariant;
  title: string;
  message: string;
}

const VARIANT_STYLES: Record<
  AlertVariant,
  { container: string; icon: string }
> = {
  error: { container: "border-error/30 bg-error/5 text-error", icon: "error" },
  warning: {
    container: "border-amber-brand/60 bg-amber-brand/10 text-ink",
    icon: "warning",
  },
  success: {
    container: "border-success/30 bg-success/5 text-success",
    icon: "check_circle",
  },
};

export default function AlertBanner({
  variant,
  title,
  message,
}: AlertBannerProps) {
  const styles = VARIANT_STYLES[variant];

  return (
    <div
      className={`flex items-start gap-3 rounded-lg border p-4 ${styles.container}`}
      role="alert"
    >
      <Icon name={styles.icon} className="shrink-0 text-xl" />
      <div className="min-w-0">
        <p className="text-sm font-semibold">{title}</p>
        <p className="mt-1 text-sm leading-5">{message}</p>
      </div>
    </div>
  );
}
