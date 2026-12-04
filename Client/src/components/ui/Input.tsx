import type { InputHTMLAttributes, ReactNode } from "react";
import Icon from "./Icon";

interface InputProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "id" | "name"
> {
  id: string;
  name: string;
  label: string;
  icon: string;
  error?: string;
  trailing?: ReactNode;
}

export default function Input({
  id,
  name,
  label,
  icon,
  error,
  trailing,
  className = "",
  ...props
}: InputProps) {
  const errorId = `${id}-error`;

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-sm font-semibold text-ink">
        {label}
      </label>
      <div className="relative flex items-center">
        <Icon
          name={icon}
          className="pointer-events-none absolute left-3 text-xl text-ink-muted"
        />
        <input
          id={id}
          name={name}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          className={`min-h-12 w-full rounded-lg border bg-canvas py-3 pl-11 pr-11 text-sm text-ink placeholder:text-ink-muted/80 transition-colors focus:border-ocean focus:bg-surface focus:outline-none focus:ring-2 focus:ring-ocean/20 ${error ? "border-error" : "border-border"} ${className}`}
          {...props}
        />
        {trailing}
      </div>
      {error && (
        <p id={errorId} role="alert" className="text-xs text-error">
          {error}
        </p>
      )}
    </div>
  );
}
