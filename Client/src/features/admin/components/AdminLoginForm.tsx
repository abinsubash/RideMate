import { useState, type FormEvent } from "react";
import AlertBanner from "../../../components/common/AlertBanner";
import Button from "../../../components/ui/Button";
import Icon from "../../../components/ui/Icon";
import Input from "../../../components/ui/Input";
import PasswordInput from "../../auth/components/PasswordInput";

interface AdminLoginFormProps {
  onLogin: (email: string, password: string) => Promise<void>;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function AdminLoginForm({ onLogin }: AdminLoginFormProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [emailTouched, setEmailTouched] = useState(false);
  const [passwordTouched, setPasswordTouched] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const normalizedEmail = email.trim();
  const emailError = !emailTouched
    ? ""
    : normalizedEmail.length === 0
      ? "Enter your administrator email."
      : EMAIL_PATTERN.test(normalizedEmail)
        ? ""
        : "Enter a valid email address.";
  const passwordError =
    passwordTouched && password.length === 0 ? "Enter your password." : "";

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setEmailTouched(true);
    setPasswordTouched(true);
    setError("");

    if (!EMAIL_PATTERN.test(normalizedEmail) || password.length === 0) return;

    setIsSubmitting(true);
    try {
      await onLogin(normalizedEmail, password);
    } catch (loginError) {
      setError(
        loginError instanceof Error
          ? loginError.message
          : "Unable to log in. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xl shadow-[#0B1F33]/5 sm:p-8 dark:border-[#223250] dark:bg-[#111C2E]">
      <div className="mb-7">
        <p className="text-sm font-semibold text-[#006B5D] dark:text-[#2DD4BF]">
          Administrator access
        </p>
        <h1 className="mt-2 text-2xl font-bold text-[#0B1F33] dark:text-[#E6EDF5]">
          Sign in to RideMate
        </h1>
        <p className="mt-2 text-sm leading-6 text-[#5B6B7C] dark:text-[#9FB0C3]">
          Use your provisioned administrator account to continue.
        </p>
      </div>

      {error && (
        <div className="mb-6">
          <AlertBanner
            variant="error"
            title="Unable to sign in"
            message={error}
          />
        </div>
      )}

      <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-5">
        <Input
          id="admin-login-email"
          name="email"
          type="email"
          label="Email address"
          icon="mail"
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            setError("");
          }}
          onBlur={() => setEmailTouched(true)}
          autoComplete="username"
          placeholder="admin@example.com"
          error={emailError}
          disabled={isSubmitting}
          className="focus:!border-[#0F9D8A] focus:!ring-[#0F9D8A]/20"
        />
        <PasswordInput
          id="admin-login-password"
          value={password}
          onChange={(value) => {
            setPassword(value);
            setError("");
          }}
          onBlur={() => setPasswordTouched(true)}
          error={passwordError}
          disabled={isSubmitting}
        />
        <Button
          type="submit"
          disabled={isSubmitting}
          className="!bg-[#0F9D8A] hover:!bg-[#006B5D]"
        >
          {isSubmitting && (
            <Icon name="progress_activity" className="animate-spin text-lg" />
          )}
          {isSubmitting ? "Signing in..." : "Sign in"}
        </Button>
      </form>

      <p className="mt-6 border-t border-[#E2E8F0] pt-5 text-xs leading-5 text-[#5B6B7C] dark:border-[#223250] dark:text-[#9FB0C3]">
        Administrator accounts are provisioned by RideMate. Public admin
        registration is not available.
      </p>
    </div>
  );
}
