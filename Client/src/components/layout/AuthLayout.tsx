import type { ReactNode } from "react";
import AuthNavbar from "./AuthNavbar";

interface AuthLayoutProps {
  aside: ReactNode;
  children: ReactNode;
  contentLabelledBy?: string;
  contentFirstOnMobile?: boolean;
  navActionLabel?: string;
  navActionTo?: string;
}

export default function AuthLayout({
  aside,
  children,
  contentLabelledBy = "login-form-heading",
  contentFirstOnMobile = false,
  navActionLabel = "Log in",
  navActionTo = "/login",
}: AuthLayoutProps) {
  return (
    <div className="min-h-screen bg-canvas">
      <AuthNavbar actionLabel={navActionLabel} actionTo={navActionTo} />
      <main className="mx-auto grid min-h-[calc(100vh-4rem)] max-w-7xl grid-cols-1 items-center gap-10 px-5 py-10 lg:grid-cols-2 lg:gap-16 lg:px-8 lg:py-14">
        <aside
          className={`mx-auto w-full max-w-lg ${contentFirstOnMobile ? "order-2 lg:order-1" : ""}`}
        >
          {aside}
        </aside>
        <section
          aria-labelledby={contentLabelledBy}
          className={`mx-auto w-full max-w-lg ${contentFirstOnMobile ? "order-1 lg:order-2" : ""}`}
        >
          {children}
        </section>
      </main>
    </div>
  );
}
