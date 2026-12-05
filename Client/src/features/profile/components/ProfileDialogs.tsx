import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import Icon from "../../../components/ui/Icon";
import type { ProfileDetails, ProfilePenalty } from "../types/profile.types";
import { passwordFieldsSchema } from "../schemas/password.schema";
export type ProfileDialogName =
  "edit" | "password" | "delete" | "penalties" | null;

type ProfileUpdateFields = Pick<
  ProfileDetails,
  "name" | "phone" | "gender" | "date_of_birth" | "location" | "bio"
>;
interface ChangePasswordFields {
  current_password: string;
  new_password: string;
}
interface SetPasswordFields {
  new_password: string;
}
interface ProfileDialogsProps {
  hasPassword: boolean;
  dialog: ProfileDialogName;
  profile: ProfileDetails;
  penalties: ProfilePenalty[];
  isSaving: boolean;
  saveError: string;
  onClose: () => void;
  onSave: (updates: ProfileUpdateFields) => void;
  onChangePassword: (data: ChangePasswordFields) => Promise<void>;
  onSetPassword: (data: SetPasswordFields) => Promise<void>;
  isChangingPassword: boolean;
  passwordError: string;
}

interface DialogProps {
  title: string;
  onClose: () => void;
  children: ReactNode;
}

function Dialog({ title, onClose, children }: DialogProps) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeButtonRef.current?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-[70] flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="profile-dialog-title"
        className="max-h-[90vh] w-full overflow-y-auto rounded-t-2xl border border-border bg-surface p-5 shadow-2xl sm:max-w-lg sm:rounded-2xl sm:p-6"
      >
        <header className="mb-5 flex items-start justify-between gap-4">
          <h2
            id="profile-dialog-title"
            className="text-xl font-semibold text-ink"
          >
            {title}
          </h2>

          <button
            ref={closeButtonRef}
            type="button"
            aria-label="Close dialog"
            onClick={onClose}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-ink-muted hover:bg-canvas focus-visible:outline focus-visible:outline-2 focus-visible:outline-ocean"
          >
            <Icon name="close" />
          </button>
        </header>

        {children}
      </section>
    </div>
  );
}

const currency = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

