import { z } from "zod";

export const signupSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(2, "Enter your name using at least two characters."),

    email: z
      .string()
      .trim()
      .toLowerCase()
      .email("Enter a valid email address."),

    phone: z
      .string()
      .transform((value) => value.replace(/\D/g, ""))
      .pipe(
        z.string().length(10, "Enter a valid 10-digit Indian mobile number."),
      ),

    password: z
      .string()
      .min(8, "Password must contain at least 8 characters.")
      .regex(/[A-Z]/, "Password must contain an uppercase letter.")
      .regex(/[a-z]/, "Password must contain a lowercase letter.")
      .regex(/\d/, "Password must contain a number.")
      .regex(/[^A-Za-z0-9]/, "Password must contain a special character."),

    gender: z
      .string()
      .min(1, "Please select your gender.")
      .pipe(z.enum(["MALE", "FEMALE", "OTHER"])),

    confirmPassword: z.string().min(1, "Please confirm your password."),

    termsAccepted: z.boolean().refine((value) => value, {
      message: "Please accept the Terms of Service and Privacy Policy.",
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export type SignupFormData = z.infer<typeof signupSchema>;
