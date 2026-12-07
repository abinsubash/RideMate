import { useState, type FormEvent } from "react";
import Icon from "../../../components/ui/Icon";
import Button from "../../../components/ui/Button";
import DriverDocumentUpload from "./DriverDocumentUpload";
import { LICENCE_CATEGORIES } from "../data/driver.data";
import type { DriverApplicationErrors } from "../schemas/driver.schema";
import { driverApplicationSchema } from "../schemas/driver.schema";
import type {
  DriverDocumentState,
  LicenceDetails,
  LicenceCategory,
} from "../types/driver.types";

interface LicenceDetailsFormProps {
  onSubmit: (
    details: LicenceDetails,
    document: DriverDocumentState,
  ) => void | Promise<void>;
  onSaveDraft?: (
    details: LicenceDetails,
    document: DriverDocumentState,
  ) => void | Promise<void>;
  submitting?: boolean;
  savingDraft?: boolean;
  initialDetails?: LicenceDetails | null;
  initialDocument?: DriverDocumentState;
}

const initialDetailsDefault: LicenceDetails = {
  licenceNumber: "",
  expiryDate: "",
  categories: [],
  upiId: "",
};

const fieldClass =
  "min-h-11 w-full rounded-lg border border-driver-outline bg-white px-3 py-2.5 text-sm text-driver-navy outline-none transition focus:border-driver-teal-deep focus:ring-2 focus:ring-driver-teal/20 dark:border-[#223250] dark:bg-[#0B1220] dark:text-[#E6EDF5]";

