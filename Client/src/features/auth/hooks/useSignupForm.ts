import { useState } from "react";
import type { SignupFields } from "../types/auth.types";
import { signupSchema, type SignupFormData } from "../schemas/signup.schema";

export type SignupFieldName = keyof SignupFields;

export type SignupErrors = Partial<Record<SignupFieldName, string>>;

export const INITIAL_SIGNUP_FIELDS: SignupFields = {
  fullName: "",
  email: "",
  phone: "",
  password: "",
  gender: "",
  confirmPassword: "",
  termsAccepted: false,
};

export const PASSWORD_REQUIREMENTS = [
  {
    id: "length",
    label: "At least 8 characters",
    test: (password: string) => password.length >= 8,
  },
  {
    id: "uppercase",
    label: "One uppercase letter",
    test: (password: string) => /[A-Z]/.test(password),
  },
  {
    id: "lowercase",
    label: "One lowercase letter",
    test: (password: string) => /[a-z]/.test(password),
  },
  {
    id: "number",
    label: "One number",
    test: (password: string) => /\d/.test(password),
  },
  {
    id: "special",
    label: "One special character",
    test: (password: string) => /[^A-Za-z0-9]/.test(password),
  },
] as const;

export function getPasswordRequirements(password: string): boolean[] {
  return PASSWORD_REQUIREMENTS.map((requirement) => requirement.test(password));
}

export function useSignupForm() {
  const [fields, setFields] = useState<SignupFields>(INITIAL_SIGNUP_FIELDS);

  const [touched, setTouched] = useState<
    Partial<Record<SignupFieldName, boolean>>
  >({});

  const [submitted, setSubmitted] = useState(false);

  function changeField<K extends SignupFieldName>(
    field: K,
    value: SignupFields[K],
  ) {
    setFields((current) => ({
      ...current,
      [field]: value,
    }));
  }

  function touchField(field: SignupFieldName) {
    setTouched((current) => ({
      ...current,
      [field]: true,
    }));
  }

  function validate(): SignupFormData | null {
    setSubmitted(true);

    const result = signupSchema.safeParse(fields);

    if (!result.success) {
      return null;
    }

    return result.data;
  }

  const errors = getErrors(fields, submitted, touched);

  return {
    fields,
    errors,
    changeField,
    touchField,
    validate,
  };
}

function getErrors(
  fields: SignupFields,
  showAll: boolean,
  touched: Partial<Record<SignupFieldName, boolean>>,
): SignupErrors {
  const errors: SignupErrors = {};

  const result = signupSchema.safeParse(fields);

  if (result.success) {
    return errors;
  }

  for (const issue of result.error.issues) {
    const field = issue.path[0] as SignupFieldName;

    if (showAll || touched[field]) {
      errors[field] ??= issue.message;
    }
  }

  return errors;
}
