import { useState } from "react";
import AuthLayout from "../../../components/layout/AuthLayout";
import ForgotPasswordForm from "../components/ForgotPasswordForm";
import ForgotPasswordIllustration from "../components/ForgotPasswordIllustration";
import ForgotPasswordSuccess from "../components/ForgotPasswordSuccess";
import { authService } from "../services/auth.service";

export default function ForgotPasswordPage() {
  const [submittedEmail, setSubmittedEmail] = useState("");

  async function requestReset(email: string) {
    await authService.requestPasswordReset(email);
  }

  return (
    <AuthLayout
      aside={<ForgotPasswordIllustration />}
      contentLabelledBy="forgot-password-heading"
      contentFirstOnMobile
      navActionLabel="Log in"
      navActionTo="/login"
    >
      {submittedEmail ? (
        <ForgotPasswordSuccess
          email={submittedEmail}
          onTryAnotherEmail={() => setSubmittedEmail("")}
        />
      ) : (
        <ForgotPasswordForm
          onRequestReset={requestReset}
          onSuccess={setSubmittedEmail}
        />
      )}
    </AuthLayout>
  );
}