export default function LicenceDetailsForm({
  onSubmit,
  onSaveDraft,
  submitting = false,
  savingDraft = false,
  initialDetails,
  initialDocument,
}: LicenceDetailsFormProps) {
  const [values, setValues] = useState(
    () => initialDetails ?? initialDetailsDefault,
  );
  const [licenceDocument, setLicenceDocument] = useState<DriverDocumentState>(
    initialDocument ?? null,
  );
  const [errors, setErrors] = useState<DriverApplicationErrors>({});

  function update<K extends keyof LicenceDetails>(
    key: K,
    value: LicenceDetails[K],
  ) {
    setValues((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  }

  function toggleCategory(category: LicenceCategory) {
    const categories = values.categories.includes(category)
      ? values.categories.filter((value) => value !== category)
      : [...values.categories, category];

    update("categories", categories);
  }
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = driverApplicationSchema.safeParse(values);
    const nextErrors: DriverApplicationErrors = {};
    if (!result.success) {
      for (const issue of result.error.issues) {
        const key = issue.path[0];
        if (
          key === "licenceNumber" ||
          key === "expiryDate" ||
          key === "categories" ||
          key === "upiId"
        ) {
          nextErrors[key] ??= issue.message;
        }
      }
    }
    if (
      !licenceDocument ||
      ("status" in licenceDocument && licenceDocument.status === "REJECTED")
    ) {
      nextErrors.document = "Select your driving licence document.";
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    onSubmit(values, licenceDocument);
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      className="space-y-6 rounded-xl border border-driver-outline bg-white p-5 shadow-sm dark:border-[#223250] dark:bg-[#111C2E] sm:p-7"
    >
      <header className="border-b border-driver-outline pb-4 dark:border-[#223250]">
        <p className="text-xs font-semibold uppercase tracking-wide text-driver-teal-deep dark:text-driver-teal">
          Step 1 of 2
        </p>
        <h2 className="mt-1 text-xl font-semibold text-driver-navy dark:text-[#E6EDF5]">
          Driving Licence & Payment Details
        </h2>
        <p className="mt-1 text-sm text-driver-muted dark:text-[#9FB0C3]">
          Submit your licence details and UPI ID, then continue to vehicle
          details.
        </p>
      </header>

      <div className="grid gap-5 md:grid-cols-2">
        <div className="space-y-1.5">
          <label
            htmlFor="licence-number"
            className="text-sm font-semibold text-driver-navy dark:text-[#E6EDF5]"
          >
            Licence Number <span className="text-error">*</span>
          </label>
          <input
            id="licence-number"
            name="licenceNumber"
            value={values.licenceNumber}
            onChange={(event) =>
              update("licenceNumber", event.currentTarget.value)
            }
            placeholder="e.g. KL0120230001234"
            autoComplete="off"
            aria-invalid={Boolean(errors.licenceNumber)}
            aria-describedby={
              errors.licenceNumber ? "licence-number-error" : undefined
            }
            className={`${fieldClass} ${errors.licenceNumber ? "border-error" : ""}`}
          />
          {errors.licenceNumber && (
            <p
              id="licence-number-error"
              className="text-xs text-error"
              role="alert"
            >
              {errors.licenceNumber}
            </p>
          )}
        </div>
        <div className="space-y-1.5">
          <label
            htmlFor="licence-expiry"
            className="text-sm font-semibold text-driver-navy dark:text-[#E6EDF5]"
          >
            Licence Expiry Date <span className="text-error">*</span>
          </label>
          <input
            id="licence-expiry"
            name="expiryDate"
            type="date"
            value={values.expiryDate}
            onChange={(event) =>
              update("expiryDate", event.currentTarget.value)
            }
            aria-invalid={Boolean(errors.expiryDate)}
            aria-describedby={
              errors.expiryDate ? "licence-expiry-error" : undefined
            }
            className={`${fieldClass} ${errors.expiryDate ? "border-error" : ""}`}
          />
          {errors.expiryDate && (
            <p
              id="licence-expiry-error"
              className="text-xs text-error"
              role="alert"
            >
              {errors.expiryDate}
            </p>
          )}
        </div>
      </div>

      <fieldset className="space-y-2">
        <legend className="text-sm font-semibold text-driver-navy dark:text-[#E6EDF5]">
          Licence Categories / Permitted Vehicle Categories{" "}
          <span className="text-error">*</span>
        </legend>
        <p className="text-xs text-driver-muted dark:text-[#9FB0C3]">
          Select all categories shown on your driving licence.
        </p>
        <div className="grid gap-2 sm:grid-cols-2">
          {LICENCE_CATEGORIES.map((category) => (
            <label
              key={category.value}
              className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border border-driver-outline bg-driver-canvas px-3 py-2 text-sm text-driver-navy dark:border-[#223250] dark:bg-[#162338] dark:text-[#E6EDF5]"
            >
              <input
                type="checkbox"
                checked={values.categories.includes(category.value)}
                onChange={() => toggleCategory(category.value)}
                className="size-4 accent-driver-teal-deep"
              />
              {category.label}
            </label>
          ))}
        </div>
        {errors.categories && (
          <p className="text-xs text-error" role="alert">
            {errors.categories}
          </p>
        )}
      </fieldset>

      <div className="space-y-1.5">
        <label
          htmlFor="upi-id"
          className="text-sm font-semibold text-driver-navy dark:text-[#E6EDF5]"
        >
          UPI ID <span className="text-error">*</span>
        </label>
        <div className="relative">
          <Icon
            name="account_balance_wallet"
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xl text-driver-muted"
          />
          <input
            id="upi-id"
            name="upiId"
            value={values.upiId}
            onChange={(event) => update("upiId", event.currentTarget.value)}
            placeholder="name@bank"
            autoComplete="off"
            aria-invalid={Boolean(errors.upiId)}
            aria-describedby={errors.upiId ? "upi-id-error" : undefined}
            className={`${fieldClass} pl-11 ${errors.upiId ? "border-error" : ""}`}
          />
        </div>
        {errors.upiId && (
          <p id="upi-id-error" className="text-xs text-error" role="alert">
            {errors.upiId}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <h3 className="text-sm font-semibold text-driver-navy dark:text-[#E6EDF5]">
          Driving Licence Document
        </h3>
        <DriverDocumentUpload
          document={licenceDocument}
          onChange={(document) => {
            setLicenceDocument(document);
            setErrors((current) => ({ ...current, document: undefined }));
          }}
          error={errors.document}
        />
      </div>

      <div className="rounded-lg border border-driver-outline bg-driver-canvas p-3 text-sm text-driver-muted dark:border-[#223250] dark:bg-[#162338] dark:text-[#9FB0C3]">
        <Icon
          name="lock"
          className="mr-2 align-middle text-driver-teal-deep dark:text-driver-teal"
        />
        Your licence document is linked to your driver application only, not to
        any vehicle.
      </div>

      <Button
        type="submit"
        disabled={submitting || savingDraft}
        className="!h-11 !w-auto !rounded-full !bg-driver-amber !px-6 !text-driver-navy hover:!opacity-90"
      >
        {submitting ? "Submitting…" : "Continue to vehicle details"}
      </Button>
      {onSaveDraft && (
        <button
          type="button"
          disabled={submitting || savingDraft}
          onClick={() => void onSaveDraft(values, licenceDocument)}
          className="ml-3 min-h-11 rounded-full border border-driver-outline px-5 text-sm font-semibold text-driver-navy hover:bg-driver-canvas disabled:opacity-60 dark:border-[#223250] dark:text-[#E6EDF5]"
        >
          {savingDraft ? "Saving draft…" : "Save draft"}
        </button>
      )}
    </form>
  );
}
