import { useState } from "react";
import Input from "../../../components/ui/Input";
import Icon from "../../../components/ui/Icon";

interface PasswordInputProps {
  id?: string;
  name?: string;
  label?: string;
  autoComplete?: string;
  placeholder?: string;
  icon?: string;
  value: string;
  onChange: (value: string) => void;
  onBlur: () => void;
  error?: string;
}

export default function PasswordInput({
  id = "login-password",
  name = "password",
  label = "Password",
  autoComplete = "current-password",
  placeholder = "Enter your password",
  icon = "lock",
  value,
  onChange,
  onBlur,
  error,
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
      trailing={
        <button
          type="button"
          aria-label={visible ? "Hide password" : "Show password"}
          aria-pressed={visible}
          onClick={() => setVisible((current) => !current)}
          className="absolute right-2 rounded p-1 text-ink-muted transition-colors hover:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ocean"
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
