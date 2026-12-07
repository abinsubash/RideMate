import { z } from 'zod';

import { VEHICLE_TYPES } from '../types/vehicleCatalog.types.js';
import { VEHICLE_OWNERSHIP_TYPES } from '../types/vehicle.types.js';

const objectIdSchema = z.string().regex(/^[a-f\d]{24}$/i, 'Invalid ID');

const calendarDateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Use a valid YYYY-MM-DD date')
  .refine((value) => {
    const date = new Date(`${value}T00:00:00.000Z`);
    return (
      !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
    );
  }, 'Enter a valid calendar date');

const optionalDate = z.preprocess(
  (value: unknown) => (value === '' ? undefined : value),
  calendarDateSchema.optional(),
);

const requiredExpiryDate = calendarDateSchema.refine(
  (value) => value > new Date().toISOString().slice(0, 10),
  {
    message: 'Document expiry date must be in the future',
  },
);

export const vehicleBodySchema = z
  .object({
    catalog_id: objectIdSchema,
    colour: z.string().trim().min(1).max(50),
    registration_number: z
      .string()
      .trim()
      .transform((value) => value.toUpperCase().replace(/[\s-]/g, ''))
      .pipe(
        z
          .string()
          .min(6)
          .max(12)
          .regex(
            /^(?:[A-Z]{2}\d{1,2}[A-Z]{1,3}\d{1,4}|BH\d{2}[A-Z]{2}\d{4})$/,
            'Enter a valid vehicle registration number',
          ),
      ),
    seats: z.coerce.number().int().min(1).max(8),
    ownership_type: z.enum(VEHICLE_OWNERSHIP_TYPES),
    rental_start_date: optionalDate,
    rental_end_date: optionalDate,
    insurance_expiry_date: requiredExpiryDate,
    puc_expiry_date: requiredExpiryDate,
  })
  .strict()
  .superRefine((value, context) => {
    if (value.ownership_type === 'RENTAL') {
      if (!value.rental_start_date) {
        context.addIssue({
          code: 'custom',
          path: ['rental_start_date'],
          message: 'Rental start date is required',
        });
      }
      if (!value.rental_end_date) {
        context.addIssue({
          code: 'custom',
          path: ['rental_end_date'],
          message: 'Rental end date is required',
        });
      } else if (
        value.rental_start_date &&
        value.rental_end_date <= value.rental_start_date
      ) {
        context.addIssue({
          code: 'custom',
          path: ['rental_end_date'],
          message: 'Rental end date must be after the start date',
        });
      }
    } else if (value.rental_start_date || value.rental_end_date) {
      context.addIssue({
        code: 'custom',
        path: ['rental_start_date'],
        message: 'Own vehicles must not include rental dates',
      });
    }
  });

export const vehicleRequestSchema = z
  .object({
    body: vehicleBodySchema,
    params: z.object({}).strict().optional(),
    query: z.object({}).strict().optional(),
  })
  .strict();

const draftDate = z.preprocess(
  (value: unknown) => (value === '' ? null : value),
  calendarDateSchema.nullable().optional(),
);

const draftText = (max: number) =>
  z.preprocess(
    (value: unknown) => (value === '' ? null : value),
    z.string().trim().max(max).nullable().optional(),
  );

export const vehicleDraftBodySchema = z
  .object({
    catalog_id: z.preprocess(
      (value: unknown) => (value === '' ? null : value),
      objectIdSchema.nullable().optional(),
    ),
    colour: draftText(50),
    registration_number: z
      .preprocess(
        (value: unknown) => (value === '' ? null : value),
        z.string().trim().max(20).nullable().optional(),
      )
      .transform((value) =>
        typeof value === 'string'
          ? value.toUpperCase().replace(/[\s-]/g, '')
          : value,
      ),
    seats: z.preprocess(
      (value: unknown) => (value === '' || value === null ? null : value),
      z.coerce.number().int().min(1).max(8).nullable().optional(),
    ),
    ownership_type: z.preprocess(
      (value: unknown) => (value === '' ? null : value),
      z.enum(VEHICLE_OWNERSHIP_TYPES).nullable().optional(),
    ),
    rental_start_date: draftDate,
    rental_end_date: draftDate,
    insurance_expiry_date: draftDate,
    puc_expiry_date: draftDate,
  })
  .strict();

