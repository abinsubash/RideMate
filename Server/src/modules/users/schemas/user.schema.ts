
import { z } from 'zod';
import { CURRENT_ROLES, GENDERS } from '../types/user.types.js';

// Shared password validation for Set Password and Change Password.
const newPasswordSchema = z
  .string()
  .min(8, 'New password must contain at least 8 characters')
  .max(72, 'New password cannot exceed 72 characters')
  .regex(/[A-Z]/, 'Include at least one uppercase letter')
  .regex(/[a-z]/, 'Include at least one lowercase letter')
  .regex(/\d/, 'Include at least one number')
  .regex(/[^A-Za-z0-9]/, 'Include at least one special character');

export const updateProfileSchema = z
  .object({
    body: z
      .object({
        name: z
          .string()
          .trim()
          .min(2, 'Name must contain at least 2 characters')
          .max(50, 'Name cannot exceed 50 characters')
          .optional(),

        phone: z
          .string()
          .trim()
          .regex(/^\+?[1-9]\d{7,14}$/, 'Enter a valid phone number')
          .optional(),

        gender: z.enum(GENDERS).optional(),

        date_of_birth: z.coerce.date().optional(),

        location: z
          .string()
          .trim()
          .max(100, 'Location cannot exceed 100 characters')
          .optional(),

        bio: z
          .string()
          .trim()
          .max(200, 'Bio cannot exceed 200 characters')
          .optional(),
      })
      .strict()
      .refine(
        (data) => Object.keys(data).length > 0,
        'At least one field is required',
      ),

    params: z.object({}).optional(),
    query: z.object({}).optional(),
  })
  .strict();

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>['body'];

export const changePasswordSchema = z
  .object({
    body: z
      .object({
        current_password: z.string().min(1, 'Current password is required'),
        new_password: newPasswordSchema,
      })
      .strict()
      .refine((data) => data.current_password !== data.new_password, {
        message: 'New password must be different from your current password.',
        path: ['new_password'],
      }),

    params: z.object({}).optional(),
    query: z.object({}).optional(),
  })
  .strict();

export type ChangePasswordInput = z.infer<typeof changePasswordSchema>['body'];

export const setPasswordSchema = z
  .object({
    body: z
      .object({
        new_password: newPasswordSchema,
      })
      .strict(),

    params: z.object({}).optional(),
    query: z.object({}).optional(),
  })
  .strict();

export type SetPasswordInput = z.infer<typeof setPasswordSchema>['body'];

export const currentRoleSchema = z
  .object({
    body: z
      .object({
        current_role: z.enum(CURRENT_ROLES),
      })
      .strict(),
    params: z.object({}).strict().optional(),
    query: z.object({}).strict().optional(),
  })
  .strict();
