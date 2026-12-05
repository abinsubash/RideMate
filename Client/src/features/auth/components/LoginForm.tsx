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
import GoogleAuthButton from "./GoogleAuthButton";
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
  onGoogleLogin: (idToken: string) => Promise<void>;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function LoginForm({ onLogin, onGoogleLogin }: LoginFormProps) {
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
  async function handleGoogleLogin(idToken: string) {
    setAlert(null);
    setIsSubmitting(true);

    try {
      await onGoogleLogin(idToken);
    } catch (error) {
      let message = "Google sign-in failed. Please try again.";

      if (axios.isAxiosError(error)) {
        message = error.response?.data?.message || message;
      } else if (error instanceof Error) {
        message = error.message;
      }

      setAlert({
        variant: "error",
        title: "Google sign-in failed",
        message,
      });
    } finally {
      setIsSubmitting(false);
    }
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

          <div className="flex justify-center">
            <GoogleAuthButton
              onSuccess={handleGoogleLogin}
              onError={() => {
                setAlert({
                  variant: "error",
                  title: "Google sign-in failed",
                  message:
                    "Unable to authenticate with Google. Please try again.",
                });
              }}
            />
          </div>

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
