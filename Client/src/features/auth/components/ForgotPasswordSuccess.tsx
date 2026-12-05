import { Link } from "react-router-dom";
import Icon from "../../../components/ui/Icon";

interface ForgotPasswordSuccessProps {
  email: string;
  onTryAnotherEmail: () => void;
}

export default function ForgotPasswordSuccess({
  email,
  onTryAnotherEmail,
}: ForgotPasswordSuccessProps) {
  return (
    <div className="rounded-2xl border border-border bg-surface p-6 text-center shadow-xl shadow-ocean-deep/5 sm:p-8 lg:p-10">
      <div
        className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-success/10 text-success"
        aria-hidden="true"
      >
        <Icon name="mark_email_read" className="text-4xl" />
      </div>

      <h2
        id="forgot-password-heading"
        className="mt-6 text-2xl font-bold text-ink"
      >
        Check your inbox!
      </h2>
      <p className="mt-3 text-sm leading-6 text-ink-muted">
        If an account exists with this email, we&apos;ll send you a password
        reset link. Please check your inbox and spam folder.
      </p>

      <p className="mt-5 break-all rounded-lg border border-border bg-canvas px-4 py-3 text-sm font-semibold text-ink">
        {email}
      </p>

      <div className="mt-6 flex flex-col gap-3">
        <Link
          to="/login"
          className="inline-flex h-12 w-full items-center justify-center rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          Back to Login
        </Link>
        <button
          type="button"
          onClick={onTryAnotherEmail}
          className="inline-flex h-12 w-full items-center justify-center rounded-lg bg-secondary px-4 text-sm font-semibold text-secondary-foreground transition-colors hover:bg-secondary/80 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          Try another email
        </button>
      </div>

      <p className="mt-5 text-xs leading-5 text-ink-muted">
        For your privacy, this confirmation is the same whether or not an
        account exists for the address.
      </p>
    </div>
  );
}
