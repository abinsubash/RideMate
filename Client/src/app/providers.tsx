import type { ReactNode } from "react";
import { CookieConsentProvider } from "../components/common/CookieConsent";

interface AppProvidersProps {
  children: ReactNode;
}

export function AppProviders({ children }: AppProvidersProps) {
  return <CookieConsentProvider>{children}</CookieConsentProvider>;
}
