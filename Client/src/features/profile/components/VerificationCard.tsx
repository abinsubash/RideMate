import Icon from "../../../components/ui/Icon";
import type {
  ProfileDetails,
  ProfilePreviewState,
  ProfileVehicle,
} from "../types/profile.types";
import ProfileCard from "./ProfileCard";

interface VerificationCardProps {
  profile: ProfileDetails;
  state: ProfilePreviewState;
  vehicles: ProfileVehicle[];
}

function VerificationRow({
  label,
  status,
  detail,
}: {
  label: string;
  status: "Verified" | "Pending";
  detail: string;
}) {
  const verified = status === "Verified";

  return (
    <li className="flex items-start gap-3">
      <Icon
        name={verified ? "check_circle" : "schedule"}
        className={`mt-0.5 text-xl ${verified ? "text-success" : "text-amber-brand"}`}
      />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-semibold text-ink">{label}</p>
          <span
            className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
              verified ? "bg-success/10 text-success" : "bg-amber-tint text-ink"
            }`}
          >
            {status}
          </span>
        </div>
        <p className="mt-1 break-words text-xs text-ink-muted">{detail}</p>
      </div>
    </li>
  );
}

export default function VerificationCard({
  profile,
  state,
  vehicles,
}: VerificationCardProps) {
  const driverStatus =
    state === "driver-approved"
      ? "Verified"
      : state === "pending-driver"
        ? "Pending"
        : null;

  return (
    <ProfileCard id="account-verification" title="Account verification">
      <ul className="space-y-4">
        <VerificationRow
          label="Email address"
          status="Verified"
          detail={profile.email}
        />
        <VerificationRow
          label="Phone number"
          status="Verified"
          detail={profile.phone}
        />
        {driverStatus && (
          <VerificationRow
            label="Driver verification"
            status={driverStatus}
            detail={
              driverStatus === "Verified"
                ? "Identity and driving documents approved"
                : "Your documents are being reviewed"
            }
          />
        )}
      </ul>

      {driverStatus === "Verified" && (
        <div className="border-t border-border pt-4">
          <h3 className="text-sm font-semibold text-ink">Vehicles</h3>
          <ul className="mt-3 space-y-3">
            {vehicles.map((vehicle) => (
              <li key={vehicle.id} className="flex items-start gap-3">
                <Icon
                  name="directions_car"
                  className="mt-0.5 text-xl text-ink-muted"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-ink">
                      {vehicle.name}
                    </p>
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                        vehicle.status === "Verified"
                          ? "bg-success/10 text-success"
                          : "bg-amber-tint text-ink"
                      }`}
                    >
                      {vehicle.status}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-ink-muted">
                    {vehicle.registration}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </ProfileCard>
  );
}
