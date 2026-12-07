import { LegalPageLayout } from "../components/LegalPageLayout";
import { privacyPolicyDocument } from "../data/privacyPolicy.data";
import type { LegalNavLink } from "../types/legal.types";

const relatedLinks: readonly LegalNavLink[] = [
  { label: "Terms and Conditions", to: "/terms-and-conditions" },
];

export default function PrivacyPolicyPage() {
  return (
    <LegalPageLayout
      document={privacyPolicyDocument}
      relatedLinks={relatedLinks}
    />
  );
}
