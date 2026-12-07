import { createBrowserRouter } from "react-router-dom";
import RootLayout from "./RootLayout";
import HomePage from "../features/home/pages/HomePage";
import LoginPage from "../features/auth/pages/LoginPage";
import SignupPage from "../features/auth/pages/SignupPage";
import ForgotPasswordPage from "../features/auth/pages/ForgotPasswordPage";
import ResetPasswordPage from "../features/auth/pages/ResetPasswordPage";
import ProfileRouteFallback from "../features/profile/components/ProfileRouteFallback";
import InternalServerErrorPage from "../pages/errors/InternalServerErrorPage";
import NotFoundPage from "../pages/errors/NotFoundPage";
import ProtectedRoute from "./ProtectedRoute";
import AdminProtectedRoute from "../features/admin/components/AdminProtectedRoute";
import AdminLayout from "../features/admin/layouts/AdminLayout";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <RootLayout />,
    HydrateFallback: ProfileRouteFallback,
    errorElement: <InternalServerErrorPage />,
    children: [
      {
        index: true,
        element: <HomePage />,
      },
      {
        path: "login",
        element: <LoginPage />,
      },
      {
        path: "forgot-password",
        element: <ForgotPasswordPage />,
      },
      {
        path: "reset-password",
        element: <ResetPasswordPage />,
      },
      {
        path: "register",
        element: <SignupPage />,
      },
      {
        path: "admin/login",
        lazy: async () => {
          const { default: AdminLoginPage } =
            await import("../features/admin/pages/AdminLoginPage");
          return { Component: AdminLoginPage };
        },
      },
      {
        path: "admin",
        element: <AdminProtectedRoute />,
        children: [
          {
            element: <AdminLayout />,
            children: [
              {
                path: "dashboard",
                lazy: async () => {
                  const { default: AdminDashboardPage } =
                    await import("../features/admin/pages/AdminDashboardPage");
                  return { Component: AdminDashboardPage };
                },
              },
              {
                path: "drivers",
                lazy: async () => {
                  const { default: DriverVerificationPage } =
                    await import("../features/admin/pages/DriverVerificationPage");
                  return { Component: DriverVerificationPage };
                },
              },
              {
                path: "drivers/:driverId",
                lazy: async () => {
                  const { default: AdminDriverDetailPage } =
                    await import("../features/admin/pages/AdminDriverDetailPage");
                  return { Component: AdminDriverDetailPage };
                },
              },
              {
                path: "vehicles",
                lazy: async () => {
                  const { default: VehicleVerificationPage } =
                    await import("../features/admin/pages/VehicleVerificationPage");
                  return { Component: VehicleVerificationPage };
                },
              },
              {
                path: "users",
                lazy: async () => {
                  const { default: UserManagementPage } =
                    await import("../features/admin/pages/UserManagementPage");
                  return { Component: UserManagementPage };
                },
              },
              {
                path: "users/:userId",
                lazy: async () => {
                  const { default: UserDetailsPage } =
                    await import("../features/admin/pages/UserDetailsPage");
                  return { Component: UserDetailsPage };
                },
              },
            ],
          },
        ],
      },
      {
        path: "privacy-policy",
        lazy: async () => {
          const { default: PrivacyPolicyPage } =
            await import("../features/legal/pages/PrivacyPolicyPage");
          return { Component: PrivacyPolicyPage };
        },
      },
      {
        path: "terms-and-conditions",
        lazy: async () => {
          const { default: TermsAndConditionsPage } =
            await import("../features/legal/pages/TermsAndConditionsPage");
          return { Component: TermsAndConditionsPage };
        },
      },
      {
        element: <ProtectedRoute />,
        children: [
          {
            path: "become-driver",
            lazy: async () => {
              const { default: BecomeDriverPage } =
                await import("../features/driver/pages/BecomeDriverPage");
              return { Component: BecomeDriverPage };
            },
          },
          {
            path: "profile",
            lazy: async () => {
              const { default: ProfilePage } =
                await import("../features/profile/pages/ProfilePage");
              return { Component: ProfilePage };
            },
          },
        ],
      },
      {
        path: "*",
        element: <NotFoundPage />,
      },
    ],
  },
]);
