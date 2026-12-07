import { useId, useRef, useState } from "react";
import Icon from "../../../components/ui/Icon";
import {
  ACCEPTED_DOCUMENT_TYPES,
  MAX_DOCUMENT_SIZE_BYTES,
} from "../../driver/data/driver.data";
import type {
  DriverDocumentState,
} from "../../driver/types/driver.types";

interface VehicleDocumentUploadProps {
  label: string;
  uploadLabel: string;
  document: Exclude<DriverDocumentState, null> | undefined;
  onChange: (document: Exclude<DriverDocumentState, null> | undefined) => void;
  error?: string;
  required?: boolean;
}

export default function VehicleDocumentUpload({
  label,
  uploadLabel,
  document,
  onChange,
  error,
  required = true,
}: VehicleDocumentUploadProps) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [fileError, setFileError] = useState("");
  const file = document && "file" in document ? document.file : null;
  const filename =
    file?.name ??
    (document && "filename" in document ? document.filename : "");

  function handleChange(file?: File) {
    if (!file) return;
    if (!ACCEPTED_DOCUMENT_TYPES.includes(file.type as (typeof ACCEPTED_DOCUMENT_TYPES)[number])) {
      setFileError("Choose a JPG, PNG, or PDF file.");
      if (inputRef.current) inputRef.current.value = "";
      return;
    }
    if (file.size > MAX_DOCUMENT_SIZE_BYTES) {
      setFileError("The file must be 5 MB or smaller.");
      if (inputRef.current) inputRef.current.value = "";
      return;
    }
    setFileError("");
    onChange({ file, status: "selected" });
  }

  function removeDocument() {
    onChange(undefined);
    setFileError("");
    if (inputRef.current) inputRef.current.value = "";
  }

  return (
    <div className="space-y-2 rounded-xl border-2 border-dashed border-driver-outline bg-driver-canvas p-4 dark:border-[#223250] dark:bg-[#162338]">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-semibold text-driver-navy dark:text-[#E6EDF5]">
              {label} {required && <span className="text-error">*</span>}
            </p>
            <span className="rounded-full bg-white px-2.5 py-1 text-xs text-driver-muted dark:bg-[#111C2E] dark:text-[#9FB0C3]">
              {document ? ("file" in document ? "Ready to upload" : document.status) : "Not selected"}
            </span>
          </div>
          <p className="mt-1 truncate text-xs text-driver-muted dark:text-[#9FB0C3]">
            {file
              ? `${filename} · ${(file.size / 1024 / 1024).toFixed(2)} MB`
              : filename || "JPG, PNG, or PDF · maximum 5 MB"}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <input
            ref={inputRef}
            id={inputId}
            type="file"
            accept=".jpg,.jpeg,.png,.pdf"
            className="sr-only"
            onChange={(event) => handleChange(event.currentTarget.files?.[0])}
          />
          <label
            htmlFor={inputId}
            className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-full bg-driver-teal-deep px-4 text-sm font-semibold text-white hover:opacity-90 dark:bg-driver-teal dark:text-[#0B1F33]"
          >
            <Icon name="upload_file" />
            {document ? "Replace" : uploadLabel}
          </label>
          {document && (
            <button
              type="button"
              onClick={removeDocument}
              className="min-h-10 rounded-full border border-driver-outline px-3 text-sm text-driver-muted hover:text-error dark:border-[#223250] dark:text-[#9FB0C3]"
            >
              Remove
            </button>
          )}
        </div>
      </div>
      {(fileError || error) && (
        <p className="text-xs text-error" role="alert">
          {fileError || error}
        </p>
      )}
    </div>
  );
}
