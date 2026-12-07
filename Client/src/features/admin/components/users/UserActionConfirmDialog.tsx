import Icon from "../../../../components/ui/Icon";

interface UserActionConfirmDialogProps {
  title: string;
  message: string;
  isSubmitting: boolean;
  error?: string;
  confirmLabel: string;
  onCancel: () => void;
  onConfirm: () => void;
}

export default function UserActionConfirmDialog({
  title,
  message,
  isSubmitting,
  error,
  confirmLabel,
  onCancel,
  onConfirm,
}: UserActionConfirmDialogProps) {
  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-[#0B1F33]/60 p-4">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="user-action-title"
        className="w-full max-w-md space-y-4 rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-2xl dark:border-[#223250] dark:bg-[#111C2E]"
      >
        <div>
          <h2
            id="user-action-title"
            className="text-lg font-bold text-[#0B1F33] dark:text-[#E6EDF5]"
          >
            {title}
          </h2>
          <p className="mt-2 text-sm text-[#5B6B7C] dark:text-[#9FB0C3]">
            {message}
          </p>
        </div>
        {error && (
          <p
            role="alert"
            className="rounded-lg bg-red-50 p-3 text-sm text-red-800 dark:bg-red-950/40 dark:text-red-200"
          >
            {error}
          </p>
        )}
        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            disabled={isSubmitting}
            className="min-h-10 rounded-full border border-[#CBD5E1] px-4 text-sm font-semibold text-[#0B1F33] disabled:opacity-50 dark:border-[#31445F] dark:text-[#E6EDF5]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isSubmitting}
            className="inline-flex min-h-10 items-center gap-2 rounded-full bg-[#0F9D8A] px-4 text-sm font-semibold text-white hover:bg-[#087E70] disabled:opacity-50"
          >
            {isSubmitting && (
              <Icon name="progress_activity" className="animate-spin" />
            )}
            {isSubmitting ? "Please wait..." : confirmLabel}
          </button>
        </div>
      </section>
    </div>
  );
}
