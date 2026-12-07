export const VEHICLE_TYPES = ['BIKE', 'AUTO', 'CAR'] as const;

export type VehicleType = (typeof VEHICLE_TYPES)[number];

export interface IVehicleCatalog {
  type: VehicleType;
  make: string;
  model: string;
  max_seats: number;
  is_active: boolean;
  deactivation_reason?: string;
  created_at: Date;
  updated_at: Date;
}
