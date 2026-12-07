import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import AuthenticatedNavbar from "../../../components/layout/AuthenticatedNavbar";
import Icon from "../../../components/ui/Icon";
import { authApi } from "../../auth/api/auth.api";
import { useAuth } from "../../auth/context/useAuth";
import DriverApplicationStepper from "../components/DriverApplicationStepper";
import LicenceDetailsForm from "../components/LicenceDetailsForm";
import VehicleCard from "../../vehicles/components/VehicleCard";
import VehicleForm from "../../vehicles/components/VehicleForm";
import { driverApi } from "../api/driver.api";
import type { DriverApplicationRecord } from "../api/driver.api";
import type {
  DriverDocumentState,
  LicenceDetails,
  StoredDocument,
} from "../types/driver.types";
import { vehicleApi } from "../../vehicles/api/vehicle.api";
import type {
  VehicleCatalogEntry,
  VehicleSubmission,
  VehicleSubmissionInput,
} from "../../vehicles/types/vehicle.types";

const emptyLicenceDetails: LicenceDetails = {
  licenceNumber: "",
  expiryDate: "",
  categories: [],
  upiId: "",
};

function applicationDetails(
  application: DriverApplicationRecord | null,
): LicenceDetails {
  if (!application) return emptyLicenceDetails;
  return {
    licenceNumber: application.draft_fields?.licence_number ?? "",
    expiryDate: application.licence_expiry_date?.slice(0, 10) ?? "",
    categories: application.licence_categories ?? [],
    upiId: application.draft_fields?.upi_id ?? "",
  };
}

function storedLicenceDocument(
  application: DriverApplicationRecord | null,
): DriverDocumentState {
  const document = application?.licence_document;
  if (!document) return null;
  return {
    id: document.id,
    filename: document.original_filename,
    status: document.status,
  } satisfies StoredDocument;
}

function replaceVehicle(
  vehicles: VehicleSubmission[],
  vehicle: VehicleSubmission,
) {
  return [vehicle, ...vehicles.filter((current) => current.id !== vehicle.id)];
}

