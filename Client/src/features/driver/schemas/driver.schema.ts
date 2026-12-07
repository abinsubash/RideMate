
import { z } from "zod";
import type { LicenceCategory } from "../types/driver.types";

const licenceCategories: [LicenceCategory, ...LicenceCategory[]] = [
  "MCWG",
  "MCWOG",
  "LMV",
  "TRANS",
];

export const driverApplicationSchema = z.object({
  licenceNumber: z
    .string()
    .trim()
    .min(1, "Enter your driving licence number.")
    .regex(
      /^[A-Za-z0-9 -]{6,20}$/,
      "Enter a valid driving licence number.",
    ),

  expiryDate: z
    .string()
    .min(1, "Select your driving licence expiry date.")
    .refine(
      (date) => date > new Date().toISOString().slice(0, 10),
      "Your licence must not be expired.",
    ),

  categories: z
    .array(z.enum(licenceCategories))
    .min(1, "Select at least one category."),

  upiId: z
    .string()
    .trim()
    .regex(
      /^[\w.-]{2,256}@[A-Za-z][A-Za-z0-9.-]{1,63}$/,
      "Enter a valid UPI ID, for example name@bank.",
    ),
});

export type DriverApplicationErrors = Partial<
  Record<keyof z.infer<typeof driverApplicationSchema> | "document", string>
>;
