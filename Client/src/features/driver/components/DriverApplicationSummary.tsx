import Icon from "../../../components/ui/Icon";
import type { LicenceDetails } from "../types/driver.types";

interface DriverApplicationSummaryProps {
  licence: LicenceDetails;
  documentName?: string;
  submittedAt?: string;
}

export default function DriverApplicationSummary({
  licence,
  documentName,
  submittedAt,
}: DriverApplicationSummaryProps) {
  return (
    <section className="rounded-xl border border-driver-outline bg-white p-5 dark:border-[#223250] dark:bg-[#111C2E]">
      <div className="mb-4 flex items-center gap-2">
        <Icon name="badge" className="text-xl text-driver-teal-deep dark:text-driver-teal" />
        <h2 className="font-semibold text-driver-navy dark:text-[#E6EDF5]">
          Licence application summary
        </h2>
      </div>
      <dl className="grid gap-4 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-driver-muted dark:text-[#9FB0C3]">Licence number</dt>
          <dd className="mt-1 font-medium text-driver-navy dark:text-[#E6EDF5]">
            {`•••• ${licence.licenceNumber.slice(-4)}`}
          </dd>
        </div>
        <div>
          <dt className="text-driver-muted dark:text-[#9FB0C3]">Expiry date</dt>
          <dd className="mt-1 font-medium text-driver-navy dark:text-[#E6EDF5]">
            {licence.expiryDate}
          </dd>
        </div>
        <div>
          <dt className="text-driver-muted dark:text-[#9FB0C3]">Categories</dt>
          <dd className="mt-1 font-medium text-driver-navy dark:text-[#E6EDF5]">
            {licence.categories.join(", ")}
          </dd>
        </div>
        <div>
          <dt className="text-driver-muted dark:text-[#9FB0C3]">UPI ID</dt>
          <dd className="mt-1 font-medium text-driver-navy dark:text-[#E6EDF5]">
            {licence.upiId.replace(/^(.{2}).*(@.*)$/, "$1••••$2")}
          </dd>
        </div>
        <div className="sm:col-span-2">
          <dt className="text-driver-muted dark:text-[#9FB0C3]">
            Driving licence document
          </dt>
          <dd className="mt-1 flex items-center gap-2 font-medium text-driver-navy dark:text-[#E6EDF5]">
            <Icon name="description" />
            {documentName ?? "Not selected"}
          </dd>
        </div>
      </dl>
      {submittedAt && (
        <p className="mt-4 border-t border-driver-outline pt-3 text-xs text-driver-muted dark:border-[#223250] dark:text-[#9FB0C3]">
          Submitted {submittedAt}
        </p>
      )}
    </section>
  );
}
