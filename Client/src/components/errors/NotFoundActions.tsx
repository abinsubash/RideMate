import { Link, useLocation, useNavigate } from "react-router-dom";

const focus =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ocean";

export default function NotFoundActions() {
  const navigate = useNavigate();
  const location = useLocation();
  const hasPreviousPage = location.key !== "default";

  function handleGoBack() {
    if (hasPreviousPage) {
      navigate(-1);
    } else {
      navigate("/", { replace: true });
    }
  }

  return (
    <div className="mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:justify-center lg:justify-start">
      <Link
        to="/"
        className={`inline-flex min-h-12 items-center justify-center rounded-xl bg-ocean px-6 text-sm font-semibold text-primary-foreground transition-colors hover:bg-brand-dark ${focus}`}
      >
        Back to Home
      </Link>
      <button
        type="button"
        onClick={handleGoBack}
        className={`inline-flex min-h-12 items-center justify-center rounded-xl border border-border bg-surface px-6 text-sm font-semibold text-ink transition-colors hover:border-ocean hover:text-ocean ${focus}`}
      >
        Go Back
      </button>
    </div>
  );
}
