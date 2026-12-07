import type { VehicleType } from "../types/vehicle.types";

export const VEHICLE_TYPES: {
  value: VehicleType;
  label: string;
}[] = [
  { value: "BIKE", label: "Bike / Two Wheeler" },
  { value: "AUTO", label: "Auto" },
  { value: "CAR", label: "Car / Four Wheeler" },
];

export const VEHICLE_DOCUMENTS = [
  {
    type: "rc",
    label: "Registration Certificate (RC)",
    uploadLabel: "Upload RC",
  },
  {
    type: "insurance",
    label: "Insurance Document",
    uploadLabel: "Upload Insurance",
  },
  {
    type: "puc",
    label: "Pollution Certificate (PUC)",
    uploadLabel: "Upload PUC",
  },
] as const;