export default function ProfileDialogs({
  hasPassword,
  dialog,
  profile,
  penalties,
  isSaving,
  saveError,
  isChangingPassword,
  passwordError,
  onClose,
  onSave,
  onChangePassword,
  onSetPassword,
}: ProfileDialogsProps) {
  const [name, setName] = useState(profile.name);
  const [phone, setPhone] = useState(profile.phone);
  const [gender, setGender] = useState(profile.gender);
  const [dateOfBirth, setDateOfBirth] = useState(profile.date_of_birth);
  const [location, setLocation] = useState(profile.location);
  const [bio, setBio] = useState(profile.bio);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [newPasswordError, setNewPasswordError] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [confirmPasswordError, setConfirmPasswordError] = useState("");
  // Load the latest profile values whenever the edit dialog opens.

  async function handlePasswordSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    // Clear previous validation errors.
    setNewPasswordError("");
    setConfirmPasswordError("");

    // Validate both password fields using Zod.
    const result = passwordFieldsSchema.safeParse({
      newPassword,
      confirmPassword,
    });

    if (!result.success) {
      const errors = result.error.flatten().fieldErrors;

      setNewPasswordError(errors.newPassword?.[0] ?? "");
      setConfirmPasswordError(errors.confirmPassword?.[0] ?? "");

      return;
    }

    // Submit only after validation succeeds.
    if (hasPassword) {
      await onChangePassword({
        current_password: currentPassword,
        new_password: newPassword,
      });
    } else {
      await onSetPassword({
        new_password: newPassword,
      });
    }
  }
  if (dialog === "edit") {
    function handleSubmit(event: FormEvent<HTMLFormElement>) {
      event.preventDefault();

      onSave({
        name: name.trim(),
        phone: phone.trim(),
        gender,
        date_of_birth: dateOfBirth,
        location: location.trim(),
        bio: bio.trim(),
      });
    }

    return (
      <Dialog title="Edit profile" onClose={onClose}>
        <form className="space-y-4" onSubmit={handleSubmit}>
          {saveError && (
            <p
              role="alert"
              className="rounded-lg bg-error/5 p-3 text-sm text-error"
            >
              {saveError}
            </p>
          )}
          <label className="block text-sm font-medium text-ink">
            Full name
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              minLength={2}
              maxLength={50}
              required
              className="mt-1.5 min-h-11 w-full rounded-lg border border-input bg-background px-3 text-sm text-ink outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </label>

          <label className="block text-sm font-medium text-ink">
            Email
            <input
              value={profile.email}
              readOnly
              className="mt-1.5 min-h-11 w-full cursor-not-allowed rounded-lg border border-input bg-canvas px-3 text-sm text-ink-muted"
            />
            <span className="mt-1 block text-xs text-ink-muted">
              Email changes require OTP verification.
            </span>
          </label>

          <label className="block text-sm font-medium text-ink">
            Phone number
            <input
              type="tel"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              maxLength={16}
              placeholder="+919876543210"
              className="mt-1.5 min-h-11 w-full rounded-lg border border-input bg-background px-3 text-sm text-ink outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </label>

          <label className="block text-sm font-medium text-ink">
            Gender
            <select
              value={gender}
              onChange={(event) =>
                setGender(event.target.value as ProfileDetails["gender"])
              }
              className="mt-1.5 min-h-11 w-full rounded-lg border border-input bg-background px-3 text-sm text-ink outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <option value="">Select gender</option>
              <option value="MALE">Male</option>
              <option value="FEMALE">Female</option>
              <option value="OTHER">Other</option>
            </select>
          </label>

          <label className="block text-sm font-medium text-ink">
            Date of birth
            <input
              type="date"
              value={dateOfBirth}
              onChange={(event) => setDateOfBirth(event.target.value)}
              max={new Date().toISOString().split("T")[0]}
              className="mt-1.5 min-h-11 w-full rounded-lg border border-input bg-background px-3 text-sm text-ink outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </label>

          <label className="block text-sm font-medium text-ink">
            Location
            <input
              value={location}
              onChange={(event) => setLocation(event.target.value)}
              maxLength={100}
              className="mt-1.5 min-h-11 w-full rounded-lg border border-input bg-background px-3 text-sm text-ink outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </label>

          <label className="block text-sm font-medium text-ink">
            About me
            <textarea
              value={bio}
              onChange={(event) => setBio(event.target.value)}
              rows={4}
              maxLength={200}
              className="mt-1.5 w-full resize-y rounded-lg border border-input bg-background px-3 py-2 text-sm leading-6 text-ink outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
            <span className="mt-1 block text-right text-xs text-ink-muted">
              {bio.length}/200
            </span>
          </label>

          <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              className="min-h-11 rounded-lg border border-border px-4 text-sm font-semibold text-ink hover:bg-canvas disabled:cursor-not-allowed disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isSaving}
              className="min-h-11 rounded-lg bg-ocean px-4 text-sm font-semibold text-primary-foreground hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSaving ? "Saving..." : "Save changes"}
            </button>
          </div>
        </form>
      </Dialog>
    );
  }
  if (dialog === "password") {
    return (
      <Dialog
        title={hasPassword ? "Change password" : "Set password"}
        onClose={onClose}
      >
        <form className="space-y-4" onSubmit={handlePasswordSubmit}>
          {passwordError && (
            <p
              role="alert"
              className="rounded-lg bg-error/5 p-3 text-sm text-error"
            >
              {passwordError}
            </p>
          )}

          {hasPassword && (
            <label className="block text-sm font-medium text-ink">
              Current password
              <input
                type="password"
                value={currentPassword}
                onChange={(event) => setCurrentPassword(event.target.value)}
                required
                autoComplete="current-password"
                className="mt-1.5 min-h-11 w-full rounded-lg border border-input bg-background px-3 text-sm text-ink outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </label>
          )}

          <label className="block text-sm font-medium text-ink">
            New password
            <input
              type="password"
              value={newPassword}
              onChange={(event) => {
                setNewPassword(event.target.value);
                setNewPasswordError("");
              }}
              minLength={8}
              maxLength={72}
              required
              autoComplete="new-password"
              className="mt-1.5 min-h-11 w-full rounded-lg border border-input bg-background px-3 text-sm text-ink outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
            {newPasswordError && (
              <p role="alert" className="mt-1 text-sm text-red-500">
                {newPasswordError}
              </p>
            )}
            <span className="mt-1 block text-xs text-ink-muted">
              Use at least 8 characters.
            </span>
          </label>

          <label className="block text-sm font-medium text-ink">
            Confirm new password
            <input
              type="password"
              value={confirmPassword}
              onChange={(event) => {
                setConfirmPassword(event.target.value);
                setConfirmPasswordError("");
              }}
              minLength={8}
              maxLength={72}
              required
              autoComplete="new-password"
              className="mt-1.5 min-h-11 w-full rounded-lg border border-input bg-background px-3 text-sm text-ink outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </label>

          {confirmPasswordError && (
            <p role="alert" className="text-sm text-error">
              {confirmPasswordError}
            </p>
          )}

          <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={isChangingPassword}
              className="min-h-11 rounded-lg border border-border px-4 text-sm font-semibold text-ink hover:bg-canvas disabled:cursor-not-allowed disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isChangingPassword}
              className="min-h-11 rounded-lg bg-ocean px-4 text-sm font-semibold text-primary-foreground hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isChangingPassword
                ? hasPassword
                  ? "Changing..."
                  : "Setting..."
                : hasPassword
                  ? "Change password"
                  : "Set password"}
            </button>
          </div>
        </form>
      </Dialog>
    );
  }
  if (dialog === "penalties") {
    const sortedPenalties = [...penalties].sort(
      (first, second) =>
        new Date(second.date).getTime() - new Date(first.date).getTime(),
    );

    return (
      <Dialog title="Penalty history" onClose={onClose}>
        {sortedPenalties.length === 0 ? (
          <p className="text-sm text-ink-muted">
            There are no penalties on this profile.
          </p>
        ) : (
          <ul className="divide-y divide-border">
            {sortedPenalties.map((penalty) => (
              <li
                key={penalty.id}
                className="flex items-start justify-between gap-4 py-4 first:pt-0 last:pb-0"
              >
                <div>
                  <p className="text-sm font-semibold text-ink">
                    {penalty.reason}
                  </p>
                  <p className="mt-1 text-xs text-ink-muted">
                    {penalty.id} · {penalty.dateLabel} · {penalty.status}
                  </p>
                </div>

                <p className="shrink-0 text-sm font-semibold text-ink">
                  {currency.format(penalty.amount)}
                </p>
              </li>
            ))}
          </ul>
        )}

        <button
          type="button"
          onClick={onClose}
          className="mt-6 min-h-11 w-full rounded-lg border border-border px-4 text-sm font-semibold text-ink hover:bg-canvas"
        >
          Close
        </button>
      </Dialog>
    );
  }

  if (dialog === "delete") {
    return (
      <Dialog title="Delete account" onClose={onClose}>
        <div className="flex items-start gap-3 rounded-xl bg-error/5 p-4">
          <Icon name="warning" className="mt-0.5 text-xl text-error" />
          <div>
            <p className="text-sm font-semibold text-ink">
              Account deletion is not available yet.
            </p>
            <p className="mt-1 text-sm leading-6 text-ink-muted">
              No account data will be changed.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-5 min-h-11 w-full rounded-lg border border-border px-4 text-sm font-semibold text-ink hover:bg-canvas"
        >
          Close
        </button>
      </Dialog>
    );
  }

  return null;
}
