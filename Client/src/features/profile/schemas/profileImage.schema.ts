import { z } from "zod";

export const MAX_PROFILE_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;

export const profileImageFileSchema = z
  .custom<File>(
    (value): value is File =>
      typeof File !== "undefined" && value instanceof File,
    { message: "Choose an image file." },
  )
  .refine((file) => file.size > 0, "The selected image is empty.")
  .refine(
    (file) => file.size <= MAX_PROFILE_IMAGE_SIZE_BYTES,
    "Choose an image smaller than 5 MB.",
  )
  .refine(
    (file) => file.type === "image/jpeg" || file.type === "image/png",
    "Choose a JPG or PNG image.",
  );
