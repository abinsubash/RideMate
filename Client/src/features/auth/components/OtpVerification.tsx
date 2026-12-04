import {
  useEffect,
  useRef,
  useState,
  type ClipboardEvent,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import AlertBanner from "../../../components/common/AlertBanner";
import Button from "../../../components/ui/Button";
import Icon from "../../../components/ui/Icon";
import axios from "axios";
interface OtpVerificationProps {
  email: string;
  onEditDetails: () => void;
  onVerify: (otp: string) => Promise<void>;
  onResend: () => Promise<void>;
}

const RESEND_COOLDOWN_SECONDS = 60;

export default function OtpVerification({
  email,
  onEditDetails,
  onVerify,
  onResend,
}: OtpVerificationProps) {
  const [digits, setDigits] = useState<string[]>(["", "", "", "", "", ""]);
  const [secondsRemaining, setSecondsRemaining] = useState(
    RESEND_COOLDOWN_SECONDS,
  );
  const [isVerifying, setIsVerifying] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [error, setError] = useState("");
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    if (secondsRemaining <= 0) return undefined;
    const timeout = window.setTimeout(() => {
      setSecondsRemaining((remaining) => Math.max(remaining - 1, 0));
    }, 1000);
    return () => window.clearTimeout(timeout);
  }, [secondsRemaining]);

  const timeLabel = `${String(Math.floor(secondsRemaining / 60)).padStart(2, "0")}:${String(secondsRemaining % 60).padStart(2, "0")}`;

  function setDigit(index: number, value: string) {
    const digit = value.replace(/\D/g, "").slice(-1);
    setDigits((current) =>
      current.map((currentDigit, currentIndex) =>
        currentIndex === index ? digit : currentDigit,
      ),
    );
    setError("");
    if (digit && index < inputRefs.current.length - 1)
      inputRefs.current[index + 1]?.focus();
  }

  function handlePaste(event: ClipboardEvent<HTMLInputElement>, index: number) {
    event.preventDefault();
    const pastedDigits = event.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, 6 - index);
    if (!pastedDigits) return;
    setDigits((current) =>
      current.map((digit, currentIndex) => {
        const pastedIndex = currentIndex - index;
        return pastedIndex >= 0 && pastedIndex < pastedDigits.length
          ? pastedDigits[pastedIndex]
          : digit;
      }),
    );
    setError("");
    inputRefs.current[Math.min(index + pastedDigits.length, 5)]?.focus();
  }

  function handleKeyDown(
    event: KeyboardEvent<HTMLInputElement>,
    index: number,
  ) {
    if (event.key === "Backspace" && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    } else if (event.key === "ArrowLeft" && index > 0) {
      inputRefs.current[index - 1]?.focus();
    } else if (event.key === "ArrowRight" && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  }

  async function handleVerify(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const otp = digits.join("");
    if (otp.length !== 6) {
      setError("Enter all six digits from the email.");
      inputRefs.current[digits.findIndex((digit) => !digit)]?.focus();
      return;
    }

    setError("");
    setIsVerifying(true);
    try {
      await onVerify(otp);
    } catch (verificationError) {
      if (axios.isAxiosError(verificationError)) {
        setError(
          verificationError.response?.data?.message ||
            "Unable to verify this code. Please try again.",
        );
      } else {
        setError(
          verificationError instanceof Error
            ? verificationError.message
            : "Unable to verify this code. Please try again.",
        );
      }
    } finally {
      setIsVerifying(false);
    }
  }

  async function handleResend() {
    setError("");
    setIsResending(true);
    try {
      await onResend();
      setSecondsRemaining(RESEND_COOLDOWN_SECONDS);
      setDigits(["", "", "", "", "", ""]);
      inputRefs.current[0]?.focus();
    } catch (resendError) {
      setError(
        resendError instanceof Error
          ? resendError.message
          : "Unable to resend the verification code. Please try again.",
      );
    } finally {
      setIsResending(false);
    }
  }

  return (
    <div className="rounded-2xl border border-border bg-surface p-6 shadow-xl shadow-ocean-deep/5 sm:p-8 lg:p-9">
      <div className="mb-6 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onEditDetails}
          className="inline-flex items-center gap-1 rounded text-sm font-semibold text-ocean hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ocean"
        >
          <Icon name="arrow_back" className="text-lg" />
          Edit details
        </button>
        <span className="rounded-full bg-brand-tint px-3 py-1 text-xs font-semibold text-ocean">
          Step 2 of 2
        </span>
      </div>

      <header className="mb-6">
        <span
          className="mb-3 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-brand-tint text-ocean"
          aria-hidden="true"
        >
          <Icon name="mark_email_read" className="text-2xl" />
        </span>
        <h2 id="otp-heading" className="text-2xl font-bold text-ink">
          Verify your account
        </h2>
        <p className="mt-2 text-sm leading-6 text-ink-muted">
          Enter the six-digit code sent to{" "}
          <span className="font-semibold text-ink">{email}</span>.
        </p>
      </header>

      {error && (
        <div className="mb-5">
          <AlertBanner
            variant="error"
            title="Verification issue"
            message={error}
          />
        </div>
      )}

      <form onSubmit={handleVerify} className="flex flex-col gap-5">
        <fieldset>
          <legend className="mb-3 text-sm font-semibold text-ink">
            6-digit verification code
          </legend>
          <div
            className="grid grid-cols-6 gap-2 sm:gap-3"
            role="group"
            aria-label="Verification code"
          >
            {digits.map((digit, index) => (
              <input
                key={index}
                ref={(element) => {
                  inputRefs.current[index] = element;
                }}
                type="text"
                inputMode="numeric"
                autoComplete={index === 0 ? "one-time-code" : "off"}
                maxLength={1}
                value={digit}
                aria-label={`Digit ${index + 1}`}
                aria-invalid={Boolean(error)}
                onChange={(event) => setDigit(index, event.target.value)}
                onKeyDown={(event) => handleKeyDown(event, index)}
                onPaste={(event) => handlePaste(event, index)}
                className="h-12 min-w-0 rounded-lg border border-border bg-canvas text-center text-lg font-semibold tabular-nums text-ink focus:border-ocean focus:bg-surface focus:outline-none focus:ring-2 focus:ring-ocean/20"
              />
            ))}
          </div>
        </fieldset>

        <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
          <span className="text-ink-muted">
            {secondsRemaining > 0 ? (
              <>
                Resend code in{" "}
                <strong className="tabular-nums text-ink">{timeLabel}</strong>
              </>
            ) : (
              "You can request a new code."
            )}
          </span>
          <button
            type="button"
            disabled={secondsRemaining > 0 || isResending || isVerifying}
            onClick={handleResend}
            className="rounded font-semibold text-ocean hover:underline disabled:cursor-not-allowed disabled:text-ink-muted"
          >
            {isResending ? "Resending..." : "Resend code"}
          </button>
        </div>

        <Button type="submit" disabled={isVerifying || isResending}>
          {isVerifying && (
            <Icon name="progress_activity" className="animate-spin text-lg" />
          )}
          {isVerifying ? "Verifying..." : "Verify Account"}
        </Button>
      </form>
    </div>
  );
}
