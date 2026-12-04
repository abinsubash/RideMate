import { Link } from "react-router-dom";
import Button from "../../../components/ui/Button";
import Icon from "../../../components/ui/Icon";

interface SignupSuccessProps {
  name: string;
  onCreateAnotherAccount: () => void;
}

export default function SignupSuccess({
  name,
  onCreateAnotherAccount,
}: SignupSuccessProps) {
  return (
    <div className="rounded-2xl border border-border bg-surface p-8 text-center shadow-xl shadow-ocean-deep/5 sm:p-10">
      <span
        className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-success/10 text-success"
        aria-hidden="true"
      >
        <Icon name="verified" filled className="text-4xl" />
      </span>
      <h2 id="signup-success-heading" className="text-2xl font-bold text-ink">
        Welcome to RideMate, {name}!
      </h2>
      <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-ink-muted">
        Your account has been verified. You can now explore RideMate and find
        commuters travelling your way.
      </p>
      <Link to="/" className="mt-7 block">
        <Button type="button">Explore RideMate</Button>
      </Link>
      <button
        type="button"
        onClick={onCreateAnotherAccount}
        className="mt-5 text-sm font-semibold text-ocean hover:underline"
      >
        Create another account
      </button>
    </div>
  );
}
