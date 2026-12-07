import { useEffect, useState } from "react";
import Icon from "../../../components/ui/Icon";
import { adminDriverApi } from "../api/adminDriver.api";
import type { AdminDocument } from "../types/admin.types";

export default function AdminPrivateDocument({
  document,
  isReviewing = false,
  onApprove,
  onReject,
}: {
  document: AdminDocument;
  isReviewing?: boolean;
  onApprove?: (documentId: string) => void;
  onReject?: (documentId: string) => void;
}) {
  const [loadResult, setLoadResult] = useState<{
    requestKey: string;
    objectUrl?: string;
    error?: string;
  } | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const requestKey = `${document.id}:${reloadKey}`;

  useEffect(() => {
    let active = true;
    let createdUrl = "";
    adminDriverApi
      .downloadDocument(document.id)
      .then((blob) => {
        if (!active) return;
        createdUrl = URL.createObjectURL(blob);
        setLoadResult({ requestKey, objectUrl: createdUrl });
      })
      .catch((loadError: unknown) => {
        if (active) {
          setLoadResult({
            requestKey,
            error:
              loadError instanceof Error
                ? loadError.message
                : "Unable to load this private document.",
          });
        }
      });

    return () => {
      active = false;
      if (createdUrl) URL.revokeObjectURL(createdUrl);
    };
  }, [document.id, reloadKey, requestKey]);

  const currentResult =
    loadResult?.requestKey === requestKey ? loadResult : null;
  const objectUrl = currentResult?.objectUrl ?? "";
  const error = currentResult?.error ?? "";

  return (
    <section className="space-y-3 rounded-xl border border-[#E2E8F0] p-4 dark:border-[#31445F]">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h4 className="break-all text-sm font-semibold text-[#0B1F33] dark:text-[#E6EDF5]">
            {document.original_filename}
          </h4>
          <p className="mt-1 text-xs text-[#5B6B7C] dark:text-[#9FB0C3]">
            {document.type} · {document.status}
            {document.expires_at
              ? ` · Expires ${new Date(document.expires_at).toLocaleDateString()}`
              : ""}
          </p>
        </div>
        {objectUrl && (
          <a
            href={objectUrl}
            download={document.original_filename}
            className="inline-flex min-h-9 shrink-0 items-center gap-2 rounded-lg border border-[#CBD5E1] px-3 text-xs font-semibold text-[#0B1F33] dark:border-[#31445F] dark:text-[#E6EDF5]"
          >
            <Icon name="download" />
            Download
          </a>
        )}
      </div>
      {error ? (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-red-50 p-3 text-sm text-red-800 dark:bg-red-950/40 dark:text-red-200">
          <p role="alert">{error}</p>
          <button
            type="button"
            onClick={() => setReloadKey((key) => key + 1)}
            className="font-semibold underline"
          >
            Retry
          </button>
        </div>
      ) : !objectUrl ? (
        <p
          role="status"
          className="flex min-h-24 items-center justify-center gap-2 rounded-lg bg-[#F7FAFC] text-sm text-[#5B6B7C] dark:bg-[#162338] dark:text-[#9FB0C3]"
        >
          <Icon name="progress_activity" className="animate-spin" />
          Loading secure document...
        </p>
      ) : document.mime_type === "application/pdf" ? (
        <iframe
          title={document.original_filename}
          src={objectUrl}
          className="h-[28rem] w-full rounded-lg border border-[#E2E8F0] dark:border-[#31445F]"
        />
      ) : (
        <img
          src={objectUrl}
          alt={`Preview of ${document.original_filename}`}
          className="max-h-[28rem] w-full rounded-lg bg-[#F7FAFC] object-contain dark:bg-[#162338]"
        />
      )}
      {document.rejection_reason && (
        <p className="rounded-lg bg-red-50 p-3 text-sm text-red-800 dark:bg-red-950/40 dark:text-red-200">
          Document note: {document.rejection_reason}
        </p>
      )}
      {document.status === "PENDING" && onApprove && onReject && (
        <div className="flex justify-end gap-2 border-t border-[#E2E8F0] pt-3 dark:border-[#31445F]">
          <button
            type="button"
            onClick={() => onReject(document.id)}
            disabled={isReviewing}
            className="min-h-9 rounded-full border border-red-300 px-3 text-xs font-semibold text-red-700 disabled:opacity-50 dark:border-red-900 dark:text-red-200"
          >
            Reject document
          </button>
          <button
            type="button"
            onClick={() => onApprove(document.id)}
            disabled={isReviewing}
            className="min-h-9 rounded-full bg-[#0F9D8A] px-3 text-xs font-semibold text-white hover:bg-[#087E70] disabled:opacity-50"
          >
            Approve document
          </button>
        </div>
      )}
    </section>
  );
}
