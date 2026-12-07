export type LegalBlock =
  | { type: "paragraph"; text: string }
  | { type: "list"; items: readonly string[] }
  | { type: "note"; text: string }
  | { type: "heading"; text: string }
  | {
      type: "link-paragraph";
      before: string;
      linkText: string;
      to: string;
      after?: string;
    };

export interface LegalSectionContent {
  id: string;
  number: number;
  title: string;
  blocks: readonly LegalBlock[];
}

export interface LegalDocument {
  title: string;
  effectiveDate: string;
  lastUpdated: string;
  draftNotice: string;
  introduction?: string;
  sections: readonly LegalSectionContent[];
}

export interface LegalNavLink {
  label: string;
  to: string;
}
