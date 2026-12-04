import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import AlertBanner, {
  type AlertVariant,
} from "../../../components/common/AlertBanner";
import Button from "../../../components/ui/Button";
import Icon from "../../../components/ui/Icon";
import Input from "../../../components/ui/Input";
import LoginSuccess from "./LoginSuccess";
import PasswordInput from "./PasswordInput";

interface FormAlert {
  variant: AlertVariant;
  title: string;
  message: string;
}

interface LoginFormProps {
  onLogin: (credentials: {
    email: string;
    password: string;
  }) => Promise<string>;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function LoginForm({ onLogin }: LoginFormProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [touched, setTouched] = useState({
    email: false,
    password: false,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [alert, setAlert] = useState<FormAlert | null>(null);
  const [successMessage, setSuccessMessage] = useState("");

  const emailError = !touched.email
    ? ""
    : email.trim().length === 0
      ? "Please enter your email address."
      : EMAIL_PATTERN.test(email.trim())
        ? ""
        : "Enter a valid email address.";

  const passwordError =
    touched.password && password.length === 0
      ? "Please enter your password."
      : "";

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setAlert(null);
    setTouched({ email: true, password: true });

    const isEmailValid = EMAIL_PATTERN.test(email.trim());
    const isPasswordValid = password.length > 0;

    if (!isEmailValid || !isPasswordValid) return;

    setIsSubmitting(true);

    try {
      const message = await onLogin({
        email: email.trim(),
        password,
      });

      setSuccessMessage(message);
    } catch (error) {
      let message = "An unexpected error occurred. Please try again.";

      if (axios.isAxiosError(error)) {
        message =
          error.response?.data?.message ||
          "Unable to log in. Please try again.";
      } else if (error instanceof Error) {
        message = error.message;
      }

      setAlert({
        variant: "error",
        title: "Unable to log in",
        message,
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  if (successMessage) {
    return (
      <div className="rounded-2xl border border-border bg-surface p-6 shadow-xl shadow-ocean-deep/5 sm:p-8 lg:p-10">
        <LoginSuccess
          message={successMessage}
          onBack={() => {
            setSuccessMessage("");
            setAlert(null);
          }}
        />
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-border bg-surface p-6 shadow-xl shadow-ocean-deep/5 sm:p-8 lg:p-10">
      <div className="mb-7">
        <h2 id="login-form-heading" className="text-2xl font-bold text-ink">
          Welcome back
        </h2>
        <p className="mt-2 text-sm leading-6 text-ink-muted">
          Log in to continue your journey with RideMate.
        </p>
      </div>

      {alert && (
        <div className="mb-6">
          <AlertBanner {...alert} />
        </div>
      )}

      <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-5">
        <Input
          id="login-email"
          name="email"
          type="email"
          label="Email address"
          icon="mail"
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            setAlert(null);
          }}
          onBlur={() => setTouched((current) => ({ ...current, email: true }))}
          autoComplete="email"
          placeholder="Enter your registered email"
          error={emailError}
        />

        <PasswordInput
          value={password}
          onChange={(value) => {
            setPassword(value);
            setAlert(null);
          }}
          onBlur={() =>
            setTouched((current) => ({ ...current, password: true }))
          }
          error={passwordError}
        />

        <div className="flex justify-end">
          <Link
            to="/forgot-password"
            className="text-sm font-semibold text-ocean hover:underline"
          >
            Forgot password?
          </Link>
        </div>

        <div className="flex flex-col gap-5 pt-1">
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting && (
              <Icon name="progress_activity" className="animate-spin text-lg" />
            )}
            {isSubmitting ? "Logging in..." : "Log in"}
          </Button>

          <div className="flex items-center gap-4" aria-hidden="true">
            <span className="h-px flex-1 bg-border" />
            <span className="text-xs font-semibold text-ink-muted">OR</span>
            <span className="h-px flex-1 bg-border" />
          </div>

          <Button
            type="button"
            variant="secondary"
            onClick={() =>
              setAlert({
                variant: "warning",
                title: "Google sign-in is not connected yet",
                message:
                  "Google authentication will be available when OAuth is configured.",
              })
            }
          >
            <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.3 0 6.08-1.09 8.11-2.96l-3.88-3.05c-1.08.73-2.46 1.16-4.23 1.16-3.25 0-6-2.19-6.98-5.14H1.01v3.14C3.05 21.2 7.2 24 12 24z"
              />
              <path
                fill="#FBBC05"
                d="M5.02 14.01c-.25-.73-.39-1.51-.39-2.31s.14-1.58.39-2.31V6.25H1.01C.37 7.53 0 8.97 0 10.5s.37 2.97 1.01 4.25l4.01-2.74z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.8 0 3.41.62 4.68 1.83l3.51-3.51C18.07 1.19 15.3 0 12 0 7.2 0 3.05 2.8 1.01 6.85l4.01 3.14C6 6.94 8.75 4.75 12 4.75z"
              />
            </svg>
            Continue with Google
          </Button>

          <p className="pt-1 text-center text-sm text-ink-muted">
            Don&apos;t have an account?{" "}
            <Link
              to="/register"
              className="font-semibold text-ocean hover:underline"
            >
              Create an account
            </Link>
          </p>
        </div>
      </form>
    </div>
  );
}
