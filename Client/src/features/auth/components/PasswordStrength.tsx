import Icon from "../../../components/ui/Icon";
import {
  getPasswordRequirements,
  PASSWORD_REQUIREMENTS,
} from "../hooks/useSignupForm";

interface PasswordStrengthProps {
  password: string;
  mediumLabel?: string;
}

export default function PasswordStrength({
  password,
  mediumLabel = "Good",
}: PasswordStrengthProps) {
  const checks = getPasswordRequirements(password);
  const score = checks.filter(Boolean).length;
  const activeBars =
    password.length === 0 ? 0 : Math.ceil((score / checks.length) * 4);
  const level =
    password.length === 0
      ? "Password strength"
      : score <= 2
        ? "Weak"
        : score <= 4
          ? mediumLabel
          : "Strong";
  const barColor =
    score <= 2 ? "bg-error" : score <= 4 ? "bg-amber-brand" : "bg-success";

  return (
    <div className="flex flex-col gap-3 pt-1">
      <div className="flex items-center gap-3">
        <div
          className="grid flex-1 grid-cols-4 gap-1.5"
          role="meter"
          aria-label="Password strength"
          aria-valuemin={0}
          aria-valuemax={5}
          aria-valuenow={score}
        >
          {[0, 1, 2, 3].map((bar) => (
            <span
              key={bar}
              className={`h-1.5 rounded-full transition-colors ${bar < activeBars ? barColor : "bg-border"}`}
            />
          ))}
        </div>
        <span className="text-xs font-medium text-ink-muted">{level}</span>
      </div>
      <ul className="grid grid-cols-1 gap-x-4 gap-y-1 sm:grid-cols-2">
        {PASSWORD_REQUIREMENTS.map((requirement, index) => (
          <li
            key={requirement.id}
            className={`flex items-center gap-1.5 text-xs ${checks[index] ? "text-success" : "text-ink-muted"}`}
          >
            <Icon
              name={checks[index] ? "check_circle" : "radio_button_unchecked"}
              className="text-base"
            />
            {requirement.label}
          </li>
        ))}
      </ul>
    </div>
  );
}
