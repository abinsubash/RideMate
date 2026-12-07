import { z } from 'zod';

import { LICENCE_CATEGORIES } from '../types/driver.types.js';

const objectIdSchema = z.string().regex(/^[a-f\d]{24}$/i, 'Invalid ID');
const dateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Use a valid YYYY-MM-DD date')
  .refine((value) => {
    const date = new Date(`${value}T00:00:00.000Z`);
    return (
      !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
    );
  }, 'Enter a valid calendar date');

const categoriesSchema = z.preprocess(
  (value: unknown) => {
    if (typeof value !== 'string') return value;
    try {
      return JSON.parse(value) as unknown;
    } catch {
      return value.split(',').map((category) => category.trim());
    }
  },
  z.array(z.enum(LICENCE_CATEGORIES)).min(1).max(LICENCE_CATEGORIES.length),
);

const draftText = (max: number) =>
  z.preprocess(
    (value: unknown) => (value === '' ? null : value),
    z.string().trim().max(max).nullable().optional(),
  );

const draftCategoriesSchema = z.preprocess(
  (value: unknown) => {
    if (value === '') return null;
    if (typeof value !== 'string') return value;
    try {
      return JSON.parse(value) as unknown;
    } catch {
      return value.split(',').map((category) => category.trim());
    }
  },
  z
    .array(z.enum(LICENCE_CATEGORIES))
    .max(LICENCE_CATEGORIES.length)
    .nullable()
    .optional(),
);

export const driverDraftBodySchema = z
  .object({
    licence_number: draftText(24),
    licence_expiry_date: z.preprocess(
      (value: unknown) => (value === '' ? null : value),
      dateSchema.nullable().optional(),
    ),
    licence_categories: draftCategoriesSchema,
    upi_id: draftText(320),
  })
  .strict()
  .transform((value) => ({
    ...value,
    ...(typeof value.licence_number === 'string'
      ? {
          licence_number: value.licence_number
            .toUpperCase()
            .replace(/[\s-]/g, ''),
        }
      : {}),
    ...(typeof value.upi_id === 'string'
      ? { upi_id: value.upi_id.toLowerCase() }
      : {}),
  }));

export const driverDraftRequestSchema = z
  .object({
    body: driverDraftBodySchema,
    params: z.object({}).strict().optional(),
    query: z.object({}).strict().optional(),
  })
  .strict();

export type DriverDraftInput = z.infer<typeof driverDraftBodySchema>;

export const driverApplicationBodySchema = z
  .object({
    licence_number: z
      .string()
      .trim()
      .transform((value) => value.toUpperCase().replace(/[\s-]/g, ''))
      .pipe(
        z
          .string()
          .min(6)
          .max(24)
          .regex(/^[A-Z0-9/]+$/, 'Enter a valid licence number'),
      ),
    licence_expiry_date: dateSchema,
    licence_categories: categoriesSchema,
    upi_id: z
      .string()
      .trim()
      .toLowerCase()
      .regex(
        /^[a-z0-9._-]{2,256}@[a-z][a-z0-9.-]{1,63}$/,
        'Enter a valid UPI ID',
      ),
  })
  .strict()
  .superRefine((value, context) => {
    if (value.licence_expiry_date <= new Date().toISOString().slice(0, 10)) {
      context.addIssue({
        code: 'custom',
        path: ['licence_expiry_date'],
        message: 'Licence must not be expired',
      });
    }
  });

export const driverApplicationRequestSchema = z
  .object({
    body: driverApplicationBodySchema,
    params: z.object({}).strict().optional(),
    query: z.object({}).strict().optional(),
  })
  .strict();

export const availabilityRequestSchema = z
  .object({
    body: z.object({ is_active: z.boolean() }).strict(),
    params: z.object({}).strict().optional(),
    query: z.object({}).strict().optional(),
  })
  .strict();

export const driverIdRequestSchema = z
  .object({
    body: z.object({}).strict().optional(),
    params: z.object({ id: objectIdSchema }).strict(),
    query: z.object({}).strict().optional(),
  })
  .strict();

export const driverListRequestSchema = z
  .object({
    body: z.object({}).strict().optional(),
    params: z.object({}).strict().optional(),
    query: z
      .object({
        status: z.enum(['PENDING', 'APPROVED', 'REJECTED']).default('PENDING'),
        page: z.coerce.number().int().min(1).default(1),
        limit: z.coerce.number().int().min(1).max(100).default(20),
      })
      .strict(),
  })
  .strict();

export const driverReviewRequestSchema = z
  .object({
    body: z
      .object({
        status: z.enum(['APPROVED', 'REJECTED']),
        rejection_reason: z.preprocess(
          (value: unknown) =>
            typeof value === 'string' && value.trim() === ''
              ? undefined
              : value,
          z.string().trim().max(1000).optional(),
        ),
      })
      .strict(),
    params: z.object({ id: objectIdSchema }).strict(),
    query: z.object({}).strict().optional(),
  })
  .strict();

export type DriverApplicationRequest = z.infer<
  typeof driverApplicationRequestSchema
>['body'];
