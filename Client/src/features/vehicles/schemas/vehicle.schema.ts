import { z } from "zod";
import type {
  VehicleCatalogEntry,
  VehicleFormValues,
} from "../types/vehicle.types";

export function validateVehicleDetails(
  values: VehicleFormValues,
  catalog: VehicleCatalogEntry[],
) {
  const errors: Partial<Record<keyof VehicleFormValues, string>> = {};
  const selectedModel = catalog.find(
    (entry) =>
      entry.type === values.type &&
      entry.make === values.make &&
      entry.model === values.model,
  );
  const seats = Number(values.seats);

  if (!values.type) errors.type = "Select a vehicle type.";
  if (!values.make) errors.make = "Select a vehicle make.";
  if (!values.model) errors.model = "Select a vehicle model.";
  if (!values.colour.trim()) errors.colour = "Vehicle colour is required.";
  if (
    !values.registrationNumber.trim() ||
    !/^[A-Za-z0-9 -]{4,15}$/.test(values.registrationNumber.trim())
  ) {
    errors.registrationNumber =
      "Enter a valid registration number (e.g. KL 11 AB 1234).";
  }
  if (
    !Number.isInteger(seats) ||
    seats < 1 ||
    !selectedModel ||
    seats > selectedModel.maxSeats
  ) {
    errors.seats = selectedModel
      ? `Enter a seat count from 1 to ${selectedModel.maxSeats}.`
      : "Select a vehicle model to set the seat limit.";
  }
  if (values.ownership === "RENTAL") {
    if (!values.rentalStartDate) {
      errors.rentalStartDate = "Rental start date is required.";
    }
    if (!values.rentalEndDate) {
      errors.rentalEndDate = "Rental end date is required.";
    } else if (
      values.rentalStartDate &&
      values.rentalEndDate <= values.rentalStartDate
    ) {
      errors.rentalEndDate = "Rental end date must be after the start date.";
    }
  }
  if (!values.insuranceExpiryDate) {
    errors.insuranceExpiryDate = "Insurance expiry date is required.";
  }
  if (!values.pollutionExpiryDate) {
    errors.pollutionExpiryDate = "Pollution certificate expiry date is required.";
  }

  return errors;
}

export const vehicleTypeSchema = z.enum(["BIKE", "AUTO", "CAR"]);
