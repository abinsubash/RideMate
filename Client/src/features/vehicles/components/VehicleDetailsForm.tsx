import Icon from "../../../components/ui/Icon";
import { VEHICLE_TYPES } from "../data/vehicle.data";
import type {
  VehicleCatalogEntry,
  VehicleFormValues,
} from "../types/vehicle.types";
interface VehicleDetailsFormProps {
  values: VehicleFormValues;
  catalog: VehicleCatalogEntry[];
  errors: Partial<Record<keyof VehicleFormValues, string>>;
  onChange: (field: keyof VehicleFormValues, value: string) => void;
}
const fieldClass =
  "min-h-11 w-full rounded-lg border border-driver-outline bg-white px-3 py-2.5 text-sm text-driver-navy outline-none transition focus:border-driver-teal-deep focus:ring-2 focus:ring-driver-teal/20 dark:border-[#223250] dark:bg-[#0B1220] dark:text-[#E6EDF5]";
function Field({
  id,
  label,
  value,
  onChange,
  error,
  type = "text",
  ...attributes
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  type?: string;
  min?: string | number;
  max?: string | number;
  placeholder?: string;
  inputMode?: "numeric" | "text";
}) {
  return (
    <div className="space-y-1.5">
      <label
        htmlFor={id}
        className="text-sm font-semibold text-driver-navy dark:text-[#E6EDF5]"
      >
        {label} <span className="text-error">*</span>
      </label>
      <input
        id={id}
        type={type}
        value={value}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        onChange={(event) => onChange(event.currentTarget.value)}
        className={`${fieldClass} ${error ? "border-error" : ""}`}
        {...attributes}
      />
      {error && (
        <p id={`${id}-error`} className="text-xs text-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
function SelectField({
  id,
  label,
  value,
  options,
  placeholder,
  onChange,
  error,
  disabled = false,
}: {
  id: string;
  label: string;
  value: string;
  options: { value: string; label: string }[];
  placeholder: string;
  onChange: (value: string) => void;
  error?: string;
  disabled?: boolean;
}) {
  return (
    <div className="space-y-1.5">
      <label
        htmlFor={id}
        className="text-sm font-semibold text-driver-navy dark:text-[#E6EDF5]"
      >
        {label} <span className="text-error">*</span>
      </label>
      <select
        id={id}
        value={value}
        disabled={disabled}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        onChange={(event) => onChange(event.currentTarget.value)}
        className={`${fieldClass} disabled:cursor-not-allowed disabled:opacity-60 ${error ? "border-error" : ""}`}
      >
        <option value="">{placeholder}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {error && (
        <p id={`${id}-error`} className="text-xs text-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

export default function VehicleDetailsForm({
  values,
  catalog,
  errors,
  onChange,
}: VehicleDetailsFormProps) {
  const makes = values.type
    ? [
        ...new Set(
          catalog.filter((entry) => entry.type === values.type).map(
            (entry) => entry.make,
          ),
        ),
      ].map((make) => ({ value: make, label: make }))
    : [];
  const models =
    values.type && values.make
      ? catalog.filter(
          (entry) => entry.type === values.type && entry.make === values.make,
        ).map((entry) => ({ value: entry.model, label: entry.model }))
      : [];
  const selectedModel = catalog.find(
    (entry) =>
      entry.type === values.type &&
      entry.make === values.make &&
      entry.model === values.model,
  );

  function update(field: keyof VehicleFormValues) {
    return (value: string) => onChange(field, value);
  }
  return (
    <section className="space-y-6 rounded-xl border border-driver-outline bg-white p-5 shadow-sm dark:border-[#223250] dark:bg-[#111C2E] sm:p-7">
      <header className="border-b border-driver-outline pb-4 dark:border-[#223250]">
        <p className="text-xs font-semibold uppercase tracking-wide text-driver-teal-deep dark:text-driver-teal">
          Vehicle details
        </p>
        <h2 className="mt-1 text-xl font-semibold text-driver-navy dark:text-[#E6EDF5]">
          Vehicle Information
        </h2>
        <p className="mt-1 text-sm text-driver-muted dark:text-[#9FB0C3]">
          Choose your vehicle type, make, and model, then add registration and
          ownership details.
        </p>
      </header>

      <div className="grid gap-5 md:grid-cols-2">
        <SelectField
          id="vehicle-type"
          label="Vehicle Type"
          value={values.type}
          placeholder="Select vehicle type"
          options={VEHICLE_TYPES}
          onChange={(value) => {
            onChange("type", value);
            onChange("make", "");
            onChange("model", "");
            onChange("seats", "");
          }}
          error={errors.type}
        />
        <SelectField
          id="vehicle-make"
          label="Make"
          value={values.make}
          placeholder="Select make"
          options={makes}
          disabled={!values.type}
          onChange={(value) => {
            onChange("make", value);
            onChange("model", "");
            onChange("seats", "");
          }}
          error={errors.make}
        />
        <SelectField
          id="vehicle-model"
          label="Model"
          value={values.model}
          placeholder="Select model"
          options={models}
          disabled={!values.make}
          onChange={(value) => {
            onChange("model", value);
            onChange("seats", "");
          }}
          error={errors.model}
        />
        <Field
          id="vehicle-colour"
          label="Vehicle Colour"
          placeholder="e.g. White, Silver"
          value={values.colour}
          onChange={update("colour")}
          error={errors.colour}
        />
        <Field
          id="vehicle-registration"
          label="Vehicle Registration Plate"
          placeholder="e.g. KL 11 AB 1234"
          value={values.registrationNumber}
          onChange={update("registrationNumber")}
          error={errors.registrationNumber}
        />
        <div>
          <Field
            id="vehicle-seats"
            label="Number of Seats"
            type="number"
            min={1}
            max={selectedModel?.maxSeats ?? ""}
            inputMode="numeric"
            value={values.seats}
            onChange={update("seats")}
            error={errors.seats}
          />
          {selectedModel && (
            <p className="mt-1.5 flex items-center gap-1 text-xs text-driver-muted dark:text-[#9FB0C3]">
              <Icon name="info" />
              Maximum supported seats for this model: {selectedModel.maxSeats}
            </p>
          )}
        </div>
      </div>
      <fieldset className="space-y-3">
        <legend className="text-sm font-semibold text-driver-navy dark:text-[#E6EDF5]">
          Ownership Type <span className="text-error">*</span>
        </legend>
        <div className="grid gap-3 sm:grid-cols-2">
          {(["OWN", "RENTAL"] as const).map((ownership) => (
            <label
              key={ownership}
              className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors ${
                values.ownership === ownership
                  ? "border-driver-teal bg-driver-tint/60 dark:bg-[#13353A]"
                  : "border-driver-outline bg-driver-canvas dark:border-[#223250] dark:bg-[#162338]"
              }`}
            >
              <input
                type="radio"
                name="vehicle-ownership"
                value={ownership}
                checked={values.ownership === ownership}
                onChange={() => onChange("ownership", ownership)}
                className="mt-1 accent-driver-teal-deep"
              />
              <span>
                <span className="block font-semibold text-driver-navy dark:text-[#E6EDF5]">
                  {ownership}
                </span>
                <span className="mt-1 block text-xs text-driver-muted dark:text-[#9FB0C3]">
                  {ownership === "OWN"
                    ? "Vehicle is registered in your name"
                    : "Requires rental dates and agreement"}
                </span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      {values.ownership === "RENTAL" && (
        <div className="space-y-4 rounded-xl border border-driver-outline bg-driver-canvas p-4 dark:border-[#223250] dark:bg-[#162338]">
          <h3 className="font-semibold text-driver-navy dark:text-[#E6EDF5]">
            Rental Details
          </h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              id="rental-start"
              label="Rental Start Date"
              type="date"
              value={values.rentalStartDate}
              onChange={update("rentalStartDate")}
              error={errors.rentalStartDate}
            />
            <Field
              id="rental-end"
              label="Rental End Date"
              type="date"
              value={values.rentalEndDate}
              onChange={update("rentalEndDate")}
              error={errors.rentalEndDate}
            />
          </div>
        </div>
      )}
    </section>
  );
}
