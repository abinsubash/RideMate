import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../../auth/context/useAuth";

export default function AdminProtectedRoute() {
  const { isAuthenticated, isLoading, user } = useAuth();

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F7FAFC] text-sm text-[#5B6B7C] dark:bg-[#0B1220] dark:text-[#9FB0C3]">
        Checking your admin session...
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace />;
  }

  if (!user?.roles.includes("ADMIN")) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}
