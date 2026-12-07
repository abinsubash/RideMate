import { useState } from "react";
import Icon from "../../../components/ui/Icon";

interface AdminRejectReasonDialogProps {
  title: string;
  isSubmitting: boolean;
  error?: string;
  onCancel: () => void;
  onConfirm: (reason: string) => void;
}

export default function AdminRejectReasonDialog({
  title,
  isSubmitting,
  error,
  onCancel,
  onConfirm,
}: AdminRejectReasonDialogProps) {
  const [reason, setReason] = useState("");

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-[#0B1F33]/60 p-4">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-rejection-title"
        className="w-full max-w-lg space-y-4 rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-xl dark:border-[#223250] dark:bg-[#111C2E]"
      >
        <div className="flex items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-200">
            <Icon name="report" />
          </span>
          <div>
            <h2
              id="admin-rejection-title"
              className="font-semibold text-[#0B1F33] dark:text-[#E6EDF5]"
            >
              {title}
            </h2>
            <p className="mt-1 text-sm text-[#5B6B7C] dark:text-[#9FB0C3]">
              A reason is optional. Leave this blank to reject without a note.
            </p>
          </div>
        </div>
        <label className="block">
          <span className="mb-1 block text-sm font-medium text-[#0B1F33] dark:text-[#E6EDF5]">
            Rejection reason (optional)
          </span>
          <textarea
            autoFocus
            maxLength={1000}
            rows={4}
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            className="w-full resize-y rounded-lg border border-[#CBD5E1] bg-white p-3 text-sm text-[#0B1F33] outline-none focus:border-[#0F9D8A] focus:ring-2 focus:ring-[#0F9D8A]/20 dark:border-[#31445F] dark:bg-[#111C2E] dark:text-[#E6EDF5]"
          />
        </label>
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
            onClick={() => onConfirm(reason)}
            disabled={isSubmitting}
            className="inline-flex min-h-10 items-center gap-2 rounded-full bg-red-700 px-4 text-sm font-semibold text-white hover:bg-red-800 disabled:opacity-50"
          >
            <Icon
              name={isSubmitting ? "progress_activity" : "block"}
              className={isSubmitting ? "animate-spin" : ""}
            />
            {isSubmitting ? "Rejecting..." : "Reject application"}
          </button>
        </div>
      </section>
    </div>
  );
}
