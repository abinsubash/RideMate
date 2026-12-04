import { Outlet, useLocation } from "react-router-dom";
import ErrorBoundary from "../components/errors/ErrorBoundary";

export default function RootLayout() {
  const { pathname } = useLocation();

  return (
    <ErrorBoundary resetKey={pathname}>
      <Outlet />
    </ErrorBoundary>
  );
}
