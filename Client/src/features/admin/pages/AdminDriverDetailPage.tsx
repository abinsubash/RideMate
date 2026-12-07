import { useEffect, useRef, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import Icon from "../../../components/ui/Icon";
import AdminPrivateDocument from "../components/AdminPrivateDocument";
import AdminRejectReasonDialog from "../components/AdminRejectReasonDialog";
import AdminVerificationStatusBadge from "../components/AdminVerificationStatusBadge";
import { adminDriverApi } from "../api/adminDriver.api";
import { adminVehicleApi } from "../api/adminVehicle.api";
import type { AdminDriverDetails } from "../types/adminDriver.types";

type RejectTarget =
  | { type: "driver" }
  | { type: "vehicle"; id: string }
  | { type: "document"; id: string };

function formatDate(value: string | null | undefined) {
  if (!value) return "—";
  return new Date(value).toLocaleDateString();
}

function InfoField({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs font-medium text-[#5B6B7C] dark:text-[#9FB0C3]">
        {label}
      </dt>
      <dd className="mt-1 break-words text-sm font-medium text-[#0B1F33] dark:text-[#E6EDF5]">
        {value || "—"}
      </dd>
    </div>
  );
}

export default function AdminDriverDetailPage() {
  const { driverId = "" } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedVehicleId = searchParams.get("vehicleId");
  const [loadState, setLoadState] = useState<{
    requestKey: string;
    application: AdminDriverDetails | null;
    error: string;
  } | null>(null);
  const [isReviewing, setIsReviewing] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [rejectTarget, setRejectTarget] = useState<RejectTarget | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const selectedVehicleRef = useRef<HTMLElement | null>(null);
  const requestKey = `${driverId}:${reloadKey}`;
  const currentLoad = loadState?.requestKey === requestKey ? loadState : null;
  const application = currentLoad?.application ?? null;
  const isLoading = currentLoad === null;
  const loadError = currentLoad?.error ?? "";
  const visibleError = error || loadError;

  useEffect(() => {
    let active = true;
    adminDriverApi
      .get(driverId)
      .then((details) => {
        if (active) {
          setLoadState({
            requestKey,
            application: details,
            error: "",
          });
        }
      })
      .catch((loadError: unknown) => {
        if (active) {
          setLoadState({
            requestKey,
            application: null,
            error:
              loadError instanceof Error
                ? loadError.message
                : "Unable to load this driver application.",
          });
        }
      });
    return () => {
      active = false;
    };
  }, [driverId, reloadKey, requestKey]);

  useEffect(() => {
    if (!selectedVehicleId || !application) return;
    const timer = window.setTimeout(() => {
      selectedVehicleRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    }, 100);
    return () => window.clearTimeout(timer);
  }, [application, selectedVehicleId]);

  async function reviewDriver(
    decision: "APPROVE" | "REJECT",
    rejectionReason?: string,
  ) {
    setIsReviewing(true);
    setError("");
    setNotice("");
    try {
      await adminDriverApi.review(driverId, {
        decision,
        ...(rejectionReason ? { rejectionReason } : {}),
      });
      setRejectTarget(null);
      setNotice(
        decision === "APPROVE"
          ? "Driver licence approved."
          : "Driver licence rejected.",
      );
      setReloadKey((key) => key + 1);
    } catch (reviewError) {
      setError(
        reviewError instanceof Error
          ? reviewError.message
          : "Unable to update the driver review.",
      );
    } finally {
      setIsReviewing(false);
    }
  }

  async function reviewVehicle(
    vehicleId: string,
    decision: "APPROVE" | "REJECT",
    rejectionReason?: string,
  ) {
    setIsReviewing(true);
    setError("");
    setNotice("");
    try {
      await adminVehicleApi.review(vehicleId, {
        decision,
        ...(rejectionReason ? { rejectionReason } : {}),
      });
      setRejectTarget(null);
      setNotice(
        decision === "APPROVE"
          ? "Vehicle approved. Availability remains controlled by the driver."
          : "Vehicle rejected.",
      );
      setReloadKey((key) => key + 1);
    } catch (reviewError) {
      setError(
        reviewError instanceof Error
          ? reviewError.message
          : "Unable to update the vehicle review.",
      );
    } finally {
      setIsReviewing(false);
    }
  }

  async function reviewDocument(
    documentId: string,
    decision: "APPROVE" | "REJECT",
    rejectionReason?: string,
  ) {
    setIsReviewing(true);
    setError("");
    setNotice("");
    try {
      await adminDriverApi.reviewDocument(
        documentId,
        decision === "APPROVE" ? "APPROVED" : "REJECTED",
        rejectionReason,
      );
      setRejectTarget(null);
      setNotice(
        decision === "APPROVE" ? "Document approved." : "Document rejected.",
      );
      setReloadKey((key) => key + 1);
    } catch (reviewError) {
      setError(
        reviewError instanceof Error
          ? reviewError.message
          : "Unable to update the document review.",
      );
    } finally {
      setIsReviewing(false);
    }
  }

  async function confirmRejection(reason: string) {
    if (!rejectTarget) return;
    const normalizedReason = reason.trim();
    if (rejectTarget.type === "driver") {
      await reviewDriver("REJECT", normalizedReason || undefined);
    } else if (rejectTarget.type === "vehicle") {
      await reviewVehicle(
        rejectTarget.id,
        "REJECT",
        normalizedReason || undefined,
      );
    } else {
      await reviewDocument(
        rejectTarget.id,
        "REJECT",
        normalizedReason || undefined,
      );
    }
  }

  function selectVehicle(vehicleId: string) {
    setSearchParams((current) => {
      current.set("vehicleId", vehicleId);
      return current;
    });
  }

  return (
    <div className="space-y-6">
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm">
        <Link
          to="/admin/drivers"
          className="font-medium text-[#006B5D] hover:underline dark:text-[#2DD4BF]"
        >
          Driver verification
        </Link>
        <Icon name="chevron_right" className="text-[#8291A0]" />
        <span className="text-[#5B6B7C] dark:text-[#9FB0C3]">
          Application review
        </span>
      </nav>

      {visibleError && (
        <section
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200"
        >
          <p>{visibleError}</p>
          <button
            type="button"
            onClick={() => {
              setError("");
              setReloadKey((key) => key + 1);
            }}
            className="font-semibold underline"
          >
            Retry
          </button>
        </section>
      )}
      {notice && (
        <p
          role="status"
          className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200"
        >
          {notice}
        </p>
      )}

      {isLoading ? (
        <div
          role="status"
          className="flex min-h-56 items-center justify-center gap-2 rounded-xl border border-[#E2E8F0] bg-white text-sm text-[#5B6B7C] dark:border-[#223250] dark:bg-[#111C2E] dark:text-[#9FB0C3]"
        >
          <Icon name="progress_activity" className="animate-spin text-xl" />
          Loading driver details and submitted vehicles...
        </div>
      ) : application ? (
        <>
          <header className="flex flex-col justify-between gap-4 rounded-xl bg-[#0B1F33] p-5 text-white sm:flex-row sm:items-center sm:p-7">
            <div className="flex items-center gap-4">
              {application.profile.avatar_url ? (
                <img
                  src={application.profile.avatar_url}
                  alt=""
                  className="size-14 rounded-full object-cover"
                />
              ) : (
                <span className="flex size-14 items-center justify-center rounded-full bg-white/10 text-xl font-bold">
                  {application.profile.name.slice(0, 1).toUpperCase()}
                </span>
              )}
              <div>
                <p className="text-sm text-[#B9DAD4]">Driver application</p>
                <h1 className="mt-1 text-2xl font-bold">
                  {application.profile.name}
                </h1>
                <p className="mt-1 text-sm text-[#D4E1EA]">
                  {application.profile.email}
                </p>
              </div>
            </div>
            <AdminVerificationStatusBadge status={application.status} />
          </header>

          <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.3fr)_minmax(20rem,0.7fr)]">
            <div className="space-y-6">
              <section className="space-y-4 rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-sm dark:border-[#223250] dark:bg-[#111C2E]">
                <div>
                  <h2 className="text-lg font-bold text-[#0B1F33] dark:text-[#E6EDF5]">
                    Driver profile
                  </h2>
                  <p className="mt-1 text-sm text-[#5B6B7C] dark:text-[#9FB0C3]">
                    Account and contact information attached to this
                    application.
                  </p>
                </div>
                <dl className="grid gap-4 sm:grid-cols-2">
                  <InfoField
                    label="Full name"
                    value={application.profile.name}
                  />
                  <InfoField label="Email" value={application.profile.email} />
                  <InfoField
                    label="Phone"
                    value={application.profile.phone ?? "—"}
                  />
                  <InfoField
                    label="Gender"
                    value={application.profile.gender ?? "—"}
                  />
                  <InfoField
                    label="Date of birth"
                    value={formatDate(application.profile.date_of_birth)}
                  />
                  <InfoField
                    label="Location"
                    value={application.profile.location ?? "—"}
                  />
                  <InfoField
                    label="Account status"
                    value={application.profile.account_status}
                  />
                  <InfoField
                    label="Member since"
                    value={formatDate(application.profile.created_at)}
                  />
                  <InfoField
                    label="Bio"
                    value={application.profile.bio ?? "—"}
                  />
                </dl>
              </section>

              <section className="space-y-4 rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-sm dark:border-[#223250] dark:bg-[#111C2E]">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-bold text-[#0B1F33] dark:text-[#E6EDF5]">
                      Driving licence
                    </h2>
                    <p className="mt-1 text-sm text-[#5B6B7C] dark:text-[#9FB0C3]">
                      Licence number is masked. The full decrypted number is
                      never included in this admin response.
                    </p>
                  </div>
                  <AdminVerificationStatusBadge status={application.status} />
                </div>
                <dl className="grid gap-4 sm:grid-cols-2">
                  <InfoField
                    label="Licence number"
                    value={application.licence.number_masked ?? "Unavailable"}
                  />
                  <InfoField
                    label="Expiry date"
                    value={formatDate(application.licence.expiry_date)}
                  />
                  <InfoField
                    label="Categories"
                    value={application.licence.categories.join(", ") || "—"}
                  />
                  <InfoField
                    label="UPI ID"
                    value={application.licence.upi_id_masked ?? "—"}
                  />
                  <InfoField
                    label="Submitted"
                    value={formatDate(application.submitted_at)}
                  />
                  <InfoField
                    label="Reviewed"
                    value={formatDate(application.reviewed_at)}
                  />
                  <InfoField
                    label="Reviewed by"
                    value={
                      application.reviewed_by?.name ??
                      application.reviewed_by?.id ??
                      "Not reviewed"
                    }
                  />
                </dl>
                {application.rejection_reason && (
                  <p className="rounded-lg bg-red-50 p-3 text-sm text-red-800 dark:bg-red-950/40 dark:text-red-200">
                    Rejection reason: {application.rejection_reason}
                  </p>
                )}
                {application.licence.document ? (
                  <AdminPrivateDocument
                    document={application.licence.document}
                    isReviewing={isReviewing}
                    onApprove={(documentId) =>
                      void reviewDocument(documentId, "APPROVE")
                    }
                    onReject={(documentId) =>
                      setRejectTarget({ type: "document", id: documentId })
                    }
                  />
                ) : (
                  <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
                    No licence document is available for this application.
                  </p>
                )}
                {application.status === "PENDING" && (
                  <div className="flex flex-wrap justify-end gap-2 border-t border-[#E2E8F0] pt-4 dark:border-[#223250]">
                    <button
                      type="button"
                      onClick={() => setRejectTarget({ type: "driver" })}
                      disabled={isReviewing}
                      className="min-h-10 rounded-full border border-red-300 px-4 text-sm font-semibold text-red-700 disabled:opacity-50 dark:border-red-900 dark:text-red-200"
                    >
                      Reject licence
                    </button>
                    <button
                      type="button"
                      onClick={() => void reviewDriver("APPROVE")}
                      disabled={isReviewing}
                      className="inline-flex min-h-10 items-center gap-2 rounded-full bg-[#0F9D8A] px-4 text-sm font-semibold text-white hover:bg-[#087E70] disabled:opacity-50"
                    >
                      <Icon
                        name={isReviewing ? "progress_activity" : "verified"}
                        className={isReviewing ? "animate-spin" : ""}
                      />
                      Approve licence
                    </button>
                  </div>
                )}
              </section>
            </div>

            <aside className="space-y-4">
              <section className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-sm dark:border-[#223250] dark:bg-[#111C2E]">
                <h2 className="text-lg font-bold text-[#0B1F33] dark:text-[#E6EDF5]">
                  Submitted vehicles ({application.vehicles.length})
                </h2>
                <p className="mt-1 text-sm text-[#5B6B7C] dark:text-[#9FB0C3]">
                  Each vehicle is reviewed independently. Selecting one focuses
                  it and updates the vehicle-list deep link.
                </p>
                {application.vehicles.length === 0 ? (
                  <p className="mt-5 rounded-lg bg-[#F7FAFC] p-4 text-sm text-[#5B6B7C] dark:bg-[#162338] dark:text-[#9FB0C3]">
                    No submitted vehicles are available yet.
                  </p>
                ) : (
                  <div className="mt-4 space-y-3">
                    {application.vehicles.map((vehicle) => {
                      const selected = vehicle.id === selectedVehicleId;
                      return (
                        <article
                          key={vehicle.id}
                          ref={
                            selected
                              ? (node) => {
                                  selectedVehicleRef.current = node;
                                }
                              : undefined
                          }
                          className={`space-y-4 rounded-xl border p-4 transition-colors ${
                            selected
                              ? "border-[#0F9D8A] ring-2 ring-[#0F9D8A]/20"
                              : "border-[#E2E8F0] dark:border-[#31445F]"
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => selectVehicle(vehicle.id)}
                            className="flex w-full items-start justify-between gap-3 text-left"
                          >
                            <span>
                              <span className="block font-semibold text-[#0B1F33] dark:text-[#E6EDF5]">
                                {vehicle.make} {vehicle.model}
                              </span>
                              <span className="mt-1 block font-mono text-xs text-[#5B6B7C] dark:text-[#9FB0C3]">
                                {vehicle.registration_number}
                              </span>
                            </span>
                            <AdminVerificationStatusBadge
                              status={vehicle.status}
                            />
                          </button>
                          <dl className="grid grid-cols-2 gap-3 border-t border-[#E2E8F0] pt-3 text-sm dark:border-[#31445F]">
                            <InfoField
                              label="Type"
                              value={vehicle.type ?? "—"}
                            />
                            <InfoField
                              label="Ownership"
                              value={vehicle.ownership_type ?? "—"}
                            />
                            <InfoField
                              label="Seats"
                              value={vehicle.seats?.toString() ?? "—"}
                            />
                            <InfoField
                              label="Availability"
                              value={vehicle.is_active ? "Active" : "Inactive"}
                            />
                            <InfoField
                              label="Submitted"
                              value={formatDate(vehicle.submitted_at)}
                            />
                            <InfoField
                              label="Reviewed"
                              value={formatDate(vehicle.reviewed_at)}
                            />
                            <InfoField
                              label="Reviewed by"
                              value={
                                vehicle.reviewed_by?.name ??
                                vehicle.reviewed_by?.id ??
                                "Not reviewed"
                              }
                            />
                          </dl>
                          {vehicle.rejection_reason && (
                            <p className="rounded-lg bg-red-50 p-3 text-sm text-red-800 dark:bg-red-950/40 dark:text-red-200">
                              Rejection reason: {vehicle.rejection_reason}
                            </p>
                          )}
                          <div className="space-y-3">
                            <h3 className="text-sm font-semibold text-[#0B1F33] dark:text-[#E6EDF5]">
                              Vehicle documents ({vehicle.documents.length})
                            </h3>
                            {vehicle.documents.map((document) => (
                              <AdminPrivateDocument
                                key={document.id}
                                document={document}
                                isReviewing={isReviewing}
                                onApprove={(documentId) =>
                                  void reviewDocument(documentId, "APPROVE")
                                }
                                onReject={(documentId) =>
                                  setRejectTarget({
                                    type: "document",
                                    id: documentId,
                                  })
                                }
                              />
                            ))}
                          </div>
                          {vehicle.status === "PENDING" && (
                            <div className="flex flex-wrap justify-end gap-2 border-t border-[#E2E8F0] pt-3 dark:border-[#31445F]">
                              <button
                                type="button"
                                onClick={() =>
                                  setRejectTarget({
                                    type: "vehicle",
                                    id: vehicle.id,
                                  })
                                }
                                disabled={isReviewing}
                                className="min-h-9 rounded-full border border-red-300 px-3 text-xs font-semibold text-red-700 disabled:opacity-50 dark:border-red-900 dark:text-red-200"
                              >
                                Reject vehicle
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  void reviewVehicle(vehicle.id, "APPROVE")
                                }
                                disabled={isReviewing}
                                className="min-h-9 rounded-full bg-[#0F9D8A] px-3 text-xs font-semibold text-white hover:bg-[#087E70] disabled:opacity-50"
                              >
                                Approve vehicle
                              </button>
                            </div>
                          )}
                        </article>
                      );
                    })}
                  </div>
                )}
              </section>
              <p className="rounded-xl border border-[#CBD5E1] bg-[#F7FAFC] p-4 text-sm leading-6 text-[#5B6B7C] dark:border-[#31445F] dark:bg-[#162338] dark:text-[#9FB0C3]">
                Vehicle approval does not switch availability on. Drivers
                control approved vehicle availability from their own profile.
              </p>
            </aside>
          </div>
        </>
      ) : null}

      {rejectTarget && (
        <AdminRejectReasonDialog
          title={
            rejectTarget.type === "driver"
              ? "Reject this driver licence?"
              : rejectTarget.type === "vehicle"
                ? "Reject this vehicle?"
                : "Reject this document?"
          }
          isSubmitting={isReviewing}
          error={error}
          onCancel={() => setRejectTarget(null)}
          onConfirm={(reason) => void confirmRejection(reason)}
        />
      )}
    </div>
  );
}
