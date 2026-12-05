import { Link } from "react-router-dom";
import Icon from "../../../components/ui/Icon";
import { buttonVariants } from "../../../components/ui/Button";

export default function ResetPasswordSuccess() {
  return (
    <div className="rounded-2xl border border-border bg-surface p-6 text-center shadow-xl shadow-ocean-deep/5 sm:p-8 lg:p-10">
      <div
        className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-success/10 text-success"
        aria-hidden="true"
      >
        <Icon name="verified_user" className="text-4xl" />
      </div>
      <h2
        id="reset-password-heading"
        className="mt-6 text-2xl font-bold text-ink"
      >
        Password reset successfully!
      </h2>
      <p className="mt-3 text-sm leading-6 text-ink-muted">
        Your password has been updated. You can now log in using your new
        password.
      </p>
      <Link to="/login" className={`${buttonVariants()} mt-6`}>
        Go to Login
      </Link>
    </div>
  );
}
