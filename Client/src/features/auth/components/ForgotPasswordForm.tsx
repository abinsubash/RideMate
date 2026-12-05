import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import AlertBanner from "../../../components/common/AlertBanner";
import Button from "../../../components/ui/Button";
import Icon from "../../../components/ui/Icon";
import Input from "../../../components/ui/Input";
import { forgotPasswordSchema } from "../schemas/forgotPassword.schema";

interface ForgotPasswordFormProps {
  onRequestReset: (email: string) => Promise<void>;
  onSuccess: (email: string) => void;
}

export default function ForgotPasswordForm({
  onRequestReset,
  onSuccess,
}: ForgotPasswordFormProps) {
  const [email, setEmail] = useState("");
  const [touched, setTouched] = useState(false);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [requestFailed, setRequestFailed] = useState(false);

  const parsedEmail = forgotPasswordSchema.safeParse({ email });
  const emailError =
    touched || hasSubmitted
      ? parsedEmail.success
        ? ""
        : (parsedEmail.error.issues[0]?.message ??
          "Enter a valid email address.")
      : "";

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setHasSubmitted(true);
    setRequestFailed(false);

    const parsed = forgotPasswordSchema.safeParse({ email });
    if (!parsed.success) {
      setTouched(true);
      return;
    }

    setIsSubmitting(true);

    try {
      await onRequestReset(parsed.data.email);
      onSuccess(parsed.data.email);
    } catch {
      setRequestFailed(true);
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

      <div className="mb-7">
        <h2
          id="forgot-password-heading"
          className="text-2xl font-bold text-ink"
        >
          Forgot your password?
        </h2>
        <p className="mt-2 text-sm leading-6 text-ink-muted">
          No worries! Enter the email address associated with your account and
          we&apos;ll send you a link to reset your password.
        </p>
      </div>

      {requestFailed && (
        <div className="mb-6">
          <AlertBanner
            variant="error"
            title="Unable to send a reset link"
            message="Something went wrong. Please check your connection and try again."
          />
        </div>
      )}

      <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-5">
        <Input
          id="forgot-password-email"
          name="email"
          type="email"
          label="Email address"
          icon="mail"
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            setRequestFailed(false);
          }}
          onBlur={() => setTouched(true)}
          autoComplete="email"
          autoCapitalize="none"
          spellCheck={false}
          placeholder="Enter your registered email"
          error={emailError}
          disabled={isSubmitting}
        />

        <Button type="submit" disabled={isSubmitting} aria-busy={isSubmitting}>
          {isSubmitting && (
            <Icon name="progress_activity" className="animate-spin text-lg" />
          )}
          {isSubmitting ? "Sending..." : "Send Reset Link"}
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
