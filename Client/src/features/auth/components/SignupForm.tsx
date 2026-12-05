import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import AlertBanner from "../../../components/common/AlertBanner";
import Button from "../../../components/ui/Button";
import Icon from "../../../components/ui/Icon";
import Input from "../../../components/ui/Input";
import PasswordInput from "./PasswordInput";
import PasswordStrength from "./PasswordStrength";
import { useSignupForm } from "../hooks/useSignupForm";
import type { CreateAccountRequest, Gender } from "../types/auth.types";
import axios from "axios";
import GoogleAuthButton from "./GoogleAuthButton";
interface SignupFormProps {
  onCreateAccount: (payload: CreateAccountRequest) => Promise<void>;
  onGoogleLogin: (idToken: string) => Promise<void>;
}

export default function SignupForm({
  onCreateAccount,
  onGoogleLogin,
}: SignupFormProps) {
  const { fields, errors, changeField, touchField, validate } = useSignupForm();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");

    const validatedData = validate();

    if (!validatedData) return;

    setIsSubmitting(true);

    try {
      await onCreateAccount({
        name: validatedData.fullName,
        email: validatedData.email,
        phone: `+91${validatedData.phone}`,
        password: validatedData.password,
        gender: validatedData.gender.toUpperCase() as Gender,
        terms_accepted: true,
      });
    } catch (error) {
      if (axios.isAxiosError(error)) {
        setFormError(
          error.response?.data?.message ||
            "Unable to create your account. Please try again.",
        );
      } else {
        setFormError(
          error instanceof Error
            ? error.message
            : "Unable to create your account. Please try again.",
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="rounded-2xl border border-border bg-surface p-6 shadow-xl shadow-ocean-deep/5 sm:p-8 lg:p-9">
      <header className="mb-6">
        <h2 id="signup-heading" className="text-2xl font-bold text-ink">
          Create your account
        </h2>
        <p className="mt-2 text-sm leading-6 text-ink-muted">
          Sign up to start sharing rides with your community.
        </p>
      </header>

      {formError && (
        <div className="mb-5">
          <AlertBanner
            variant="error"
            title="Unable to sign up"
            message={formError}
          />
        </div>
      )}

      <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-4">
        <Input
          id="signup-full-name"
          name="fullName"
          label="Full name"
          icon="person"
          type="text"
          autoComplete="name"
          placeholder="Enter your full name"
          value={fields.fullName}
          onChange={(event) => {
            changeField("fullName", event.target.value);
            setFormError("");
          }}
          onBlur={() => touchField("fullName")}
          error={errors.fullName}
        />

        <Input
          id="signup-email"
          name="email"
          label="Email address"
          icon="mail"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={fields.email}
          onChange={(event) => {
            changeField("email", event.target.value);
            setFormError("");
          }}
          onBlur={() => touchField("email")}
          error={errors.email}
        />

        {/* Phone number */}
        <div className="flex flex-col gap-2">
          <label
            htmlFor="signup-phone"
            className="text-sm font-semibold text-ink"
          >
            Phone number
          </label>

          <div className="flex gap-2">
            <span className="flex min-h-12 w-20 shrink-0 items-center justify-center rounded-lg border border-border bg-canvas px-2 text-sm font-medium text-ink">
              🇮🇳 +91
            </span>

            <input
              id="signup-phone"
              name="phone"
              type="tel"
              autoComplete="tel-national"
              inputMode="numeric"
              placeholder="Enter your phone number"
              value={fields.phone}
              onChange={(event) => {
                changeField("phone", event.target.value);
                setFormError("");
              }}
              onBlur={() => touchField("phone")}
              aria-invalid={Boolean(errors.phone)}
              aria-describedby={errors.phone ? "signup-phone-error" : undefined}
              className={`min-h-12 min-w-0 flex-1 rounded-lg border bg-canvas px-3 text-sm text-ink ${
                errors.phone ? "border-error" : "border-border"
              }`}
            />
          </div>

          {errors.phone && (
            <p
              id="signup-phone-error"
              role="alert"
              className="text-xs text-error"
            >
              {errors.phone}
            </p>
          )}
        </div>

        {/* Gender */}
        <div className="flex flex-col gap-2">
          <label
            htmlFor="signup-gender"
            className="text-sm font-semibold text-ink"
          >
            Gender
          </label>

          <select
            id="signup-gender"
            name="gender"
            value={fields.gender}
            onChange={(event) => {
              changeField("gender", event.target.value as Gender | "");
              setFormError("");
            }}
            onBlur={() => touchField("gender")}
            aria-invalid={Boolean(errors.gender)}
            aria-describedby={errors.gender ? "signup-gender-error" : undefined}
            className={`min-h-12 w-full rounded-lg border bg-canvas px-3 text-sm text-ink focus:border-ocean focus:bg-surface focus:outline-none focus:ring-2 focus:ring-ocean/20 ${
              errors.gender ? "border-error" : "border-border"
            }`}
          >
            <option value="">Select gender</option>
            <option value="MALE">Male</option>
            <option value="FEMALE">Female</option>
            <option value="OTHER">Other</option>
          </select>

          {errors.gender && (
            <p
              id="signup-gender-error"
              role="alert"
              className="text-xs text-error"
            >
              {errors.gender}
            </p>
          )}
        </div>

        {/* Password */}
        <div className="flex flex-col gap-3">
          <PasswordInput
            id="signup-password"
            name="password"
            label="Password"
            autoComplete="new-password"
            placeholder="Create a password"
            value={fields.password}
            onChange={(value) => {
              changeField("password", value);
              setFormError("");
            }}
            onBlur={() => touchField("password")}
            error={errors.password}
          />

          <PasswordStrength password={fields.password} />
        </div>

        <PasswordInput
          id="signup-confirm-password"
          name="confirmPassword"
          label="Confirm password"
          autoComplete="new-password"
          placeholder="Confirm your password"
          icon="lock_reset"
          value={fields.confirmPassword}
          onChange={(value) => {
            changeField("confirmPassword", value);
            setFormError("");
          }}
          onBlur={() => touchField("confirmPassword")}
          error={errors.confirmPassword}
        />

        {/* Terms */}
        <div className="pt-1">
          <label className="flex cursor-pointer items-start gap-2.5 text-sm leading-6 text-ink-muted">
            <input
              type="checkbox"
              checked={fields.termsAccepted}
              onChange={(event) =>
                changeField("termsAccepted", event.target.checked)
              }
              aria-invalid={Boolean(errors.termsAccepted)}
              aria-describedby={
                errors.termsAccepted ? "signup-terms-error" : undefined
              }
              className="mt-1 h-4 w-4 shrink-0 rounded border-border text-ocean focus:ring-ocean"
            />

            <span>I agree to the Terms of Service and Privacy Policy.</span>
          </label>

          {errors.termsAccepted && (
            <p
              id="signup-terms-error"
              role="alert"
              className="mt-1 text-xs text-error"
            >
              {errors.termsAccepted}
            </p>
          )}
        </div>

        {/* Actions */}
        <div className="flex flex-col gap-4 pt-1">
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting && (
              <Icon name="progress_activity" className="animate-spin text-lg" />
            )}
            {isSubmitting ? "Creating account..." : "Create Account"}
          </Button>

          <div className="flex items-center gap-4" aria-hidden="true">
            <span className="h-px flex-1 bg-border" />
            <span className="text-xs font-semibold text-ink-muted">OR</span>
            <span className="h-px flex-1 bg-border" />
          </div>

          <div className="flex justify-center">
            <GoogleAuthButton
              onSuccess={onGoogleLogin}
              onError={() => {
                setFormError("Google sign-in failed. Please try again.");
              }}
            />
          </div>

          <p className="text-center text-sm text-ink-muted">
            Already have an account?{" "}
            <Link
              to="/login"
              className="font-semibold text-ocean hover:underline"
            >
              Log in
            </Link>
          </p>
        </div>
      </form>
    </div>
  );
}
