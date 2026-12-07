import { z } from 'zod';

import { VEHICLE_TYPES } from '../types/vehicleCatalog.types.js';
import { VEHICLE_OWNERSHIP_TYPES } from '../types/vehicle.types.js';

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

const adminListQuerySchema = z
  .object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
    search: z.string().trim().max(100).optional(),
    status: z.enum(['PENDING', 'APPROVED', 'REJECTED']).optional(),
    vehicleType: z.enum(VEHICLE_TYPES).optional(),
    ownershipType: z.enum(VEHICLE_OWNERSHIP_TYPES).optional(),
    fromDate: dateSchema.optional(),
    toDate: dateSchema.optional(),
  })
  .strict()
  .refine(
    ({ fromDate, toDate }) => !fromDate || !toDate || fromDate <= toDate,
    { path: ['toDate'], message: 'toDate must be on or after fromDate' },
  );

export const adminVehicleListRequestSchema = z
  .object({
    body: z.object({}).strict().optional(),
    params: z.object({}).strict().optional(),
    query: adminListQuerySchema,
  })
  .strict();

export const adminVehicleIdRequestSchema = z
  .object({
    body: z.object({}).strict().optional(),
    params: z.object({ id: objectIdSchema }).strict(),
    query: z.object({}).strict().optional(),
  })
  .strict();

const rejectionReasonSchema = z.preprocess(
  (value: unknown) =>
    typeof value === 'string' && value.trim() === '' ? undefined : value,
  z.string().trim().max(1000).optional(),
);

export const adminVehicleReviewRequestSchema = z
  .object({
    body: z
      .object({
        decision: z.enum(['APPROVE', 'REJECT']),
        rejectionReason: rejectionReasonSchema,
      })
      .strict(),
    params: z.object({ id: objectIdSchema }).strict(),
    query: z.object({}).strict().optional(),
  })
  .strict();

export type AdminVehicleListQuery = z.infer<
  typeof adminVehicleListRequestSchema
>['query'];
export type AdminVehicleReviewBody = z.infer<
  typeof adminVehicleReviewRequestSchema
>['body'];
