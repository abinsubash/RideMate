import { LegalPageLayout } from "../components/LegalPageLayout";
import { termsAndConditions } from "../data/termsAndConditions.data";
import type { LegalNavLink } from "../types/legal.types";

const relatedLinks: readonly LegalNavLink[] = [
  { label: "Privacy Policy", to: "/privacy-policy" },
];

export default function TermsAndConditionsPage() {
  return (
    <LegalPageLayout
      document={termsAndConditions}
      relatedLinks={relatedLinks}
    />
  );
}
