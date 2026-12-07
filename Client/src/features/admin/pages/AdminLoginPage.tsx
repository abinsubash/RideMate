import { Navigate, Link, useNavigate } from "react-router-dom";
import Icon from "../../../components/ui/Icon";
import { useAuth } from "../../auth/context/useAuth";
import { authService } from "../../auth/services/auth.service";
import AdminLoginForm from "../components/AdminLoginForm";

export default function AdminLoginPage() {
  const { isLoading, login, logout, user } = useAuth();
  const navigate = useNavigate();

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F7FAFC] text-sm text-[#5B6B7C] dark:bg-[#0B1220] dark:text-[#9FB0C3]">
        Checking your session...
      </div>
    );
  }

  if (user?.roles.includes("ADMIN")) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  async function handleLogin(email: string, password: string) {
    const response = await authService.login({
      identifier: email,
      password,
    });

    if (!response.data.user.roles.includes("ADMIN")) {
      await logout();
      throw new Error(
        "This account does not have administrator access. Sign in with an authorized admin account.",
      );
    }

    login(response.data.accessToken, response.data.user);
    navigate("/admin/dashboard", { replace: true });
  }

  return (
    <div className="min-h-screen bg-[#F7FAFC] text-[#0B1F33] dark:bg-[#0B1220] dark:text-[#E6EDF5]">
      <header className="border-b border-[#E2E8F0] bg-white dark:border-[#223250] dark:bg-[#111C2E]">
        <div className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-xl bg-[#0F9D8A] text-white">
              <Icon name="directions_car" className="text-2xl" />
            </span>
            <span>
              <span className="block text-lg font-bold leading-tight">
                RideMate
              </span>
              <span className="text-xs font-medium text-[#006B5D] dark:text-[#2DD4BF]">
                Admin console
              </span>
            </span>
          </Link>
          <Link
            to="/"
            className="text-sm font-semibold text-[#5B6B7C] hover:text-[#006B5D] dark:text-[#9FB0C3] dark:hover:text-[#2DD4BF]"
          >
            Back to RideMate
          </Link>
        </div>
      </header>

      <main className="mx-auto grid min-h-[calc(100vh-4.5rem)] max-w-7xl items-center gap-10 px-4 py-10 sm:px-6 lg:grid-cols-2 lg:px-8">
        <section className="hidden max-w-xl lg:block">
          <p className="text-sm font-bold uppercase tracking-[0.16em] text-[#006B5D] dark:text-[#2DD4BF]">
            RideMate operations
          </p>
          <h2 className="mt-4 text-4xl font-bold leading-tight text-[#0B1F33] dark:text-[#E6EDF5]">
            A clearer view of every journey.
          </h2>
          <p className="mt-5 max-w-lg text-base leading-7 text-[#5B6B7C] dark:text-[#9FB0C3]">
            Review driver and vehicle submissions from one secure administration
            workspace.
          </p>
          <div className="mt-8 flex items-center gap-3 rounded-xl border border-[#D8E5E1] bg-[#E6F4EF] p-4 text-sm text-[#0B1F33] dark:border-[#223250] dark:bg-[#13353A] dark:text-[#E6EDF5]">
            <Icon
              name="verified_user"
              className="text-2xl text-[#006B5D] dark:text-[#2DD4BF]"
            />
            Admin access is limited to provisioned accounts.
          </div>
        </section>
        <section className="mx-auto w-full max-w-lg">
          <AdminLoginForm onLogin={handleLogin} />
        </section>
      </main>
    </div>
  );
}
