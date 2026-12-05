import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import AlertBanner from "../../../components/common/AlertBanner";
import Button from "../../../components/ui/Button";
import Icon from "../../../components/ui/Icon";
import PasswordInput from "./PasswordInput";
import PasswordStrength from "./PasswordStrength";
import { resetPasswordSchema } from "../schemas/resetPassword.schema";

interface ResetPasswordFormProps {
  token: string;
  onResetPassword: (
    token: string,
    password: string,
    confirmPassword: string,
  ) => Promise<void>;
  onSuccess: () => void;
}

export default function ResetPasswordForm({
  token,
  onResetPassword,
  onSuccess,
}: ResetPasswordFormProps) {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordTouched, setPasswordTouched] = useState(false);
  const [confirmTouched, setConfirmTouched] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [requestError, setRequestError] = useState("");

  const validation = resetPasswordSchema.safeParse({
    password,
    confirmPassword,
  });
  const issues = validation.success ? [] : validation.error.issues;
  const passwordError = passwordTouched
    ? issues.find((issue) => issue.path[0] === "password")?.message
    : undefined;
  const confirmPasswordError = confirmTouched
    ? issues.find((issue) => issue.path[0] === "confirmPassword")?.message
    : undefined;
  const isValid = validation.success && token.trim().length > 0;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPasswordTouched(true);
    setConfirmTouched(true);
    setRequestError("");

    const parsed = resetPasswordSchema.safeParse({
      password,
      confirmPassword,
    });
    if (!parsed.success || !token.trim()) return;

    setIsSubmitting(true);

    try {
      await onResetPassword(
        token,
        parsed.data.password,
        parsed.data.confirmPassword,
      );
      onSuccess();
    } catch {
      setRequestError(
        "We couldn't reset your password. No changes were made. Please try again or request a new reset link.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="rounded-2xl border border-border bg-surface p-6 shadow-xl shadow-ocean-deep/5 sm:p-8 lg:p-10">
      <Link
        to="/login"
        className="mb-6 inline-flex min-h-9 items-center gap-1 rounded-md text-sm font-semibold text-ink-muted transition-colors hover:text-ocean focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ocean"
      >
        <Icon name="arrow_back" className="text-lg" />
        Back to Login
      </Link>

      <header className="mb-6">
        <h2 id="reset-password-heading" className="text-2xl font-bold text-ink">
          Create a new password
        </h2>
        <p className="mt-2 text-sm leading-6 text-ink-muted">
          Choose a strong password to secure your RideMate account.
        </p>
      </header>

      {requestError && (
        <div className="mb-5">
          <AlertBanner
            variant="error"
            title="Unable to reset password"
            message={requestError}
          />
        </div>
      )}

      <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-4">
        <PasswordInput
          id="reset-new-password"
          name="new-password"
          label="New Password"
          visibilityLabel="new password"
          autoComplete="new-password"
          placeholder="Enter your new password"
          value={password}
          onChange={(value) => {
            setPassword(value);
            setRequestError("");
          }}
          onBlur={() => setPasswordTouched(true)}
          error={passwordError}
          disabled={isSubmitting}
        />

        {password.length > 0 && (
          <PasswordStrength password={password} mediumLabel="Medium" />
        )}

        <PasswordInput
          id="reset-confirm-password"
          name="confirm-new-password"
          label="Confirm New Password"
          visibilityLabel="confirmed password"
          autoComplete="new-password"
          placeholder="Confirm your new password"
          value={confirmPassword}
          onChange={(value) => {
            setConfirmPassword(value);
            setRequestError("");
          }}
          onBlur={() => setConfirmTouched(true)}
          error={confirmPasswordError}
          disabled={isSubmitting}
        />

        <p className="flex items-start gap-2 text-xs leading-5 text-ink-muted">
          <Icon name="info" className="mt-0.5 shrink-0 text-base" />
          Use at least 8 characters with uppercase and lowercase letters, a
          number, and a special character. Both passwords must match.
        </p>

        <Button
          type="submit"
          disabled={isSubmitting || !isValid}
          aria-busy={isSubmitting}
          className="mt-1"
        >
          {isSubmitting && (
            <Icon name="progress_activity" className="animate-spin text-lg" />
          )}
          {isSubmitting ? "Resetting Password..." : "Reset Password"}
        </Button>

        <p className="pt-1 text-center text-sm text-ink-muted">
          Remember your password?{" "}
          <Link
            to="/login"
            className="font-semibold text-ocean hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ocean"
          >
            Back to Login
          </Link>
        </p>
      </form>
    </div>
  );
}
