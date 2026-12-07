export type DriverReviewStatus =
  | "not-submitted"
  | "draft"
  | "pending"
  | "approved"
  | "rejected";

export type LicenceCategory =
  | "MCWG"
  | "MCWOG"
  | "LMV"
  | "TRANS";

export interface LicenceDetails {
  licenceNumber: string;
  expiryDate: string;
  categories: LicenceCategory[];
  upiId: string;
}

export interface SelectedDocument {
  file: File;
  status: "selected";
}

export interface StoredDocument {
  id: string;
  filename: string;
  status: string;
}

export type DriverDocumentState = SelectedDocument | StoredDocument | null;
