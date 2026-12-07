export const LICENCE_CATEGORIES = [
  { value: "MCWG", label: "Motorcycle with Gear (MCWG)" },
  { value: "MCWOG", label: "Motorcycle without Gear (MCWOG)" },
  { value: "LMV", label: "Light Motor Vehicle (LMV)" },
  { value: "TRANS", label: "Transport Vehicle" },
] as const;

export const MAX_DOCUMENT_SIZE_BYTES = 5 * 1024 * 1024;
export const ACCEPTED_DOCUMENT_TYPES = [
  "image/jpeg",
  "image/png",
  "application/pdf",
] as const;