export const vehicleDraftRequestSchema = z
  .object({
    body: vehicleDraftBodySchema,
    params: z.object({ id: objectIdSchema }).strict().optional(),
    query: z.object({}).strict().optional(),
  })
  .strict();

export const vehicleDraftIdRequestSchema = z
  .object({
    body: vehicleDraftBodySchema,
    params: z.object({ id: objectIdSchema }).strict(),
    query: z.object({}).strict().optional(),
  })
  .strict();

export const vehicleIdRequestSchema = z
  .object({
    body: z.object({}).strict().optional(),
    params: z.object({ id: objectIdSchema }).strict(),
    query: z.object({}).strict().optional(),
  })
  .strict();

export const vehicleAvailabilityRequestSchema = z
  .object({
    body: z.object({ is_active: z.boolean() }).strict(),
    params: z.object({ id: objectIdSchema }).strict(),
    query: z.object({}).strict().optional(),
  })
  .strict();

export const vehicleSubmitRequestSchema = z
  .object({
    body: vehicleBodySchema,
    params: z.object({ id: objectIdSchema }).strict(),
    query: z.object({}).strict().optional(),
  })
  .strict();

export const vehicleReviewRequestSchema = z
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

export const vehicleListRequestSchema = z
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

export const catalogueListRequestSchema = z
  .object({
    body: z.object({}).strict().optional(),
    params: z.object({}).strict().optional(),
    query: z
      .object({
        type: z.enum(VEHICLE_TYPES).optional(),
      })
      .strict(),
  })
  .strict();

const catalogEntrySchema = z
  .object({
    type: z.enum(VEHICLE_TYPES),
    make: z.string().trim().min(1).max(80),
    model: z.string().trim().min(1).max(80),
    max_seats: z.coerce.number().int().min(1).max(8),
  })
  .strict();

export const catalogCreateRequestSchema = z
  .object({
    body: catalogEntrySchema,
    params: z.object({}).strict().optional(),
    query: z.object({}).strict().optional(),
  })
  .strict();

export const catalogUpdateRequestSchema = z
  .object({
    body: catalogEntrySchema
      .pick({ make: true, model: true, max_seats: true })
      .partial()
      .strict()
      .refine((value) => Object.keys(value).length > 0, {
        message: 'At least one catalogue field is required',
      }),
    params: z.object({ id: objectIdSchema }).strict(),
    query: z.object({}).strict().optional(),
  })
  .strict();

export const catalogDeactivateRequestSchema = z
  .object({
    body: z
      .object({
        deactivation_reason: z.string().trim().min(1).max(500),
      })
      .strict(),
    params: z.object({ id: objectIdSchema }).strict(),
    query: z.object({}).strict().optional(),
  })
  .strict();

export const documentIdRequestSchema = z
  .object({
    body: z
      .object({
        status: z.enum(['APPROVED', 'REJECTED']).optional(),
        rejection_reason: z.string().trim().min(1).max(1000).optional(),
      })
      .strict()
      .optional(),
    params: z.object({ id: objectIdSchema }).strict(),
    query: z.object({}).strict().optional(),
  })
  .strict();

export type VehicleRequestBody = z.infer<typeof vehicleBodySchema>;
export type VehicleDraftRequestBody = z.infer<typeof vehicleDraftBodySchema>;
export type VehicleAvailabilityRequestBody = z.infer<
  typeof vehicleAvailabilityRequestSchema
>['body'];
export type VehicleListQuery = z.infer<
  typeof vehicleListRequestSchema
>['query'];
export type VehicleReviewBody = z.infer<
  typeof vehicleReviewRequestSchema
>['body'];