export default function BecomeDriverPage() {
  const { updateUser } = useAuth();
  const [application, setApplication] =
    useState<DriverApplicationRecord | null>(null);
  const [vehicles, setVehicles] = useState<VehicleSubmission[]>([]);
  const [catalog, setCatalog] = useState<VehicleCatalogEntry[]>([]);
  const [editingVehicle, setEditingVehicle] =
    useState<VehicleSubmission | null>(null);
  const [showVehicleForm, setShowVehicleForm] = useState(false);
  const [confirmation, setConfirmation] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [savingDraft, setSavingDraft] = useState(false);
  const [updatingVehicleId, setUpdatingVehicleId] = useState<string | null>(
    null,
  );
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    async function loadApplication() {
      try {
        const [driverApplication, vehicleList, vehicleCatalog, me] =
          await Promise.all([
            driverApi.getMine(),
            vehicleApi.listMine(),
            vehicleApi.getCatalog(),
            authApi.getMe(),
          ]);
        if (!active) return;
        updateUser(me.data.user);
        setApplication(driverApplication);
        setVehicles(vehicleList);
        setCatalog(vehicleCatalog);
        const existingDraft = vehicleList.find(
          (vehicle) => vehicle.status === "draft",
        );
        if (existingDraft) {
          setEditingVehicle(existingDraft);
          setShowVehicleForm(driverApplication?.status === "APPROVED");
        }
      } catch (loadError) {
        if (active) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Unable to load your driver application.",
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    void loadApplication();
    return () => {
      active = false;
    };
  }, [reloadKey, updateUser]);

  const licenceDetails = useMemo(
    () => applicationDetails(application),
    [application],
  );
  const hasSubmittedLicence =
    application?.status === "PENDING" || application?.status === "APPROVED";
  const hasSubmittedVehicle = vehicles.some(
    (vehicle) => vehicle.status !== "draft",
  );

  async function saveLicenceDraft(
    details: LicenceDetails,
    document: DriverDocumentState,
  ) {
    setSavingDraft(true);
    setError("");
    try {
      const saved = await driverApi.saveDraft(details, document);
      setApplication({
        ...saved,
        draft_fields: {
          licence_number: details.licenceNumber,
          upi_id: details.upiId,
        },
      });
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : "Unable to save your driver application draft.",
      );
    } finally {
      setSavingDraft(false);
    }
  }

  async function submitLicence(
    details: LicenceDetails,
    document: DriverDocumentState,
  ) {
    setSubmitting(true);
    setError("");
    try {
      const saved = await driverApi.submit(
        details,
        document,
        application?.status === "REJECTED",
      );
      setApplication(saved);
      setShowVehicleForm(false);
      setEditingVehicle(null);
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Unable to submit your driver application.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function saveVehicleDraft(submission: VehicleSubmissionInput) {
    setSavingDraft(true);
    setError("");
    try {
      const saved = await vehicleApi.saveDraft(
        submission.details,
        submission.documents,
        catalog,
        editingVehicle?.status === "draft" ? editingVehicle.id : undefined,
      );
      setVehicles((current) => replaceVehicle(current, saved));
      setEditingVehicle(saved);
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : "Unable to save your vehicle draft.",
      );
    } finally {
      setSavingDraft(false);
    }
  }

  async function submitVehicle(submission: VehicleSubmissionInput) {
    setSubmitting(true);
    setError("");
    try {
      const saved = await vehicleApi.submit(
        submission.details,
        submission.documents,
        catalog,
        editingVehicle?.status === "draft" ? editingVehicle.id : undefined,
        editingVehicle?.status === "rejected" ? editingVehicle.id : undefined,
      );
      setVehicles((current) => replaceVehicle(current, saved));
      setEditingVehicle(null);
      setShowVehicleForm(false);
      setConfirmation(true);
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Unable to submit your vehicle.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function setVehicleAvailability(vehicleId: string, isActive: boolean) {
    setUpdatingVehicleId(vehicleId);
    setError("");
    try {
      const updatedIsActive = await vehicleApi.setAvailability(
        vehicleId,
        isActive,
      );
      setVehicles((current) =>
        current.map((vehicle) =>
          vehicle.id === vehicleId
            ? { ...vehicle, isActive: updatedIsActive }
            : vehicle,
        ),
      );
    } catch (availabilityError) {
      setError(
        availabilityError instanceof Error
          ? availabilityError.message
          : "Unable to update vehicle availability.",
      );
    } finally {
      setUpdatingVehicleId(null);
    }
  }

  const isLicenceStage =
    !application ||
    application.status === "DRAFT" ||
    application.status === "REJECTED";
  const isLicencePending = application?.status === "PENDING";

  return (
    <div className="flex min-h-screen flex-col bg-driver-canvas dark:bg-[#0B1220]">
      <AuthenticatedNavbar />
      <main className="mx-auto w-full max-w-7xl flex-1 space-y-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <header className="space-y-4">
          <div>
            <h1 className="text-2xl font-bold text-driver-navy dark:text-[#E6EDF5] sm:text-3xl">
              Become a RideMate Driver
            </h1>
            <p className="mt-2 max-w-3xl text-sm leading-6 text-driver-muted dark:text-[#9FB0C3]">
              Submit your licence for review first. Once an administrator
              approves it, add your vehicle and submit its documents for a
              separate review.
            </p>
          </div>
          <DriverApplicationStepper
            currentStep={application?.status === "APPROVED" ? 2 : 1}
            firstStepComplete={hasSubmittedLicence}
            secondStepComplete={hasSubmittedVehicle}
          />
        </header>

        {error && (
          <p
            className="rounded-lg border border-error/30 bg-error/5 p-3 text-sm text-error"
            role="alert"
          >
            {error}
          </p>
        )}

        {loading ? (
          <div className="rounded-xl border border-driver-outline bg-white p-8 text-sm text-driver-muted dark:border-[#223250] dark:bg-[#111C2E]">
            Loading your application…
          </div>
        ) : isLicenceStage ? (
          <div className="grid items-start gap-6 lg:grid-cols-12">
            <section className="space-y-4 lg:col-span-8">
              {application?.status === "REJECTED" && (
                <div className="rounded-xl border border-error/30 bg-error/5 p-4 text-sm text-error">
                  <p className="font-semibold">Changes requested</p>
                  <p className="mt-1">
                    {application.rejection_reason ??
                      "Update the application details and resubmit."}
                  </p>
                </div>
              )}
              <LicenceDetailsForm
                key={application?.id ?? "new-driver-application"}
                initialDetails={licenceDetails}
                initialDocument={storedLicenceDocument(application)}
                onSubmit={submitLicence}
                onSaveDraft={saveLicenceDraft}
                submitting={submitting}
                savingDraft={savingDraft}
              />
            </section>
            <aside className="space-y-5 lg:col-span-4">
              <section className="space-y-4 rounded-xl border border-driver-outline bg-white p-5 dark:border-[#223250] dark:bg-[#111C2E]">
                <h2 className="text-lg font-semibold text-driver-navy dark:text-[#E6EDF5]">
                  Driver verification
                </h2>
                <p className="text-sm leading-6 text-driver-muted dark:text-[#9FB0C3]">
                  Your licence document is private and linked to your driver
                  application. You can add a vehicle after your licence has been
                  approved by an administrator.
                </p>
                <p className="rounded-lg border border-driver-outline bg-driver-canvas p-3 text-xs leading-5 text-driver-muted dark:border-[#223250] dark:bg-[#162338] dark:text-[#9FB0C3]">
                  Driver mode is enabled only after your licence and at least
                  one vehicle are approved and usable.
                </p>
              </section>
            </aside>
          </div>
        ) : isLicencePending ? (
          <section className="mx-auto max-w-3xl space-y-5 rounded-xl border border-driver-outline bg-white p-6 dark:border-[#223250] dark:bg-[#111C2E]">
            <div className="flex items-start gap-3">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-driver-amber/15 text-driver-navy dark:text-driver-amber">
                <Icon name="schedule" className="text-2xl" />
              </span>
              <div>
                <h2 className="font-semibold text-driver-navy dark:text-[#E6EDF5]">
                  Licence verification is in progress
                </h2>
                <p className="mt-2 text-sm leading-6 text-driver-muted dark:text-[#9FB0C3]">
                  You can add a vehicle once an administrator approves your
                  driving licence. Refresh this page to check for an update.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setReloadKey((key) => key + 1)}
              className="inline-flex min-h-10 items-center gap-2 rounded-full border border-driver-outline px-4 text-sm font-semibold text-driver-navy hover:bg-driver-canvas dark:border-[#31445F] dark:text-[#E6EDF5] dark:hover:bg-[#162338]"
            >
              <Icon name="refresh" />
              Refresh status
            </button>
          </section>
        ) : (
          <div className="grid items-start gap-6 lg:grid-cols-12">
            <section className="space-y-5 lg:col-span-8">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold text-driver-teal-deep dark:text-driver-teal">
                    Driver application · Licence{" "}
                    {application?.status.toLowerCase()}
                  </p>
                  <h2 className="mt-1 text-2xl font-bold text-driver-navy dark:text-[#E6EDF5]">
                    Vehicle details
                  </h2>
                  <p className="mt-2 text-sm text-driver-muted dark:text-[#9FB0C3]">
                    Your licence review and each vehicle review are tracked
                    independently.
                  </p>
                </div>
                {!showVehicleForm && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingVehicle(
                        vehicles.find(
                          (vehicle) => vehicle.status === "draft",
                        ) ?? null,
                      );
                      setShowVehicleForm(true);
                    }}
                    className="inline-flex min-h-11 items-center gap-2 rounded-full bg-driver-teal-deep px-5 font-semibold text-white hover:opacity-90 dark:bg-driver-teal dark:text-[#0B1F33]"
                  >
                    <Icon name="add" />
                    Add vehicle
                  </button>
                )}
              </div>

              {showVehicleForm ? (
                catalog.length === 0 ? (
                  <p
                    className="rounded-xl border border-driver-outline bg-white p-5 text-sm text-driver-muted dark:border-[#223250] dark:bg-[#111C2E]"
                    role="status"
                  >
                    No active vehicle models are available. Please try again
                    later.
                  </p>
                ) : (
                  <VehicleForm
                    key={editingVehicle?.id ?? "new-vehicle"}
                    initialSubmission={editingVehicle ?? undefined}
                    catalog={catalog}
                    onSubmit={submitVehicle}
                    onSaveDraft={
                      editingVehicle?.status === "rejected"
                        ? undefined
                        : saveVehicleDraft
                    }
                    saving={submitting}
                    savingDraft={savingDraft}
                    onCancel={() => {
                      setShowVehicleForm(false);
                      setEditingVehicle(null);
                    }}
                  />
                )
              ) : vehicles.length === 0 ? (
                <section className="rounded-xl border border-dashed border-driver-outline bg-white px-5 py-10 text-center dark:border-[#223250] dark:bg-[#111C2E]">
                  <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-driver-tint text-driver-teal-deep dark:bg-[#13353A] dark:text-driver-teal">
                    <Icon name="directions_car" className="text-2xl" />
                  </span>
                  <h3 className="mt-4 font-semibold text-driver-navy dark:text-[#E6EDF5]">
                    No vehicles added yet
                  </h3>
                  <p className="mx-auto mt-1 max-w-md text-sm text-driver-muted dark:text-[#9FB0C3]">
                    Add your vehicle and upload the required documents to begin
                    its separate admin review.
                  </p>
                </section>
              ) : (
                <section className="space-y-4" aria-label="Your vehicles">
                  {vehicles.map((vehicle) => (
                    <VehicleCard
                      key={vehicle.id}
                      vehicle={vehicle}
                      isUpdatingAvailability={updatingVehicleId === vehicle.id}
                      onSetAvailability={setVehicleAvailability}
                      onEdit={(selected) => {
                        setEditingVehicle(selected);
                        setShowVehicleForm(true);
                      }}
                    />
                  ))}
                </section>
              )}
            </section>

            <aside className="space-y-5 lg:col-span-4">
              <section className="space-y-4 rounded-xl border border-driver-outline bg-white p-5 dark:border-[#223250] dark:bg-[#111C2E]">
                <h2 className="text-lg font-semibold text-driver-navy dark:text-[#E6EDF5]">
                  Application status
                </h2>
                <div className="flex items-start gap-3 text-sm">
                  <Icon
                    name={hasSubmittedLicence ? "check_circle" : "schedule"}
                    className="text-driver-teal-deep dark:text-driver-teal"
                  />
                  <p className="text-driver-muted dark:text-[#9FB0C3]">
                    Licence application:{" "}
                    <strong className="text-driver-navy dark:text-[#E6EDF5]">
                      {application?.status}
                    </strong>
                  </p>
                </div>
                <div className="flex items-start gap-3 text-sm">
                  <Icon
                    name={hasSubmittedVehicle ? "check_circle" : "schedule"}
                    className="text-driver-teal-deep dark:text-driver-teal"
                  />
                  <p className="text-driver-muted dark:text-[#9FB0C3]">
                    Vehicle review:{" "}
                    <strong className="text-driver-navy dark:text-[#E6EDF5]">
                      {vehicles.some((vehicle) => vehicle.status === "pending")
                        ? "Pending"
                        : hasSubmittedVehicle
                          ? "Submitted"
                          : "Not submitted"}
                    </strong>
                  </p>
                </div>
                <p className="rounded-lg border border-driver-outline bg-driver-canvas p-3 text-xs leading-5 text-driver-muted dark:border-[#223250] dark:bg-[#162338] dark:text-[#9FB0C3]">
                  Admin approval is required before a vehicle can be activated
                  for driver mode.
                </p>
              </section>
            </aside>
          </div>
        )}
      </main>
      <footer className="border-t border-driver-outline bg-driver-navy px-4 py-6 text-sm text-white dark:border-[#223250] dark:bg-[#060D18]">
        <div className="mx-auto flex max-w-7xl flex-wrap justify-between gap-3">
          <p>© 2026 RideMate Inc. All rights reserved.</p>
          <div className="flex gap-5">
            <Link to="/#faq" className="hover:underline">
              Help & FAQ
            </Link>
            <Link to="/#safety" className="hover:underline">
              Safety
            </Link>
          </div>
        </div>
      </footer>

      {confirmation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-driver-navy/60 p-4">
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="vehicle-submission-confirmation-title"
            className="w-full max-w-md rounded-xl border border-driver-outline bg-white p-6 shadow-xl dark:border-[#223250] dark:bg-[#111C2E]"
          >
            <div className="flex items-start gap-3">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-driver-tint text-driver-teal-deep dark:bg-[#13353A] dark:text-driver-teal">
                <Icon name="schedule" className="text-2xl" />
              </span>
              <div>
                <h2
                  id="vehicle-submission-confirmation-title"
                  className="font-semibold text-driver-navy dark:text-[#E6EDF5]"
                >
                  Vehicle submitted for admin review
                </h2>
                <p className="mt-2 text-sm leading-6 text-driver-muted dark:text-[#9FB0C3]">
                  Your vehicle and documents are saved. The vehicle remains
                  pending until an administrator reviews them.
                </p>
              </div>
            </div>
            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setConfirmation(false)}
                className="min-h-10 rounded-full bg-driver-teal-deep px-5 text-sm font-semibold text-white hover:opacity-90 dark:bg-driver-teal dark:text-[#0B1F33]"
              >
                View application
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
