import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import AuthLayout from "../../../components/layout/AuthLayout";
import Icon from "../../../components/ui/Icon";
import { buttonVariants } from "../../../components/ui/Button";
import ResetPasswordForm from "../components/ResetPasswordForm";
import ResetPasswordIllustration from "../components/ResetPasswordIllustration";
import ResetPasswordSuccess from "../components/ResetPasswordSuccess";
import { authService } from "../services/auth.service";

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const [isComplete, setIsComplete] = useState(false);
  const token = searchParams.get("token")?.trim() ?? "";

  async function submitReset(
    tokenValue: string,
    password: string,
    confirmPassword: string,
  ) {
    await authService.resetPassword(tokenValue, password, confirmPassword);
  }

  return (
    <AuthLayout
      aside={<ResetPasswordIllustration />}
      contentLabelledBy="reset-password-heading"
      contentFirstOnMobile
      navActionLabel="Log in"
      navActionTo="/login"
    >
      {isComplete ? (
        <ResetPasswordSuccess />
      ) : !token ? (
        <div className="rounded-2xl border border-border bg-surface p-6 shadow-xl shadow-ocean-deep/5 sm:p-8 lg:p-10">
          <div
            className="mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-error/10 text-error"
            aria-hidden="true"
          >
            <Icon name="link_off" className="text-3xl" />
          </div>
          <h2
            id="reset-password-heading"
            className="text-2xl font-bold text-ink"
          >
            This reset link is invalid or expired
          </h2>
          <p className="mt-3 text-sm leading-6 text-ink-muted">
            Request a new password reset link to continue. For your security,
            reset links can only be used while they are valid.
          </p>
          <Link to="/forgot-password" className={`${buttonVariants()} mt-6`}>
            Request a new reset link
          </Link>
        </div>
      ) : (
        <ResetPasswordForm
          token={token}
          onResetPassword={submitReset}
          onSuccess={() => setIsComplete(true)}
        />
      )}
    </AuthLayout>
  );
}
