import Icon from "../../../components/ui/Icon";

interface LoginSuccessProps {
  message: string;
  onBack: () => void;
}

export default function LoginSuccess({ message, onBack }: LoginSuccessProps) {
  return (
    <div
      className="flex flex-col items-center gap-6 py-8 text-center"
      role="status"
      aria-live="polite"
    >
      <span
        className="flex h-16 w-16 items-center justify-center rounded-full bg-success/10 text-success"
        aria-hidden="true"
      >
        <Icon name="check_circle" filled className="text-4xl" />
      </span>
      <div>
        <h2 className="text-2xl font-bold text-ink">Login successful</h2>
        <p className="mt-2 max-w-sm text-sm leading-6 text-ink-muted">
          {message}
        </p>
      </div>
      <button
        type="button"
        onClick={onBack}
        className="text-sm font-semibold text-ocean hover:underline"
      >
        Back to login
      </button>
    </div>
  );
}
