import { useState } from "react";
import AuthLayout from "../../../components/layout/AuthLayout";
import OtpVerification from "../components/OtpVerification";
import SignupForm from "../components/SignupForm";
import SignupIllustration from "../components/SignupIllustration";
import SignupSuccess from "../components/SignupSuccess";
import { authService } from "../services/auth.service";
import type { CreateAccountRequest } from "../types/auth.types";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";
type SignupStep = "signup" | "otp" | "success";

export default function SignupPage() {
  const [step, setStep] = useState<SignupStep>("signup");
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [formVersion, setFormVersion] = useState(0);
  const { login } = useAuth();
  const navigate = useNavigate();
  async function createAccount(payload: CreateAccountRequest) {
    const pendingAccount = await authService.createPendingAccount(payload);
    setEmail(pendingAccount.email);
    setName(payload.name);
    setStep("otp");
  }
  async function handleGoogleLogin(idToken: string): Promise<void> {
    const response = await authService.googleLogin(idToken);

    login(response.data.accessToken, response.data.user);

    navigate("/", { replace: true });
  }
  async function verifyEmailOtp(otp: string) {
    const verifiedAccount = await authService.verifyEmailOtp({ email, otp });
    setName(verifiedAccount.name);
    setStep("success");
  }

  function createAnotherAccount() {
    setStep("signup");
    setEmail("");
    setName("");
    setFormVersion((version) => version + 1);
  }

  const contentLabelledBy =
    step === "signup"
      ? "signup-heading"
      : step === "otp"
        ? "otp-heading"
        : "signup-success-heading";

  return (
    <AuthLayout
      aside={<SignupIllustration />}
      contentLabelledBy={contentLabelledBy}
      navActionLabel="Log in"
      navActionTo="/login"
    >
      <div hidden={step !== "signup"}>
        <SignupForm
          key={formVersion}
          onCreateAccount={createAccount}
          onGoogleLogin={handleGoogleLogin}
        />
      </div>
      {step === "otp" && (
        <OtpVerification
          email={email}
          onEditDetails={() => setStep("signup")}
          onVerify={verifyEmailOtp}
          onResend={() => authService.resendEmailOtp(email)}
        />
      )}
      {step === "success" && (
        <SignupSuccess
          name={name}
          onCreateAnotherAccount={createAnotherAccount}
        />
      )}
    </AuthLayout>
  );
}
