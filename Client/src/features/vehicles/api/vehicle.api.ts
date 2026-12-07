import apiClient from "../../../api/client";
import type { DriverDocumentState } from "../../driver/types/driver.types";
import type {
  VehicleCatalogEntry,
  VehicleDocumentType,
  VehicleFormValues,
  VehicleSubmission,
  VehicleType,
} from "../types/vehicle.types";

export interface ApiDocument {
  id: string;
  type: "LICENCE" | "RC" | "INSURANCE" | "PUC" | "RENTAL_AGREEMENT";
  original_filename: string;
  status: string;
  expires_at?: string | null;
}

export interface ApiVehicle {
  id: string;
  catalog_id: string | null;
  type?: VehicleType | null;
  make?: string | null;
  model?: string | null;
  colour?: string | null;
  registration_number?: string | null;
  seats?: number | null;
  ownership_type?: "OWN" | "RENTAL" | null;
  rental_start_date?: string | null;
  rental_end_date?: string | null;
  insurance_expiry_date?: string | null;
  puc_expiry_date?: string | null;
  status: "DRAFT" | "PENDING" | "APPROVED" | "REJECTED";
  rejection_reason?: string | null;
  is_active: boolean;
  documents: ApiDocument[];
}

interface VehicleResponse {
  success: boolean;
  message: string;
  data: { vehicle: ApiVehicle };
}

interface VehicleListResponse {
  success: boolean;
  message: string;
  data: { items: ApiVehicle[] };
}

interface CatalogResponse {
  success: boolean;
  message: string;
  data: {
    items: Array<{
      id: string;
      type: VehicleType;
      make: string;
      model: string;
      max_seats: number;
    }>;
  };
}

const fileFields: Record<VehicleDocumentType, string> = {
  rc: "rc_document",
  insurance: "insurance_document",
  puc: "puc_document",
  rentalAgreement: "rental_agreement_document",
};

function toFormData(
  values: VehicleFormValues,
  documents: Partial<
    Record<VehicleDocumentType, Exclude<DriverDocumentState, null>>
  >,
  catalog: VehicleCatalogEntry[],
) {
  const formData = new FormData();
  const catalogEntry = catalog.find(
    (entry) =>
      entry.type === values.type &&
      entry.make === values.make &&
      entry.model === values.model,
  );
  formData.append("catalog_id", catalogEntry?.id ?? "");
  formData.append("colour", values.colour);
  formData.append("registration_number", values.registrationNumber);
  formData.append("seats", values.seats);
  formData.append("ownership_type", values.ownership);
  formData.append("rental_start_date", values.rentalStartDate);
  formData.append("rental_end_date", values.rentalEndDate);
  formData.append("insurance_expiry_date", values.insuranceExpiryDate);
  formData.append("puc_expiry_date", values.pollutionExpiryDate);

  for (const [type, field] of Object.entries(fileFields) as [
    VehicleDocumentType,
    string,
  ][]) {
    const document = documents[type];
    if (document && "file" in document) {
      formData.append(field, document.file);
    }
  }
  return formData;
}

function mapDocument(document: ApiDocument) {
  const type: Record<ApiDocument["type"], VehicleDocumentType | null> = {
    LICENCE: null,
    RC: "rc",
    INSURANCE: "insurance",
    PUC: "puc",
    RENTAL_AGREEMENT: "rentalAgreement",
  };
  const mappedType = type[document.type];
  if (!mappedType) return null;
  return [
    mappedType,
    {
      id: document.id,
      filename: document.original_filename,
      status: document.status,
    },
  ] as const;
}

export function mapApiVehicle(vehicle: ApiVehicle): VehicleSubmission {
  const documents = Object.fromEntries(
    vehicle.documents.map(mapDocument).filter((entry) => entry !== null),
  ) as VehicleSubmission["documents"];
  return {
    id: vehicle.id,
    isActive: vehicle.is_active,
    status: vehicle.status.toLowerCase() as VehicleSubmission["status"],
    rejectionReason: vehicle.rejection_reason ?? undefined,
    details: {
      type: vehicle.type ?? "",
      make: vehicle.make ?? "",
      model: vehicle.model ?? "",
      colour: vehicle.colour ?? "",
      registrationNumber: vehicle.registration_number ?? "",
      seats: vehicle.seats?.toString() ?? "",
      ownership: vehicle.ownership_type ?? "OWN",
      rentalStartDate: vehicle.rental_start_date?.slice(0, 10) ?? "",
      rentalEndDate: vehicle.rental_end_date?.slice(0, 10) ?? "",
      insuranceExpiryDate: vehicle.insurance_expiry_date?.slice(0, 10) ?? "",
      pollutionExpiryDate: vehicle.puc_expiry_date?.slice(0, 10) ?? "",
    },
    documents,
  };
}

export const vehicleApi = {
  listMine: async (): Promise<VehicleSubmission[]> => {
    const response = await apiClient.get<VehicleListResponse>("/vehicles/me");
    return response.data.data.items.map(mapApiVehicle);
  },

  getCatalog: async (): Promise<VehicleCatalogEntry[]> => {
    const response = await apiClient.get<CatalogResponse>("/vehicle-catalog");
    return response.data.data.items.map((entry) => ({
      id: entry.id,
      type: entry.type,
      make: entry.make,
      model: entry.model,
      maxSeats: entry.max_seats,
    }));
  },

  saveDraft: async (
    values: VehicleFormValues,
    documents: VehicleSubmission["documents"],
    catalog: VehicleCatalogEntry[],
    draftId?: string,
  ): Promise<VehicleSubmission> => {
    const formData = toFormData(values, documents, catalog);
    const url = draftId ? `/vehicles/${draftId}/draft` : "/vehicles/drafts";
    const response = draftId
      ? await apiClient.patch<VehicleResponse>(url, formData, {
          headers: { "Content-Type": "multipart/form-data" },
        })
      : await apiClient.post<VehicleResponse>(url, formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
    return mapApiVehicle(response.data.data.vehicle);
  },

  submit: async (
    values: VehicleFormValues,
    documents: VehicleSubmission["documents"],
    catalog: VehicleCatalogEntry[],
    draftId?: string,
    rejectedId?: string,
  ): Promise<VehicleSubmission> => {
    const formData = toFormData(values, documents, catalog);
    const response = rejectedId
      ? await apiClient.patch<VehicleResponse>(
          `/vehicles/${rejectedId}`,
          formData,
          { headers: { "Content-Type": "multipart/form-data" } },
        )
      : draftId
        ? await apiClient.post<VehicleResponse>(
            `/vehicles/${draftId}/submit`,
            formData,
            { headers: { "Content-Type": "multipart/form-data" } },
          )
        : await apiClient.post<VehicleResponse>("/vehicles", formData, {
            headers: { "Content-Type": "multipart/form-data" },
          });
    return mapApiVehicle(response.data.data.vehicle);
  },

  setAvailability: async (
    vehicleId: string,
    isActive: boolean,
  ): Promise<boolean> => {
    const response = await apiClient.patch<{
      success: boolean;
      message: string;
      data: { vehicle: { id: string; is_active: boolean } };
    }>(`/vehicles/${vehicleId}/availability`, { is_active: isActive });
    return response.data.data.vehicle.is_active;
  },
};
