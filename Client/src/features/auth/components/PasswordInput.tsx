import { useState } from "react";
import Input from "../../../components/ui/Input";
import Icon from "../../../components/ui/Icon";

interface PasswordInputProps {
  id?: string;
  name?: string;
  label?: string;
  visibilityLabel?: string;
  autoComplete?: string;
  placeholder?: string;
  icon?: string;
  value: string;
  onChange: (value: string) => void;
  onBlur: () => void;
  error?: string;
  disabled?: boolean;
}

export default function PasswordInput({
  id = "login-password",
  name = "password",
  label = "Password",
  visibilityLabel = "password",
  autoComplete = "current-password",
  placeholder = "Enter your password",
  icon = "lock",
  value,
  onChange,
  onBlur,
  error,
  disabled = false,
}: PasswordInputProps) {
  const [visible, setVisible] = useState(false);

  return (
    <Input
      id={id}
      name={name}
      label={label}
      icon={icon}
      type={visible ? "text" : "password"}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      onBlur={onBlur}
      autoComplete={autoComplete}
      placeholder={placeholder}
      error={error}
      disabled={disabled}
      trailing={
        <button
          type="button"
          disabled={disabled}
          aria-label={
            visible ? `Hide ${visibilityLabel}` : `Show ${visibilityLabel}`
          }
          aria-pressed={visible}
          onClick={() => setVisible((current) => !current)}
          className="absolute right-2 rounded p-1 text-ink-muted transition-colors hover:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ocean disabled:pointer-events-none disabled:opacity-50"
        >
          <Icon
            name={visible ? "visibility_off" : "visibility"}
            className="text-xl"
          />
        </button>
      }
    />
  );
}
