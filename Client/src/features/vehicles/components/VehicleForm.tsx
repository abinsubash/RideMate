import { useState, type FormEvent } from "react";
import Icon from "../../../components/ui/Icon";
import Button from "../../../components/ui/Button";
import VehicleDetailsForm from "./VehicleDetailsForm";
import VehicleDocumentUpload from "./VehicleDocumentUpload";
import { VEHICLE_DOCUMENTS } from "../data/vehicle.data";
import { validateVehicleDetails } from "../schemas/vehicle.schema";
import type {
  VehicleCatalogEntry,
  VehicleDocumentType,
  VehicleFormValues,
  VehicleSubmission,
  VehicleSubmissionInput,
} from "../types/vehicle.types";

interface VehicleFormProps {
  onSubmit: (vehicle: VehicleSubmissionInput) => void | Promise<void>;
  onSaveDraft?: (vehicle: VehicleSubmissionInput) => void | Promise<void>;
  catalog: VehicleCatalogEntry[];
  onCancel?: () => void;
  initialSubmission?: VehicleSubmission;
  saving?: boolean;
  savingDraft?: boolean;
}

const emptyValues: VehicleFormValues = {
  type: "",
  make: "",
  model: "",
  colour: "",
  registrationNumber: "",
  seats: "",
  ownership: "OWN",
  rentalStartDate: "",
  rentalEndDate: "",
  insuranceExpiryDate: "",
  pollutionExpiryDate: "",
};

export default function VehicleForm({
  onSubmit,
  onSaveDraft,
  catalog,
  onCancel,
  initialSubmission,
  saving = false,
  savingDraft = false,
}: VehicleFormProps) {
  const [values, setValues] = useState(
    initialSubmission?.details ?? emptyValues,
  );
  const [documents, setDocuments] = useState<VehicleSubmission["documents"]>(
    initialSubmission?.documents ?? {},
  );
  const [errors, setErrors] = useState<
    Partial<Record<keyof VehicleFormValues | VehicleDocumentType, string>>
  >({});
  const [submitError, setSubmitError] = useState("");

  function update(field: keyof VehicleFormValues, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const detailErrors = validateVehicleDetails(values, catalog);
    const documentErrors: typeof errors = {};
    for (const document of VEHICLE_DOCUMENTS) {
      if (
        !documents[document.type] ||
        documents[document.type]?.status === "REJECTED"
      ) {
        documentErrors[document.type] =
          `Select your ${document.label} document.`;
      }
    }
    if (
      values.ownership === "RENTAL" &&
      (!documents.rentalAgreement ||
        documents.rentalAgreement.status === "REJECTED")
    ) {
      documentErrors.rentalAgreement = "Select your rental agreement document.";
    }
    const nextErrors = { ...detailErrors, ...documentErrors };
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setSubmitError("Check the highlighted fields before submitting.");
      return;
    }
    setSubmitError("");
    void onSubmit({ details: values, documents });
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="space-y-6">
      <VehicleDetailsForm
        values={values}
        catalog={catalog}
        errors={errors}
        onChange={update}
      />

      {values.ownership === "RENTAL" && (
        <section className="space-y-4 rounded-xl border border-driver-outline bg-white p-5 shadow-sm dark:border-[#223250] dark:bg-[#111C2E] sm:p-7">
          <header className="flex items-center gap-2">
            <Icon
              name="assignment"
              className="text-xl text-driver-teal-deep dark:text-driver-teal"
            />
            <h2 className="text-lg font-semibold text-driver-navy dark:text-[#E6EDF5]">
              Rental Agreement
            </h2>
          </header>
          <VehicleDocumentUpload
            label="Rental Agreement"
            uploadLabel="Upload Agreement"
            document={documents.rentalAgreement}
            onChange={(document) =>
              setDocuments((current) => ({
                ...current,
                rentalAgreement: document,
              }))
            }
            error={errors.rentalAgreement}
          />
        </section>
      )}

      <section className="space-y-5 rounded-xl border border-driver-outline bg-white p-5 shadow-sm dark:border-[#223250] dark:bg-[#111C2E] sm:p-7">
        <header className="border-b border-driver-outline pb-4 dark:border-[#223250]">
          <h2 className="text-xl font-semibold text-driver-navy dark:text-[#E6EDF5]">
            Vehicle Documents
          </h2>
          <p className="mt-1 text-sm text-driver-muted dark:text-[#9FB0C3]">
            Choose each document separately. JPG, PNG, or PDF · maximum 5 MB.
          </p>
        </header>
        <div className="space-y-4">
          {VEHICLE_DOCUMENTS.map((document) => (
            <div key={document.type} className="space-y-3">
              <VehicleDocumentUpload
                label={document.label}
                uploadLabel={document.uploadLabel}
                document={documents[document.type]}
                onChange={(selected) =>
                  setDocuments((current) => ({
                    ...current,
                    [document.type]: selected,
                  }))
                }
                error={errors[document.type]}
              />
              {document.type === "insurance" && (
                <DateField
                  id="insurance-expiry"
                  label="Insurance Expiry Date"
                  value={values.insuranceExpiryDate}
                  error={errors.insuranceExpiryDate}
                  onChange={(value) => update("insuranceExpiryDate", value)}
                />
              )}
              {document.type === "puc" && (
                <DateField
                  id="puc-expiry"
                  label="Pollution Certificate Expiry Date"
                  value={values.pollutionExpiryDate}
                  error={errors.pollutionExpiryDate}
                  onChange={(value) => update("pollutionExpiryDate", value)}
                />
              )}
            </div>
          ))}
        </div>
      </section>

      {submitError && (
        <p
          className="rounded-lg border border-error/30 bg-error/5 p-3 text-sm text-error"
          role="alert"
        >
          {submitError}
        </p>
      )}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-driver-outline bg-white p-4 dark:border-[#223250] dark:bg-[#111C2E]">
        {onCancel && (
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            className="!h-11 !w-auto !rounded-full !px-5"
          >
            Cancel
          </Button>
        )}
        {onSaveDraft && (
          <Button
            type="button"
            variant="outline"
            disabled={saving || savingDraft}
            onClick={() => void onSaveDraft({ details: values, documents })}
            className="!h-11 !w-auto !rounded-full !px-5"
          >
            {savingDraft ? "Saving draft…" : "Save draft"}
          </Button>
        )}
        <Button
          type="submit"
          disabled={saving || savingDraft}
          className="!ml-auto !h-11 !w-auto !rounded-full !bg-driver-amber !px-6 !text-driver-navy hover:!opacity-90"
        >
          {saving
            ? "Submitting…"
            : initialSubmission?.status === "rejected"
              ? "Resubmit vehicle for review"
              : "Submit vehicle for review"}
        </Button>
      </div>
    </form>
  );
}

function DateField({
  id,
  label,
  value,
  error,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  error?: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="max-w-sm space-y-1.5">
      <label
        htmlFor={id}
        className="text-sm font-semibold text-driver-navy dark:text-[#E6EDF5]"
      >
        {label} <span className="text-error">*</span>
      </label>
      <input
        id={id}
        type="date"
        value={value}
        onChange={(event) => onChange(event.currentTarget.value)}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        className={`min-h-11 w-full rounded-lg border bg-white px-3 py-2.5 text-sm text-driver-navy outline-none focus:border-driver-teal-deep focus:ring-2 focus:ring-driver-teal/20 dark:bg-[#0B1220] dark:text-[#E6EDF5] ${
          error ? "border-error" : "border-driver-outline dark:border-[#223250]"
        }`}
      />
      {error && (
        <p id={`${id}-error`} className="text-xs text-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
