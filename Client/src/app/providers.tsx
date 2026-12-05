import type { ReactNode } from "react";
import { CookieConsentProvider } from "../components/common/CookieConsent";
import { ThemeProvider } from "../components/theme/ThemeProvider";

interface AppProvidersProps {
  children: ReactNode;
}

export function AppProviders({ children }: AppProvidersProps) {
  return (
    <ThemeProvider>
      <CookieConsentProvider>{children}</CookieConsentProvider>
    </ThemeProvider>
  );
}
