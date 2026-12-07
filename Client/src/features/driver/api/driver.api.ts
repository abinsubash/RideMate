import apiClient from "../../../api/client";
import type {
  DriverDocumentState,
  LicenceDetails,
  LicenceCategory,
} from "../types/driver.types";

export type DriverApplicationStatus =
  | "DRAFT"
  | "PENDING"
  | "APPROVED"
  | "REJECTED";

export interface DriverApplicationRecord {
  id: string;
  status: DriverApplicationStatus;
  licence_number_masked: string | null;
  licence_expiry_date?: string;
  licence_categories: LicenceCategory[];
  upi_id_masked: string | null;
  licence_document_id: string | null;
  licence_document: {
    id: string;
    original_filename: string;
    status: string;
  } | null;
  rejection_reason?: string;
  draft_fields?: {
    licence_number: string;
    upi_id: string;
  };
}

interface DriverApplicationResponse {
  success: boolean;
  message: string;
  data: {
    application: DriverApplicationRecord | null;
  };
}

function applicationForm(
  details: LicenceDetails,
  document: DriverDocumentState,
) {
  const formData = new FormData();
  formData.append("licence_number", details.licenceNumber);
  formData.append("licence_expiry_date", details.expiryDate);
  formData.append("licence_categories", JSON.stringify(details.categories));
  formData.append("upi_id", details.upiId);
  if (document && "file" in document) {
    formData.append("licence_document", document.file);
  }
  return formData;
}

export const driverApi = {
  getMine: async (): Promise<DriverApplicationRecord | null> => {
    const response =
      await apiClient.get<DriverApplicationResponse>("/drivers/me");
    return response.data.data.application;
  },

  saveDraft: async (
    details: LicenceDetails,
    document: DriverDocumentState,
  ): Promise<DriverApplicationRecord> => {
    const response = await apiClient.post<DriverApplicationResponse>(
      "/drivers/me/application/draft",
      applicationForm(details, document),
      { headers: { "Content-Type": "multipart/form-data" } },
    );
    const application = response.data.data.application;
    if (!application) throw new Error("The driver draft was not saved.");
    return application;
  },

  submit: async (
    details: LicenceDetails,
    document: DriverDocumentState,
    rejected = false,
  ): Promise<DriverApplicationRecord> => {
    const response = await apiClient.post<DriverApplicationResponse>(
      rejected
        ? "/drivers/me/application/resubmit"
        : "/drivers/application",
      applicationForm(details, document),
      { headers: { "Content-Type": "multipart/form-data" } },
    );
    const application = response.data.data.application;
    if (!application) throw new Error("The driver application was not saved.");
    return application;
  },
};
