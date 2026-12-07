import { z } from 'zod';

import {
  MAX_SUSPENSION_HOURS,
  MIN_SUSPENSION_HOURS,
} from '../constants/userSuspension.constants.js';
import { USER_ROLES } from '../types/user.types.js';
import { SUSPENSION_DURATION_UNITS } from '../types/userSuspension.types.js';

const objectIdSchema = z.string().regex(/^[a-f\d]{24}$/i, 'Invalid user ID');
const dateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Use a valid YYYY-MM-DD date')
  .refine((value) => {
    const date = new Date(`${value}T00:00:00.000Z`);
    return (
      !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
    );
  }, 'Enter a valid calendar date');

const listQuerySchema = z
  .object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
    search: z.string().trim().max(100).optional(),
    status: z.enum(['ACTIVE', 'SUSPENDED']).optional(),
    role: z.enum(USER_ROLES).optional(),
    suspensionStatus: z
      .enum(['CURRENTLY_SUSPENDED', 'PREVIOUSLY_SUSPENDED', 'NEVER_SUSPENDED'])
      .optional(),
    fromDate: dateSchema.optional(),
    toDate: dateSchema.optional(),
  })
  .strict()
  .refine(
    ({ fromDate, toDate }) => !fromDate || !toDate || fromDate <= toDate,
    {
      path: ['toDate'],
      message: 'toDate must be on or after fromDate',
    },
  );

const emptyRequestParts = {
  body: z.object({}).strict().optional(),
  params: z.object({}).strict().optional(),
  query: z.object({}).strict().optional(),
};

export const adminUserListRequestSchema = z
  .object({
    ...emptyRequestParts,
    query: listQuerySchema,
  })
  .strict();

export const adminUserIdRequestSchema = z
  .object({
    ...emptyRequestParts,
    params: z.object({ userId: objectIdSchema }).strict(),
  })
  .strict();

export const adminUserSuspensionHistoryRequestSchema = z
  .object({
    ...emptyRequestParts,
    params: z.object({ userId: objectIdSchema }).strict(),
    query: z
      .object({
        page: z.coerce.number().int().min(1).default(1),
        limit: z.coerce.number().int().min(1).max(100).default(20),
      })
      .strict(),
  })
  .strict();

const durationHours = (durationValue: number, durationUnit: string) =>
  durationValue * (durationUnit === 'DAYS' ? 24 : 1);

export const adminUserSuspendRequestSchema = z
  .object({
    body: z
      .object({
        durationValue: z.number().int().min(1),
        durationUnit: z.enum(SUSPENSION_DURATION_UNITS),
        reason: z.preprocess(
          (value: unknown) =>
            typeof value === 'string' && value.trim() === '' ? null : value,
          z.string().trim().max(1000).nullable().optional(),
        ),
      })
      .strict()
      .superRefine((value, context) => {
        const hours = durationHours(value.durationValue, value.durationUnit);
        if (hours < MIN_SUSPENSION_HOURS || hours > MAX_SUSPENSION_HOURS) {
          context.addIssue({
            code: 'custom',
            path: ['durationValue'],
            message: `Suspension duration must be between ${MIN_SUSPENSION_HOURS} hour and ${MAX_SUSPENSION_HOURS / 24} days`,
          });
        }
      }),
    params: z.object({ userId: objectIdSchema }).strict(),
    query: z.object({}).strict().optional(),
  })
  .strict();

export const adminUserReactivateRequestSchema = z
  .object({
    body: z.object({}).strict().optional(),
    params: z.object({ userId: objectIdSchema }).strict(),
    query: z.object({}).strict().optional(),
  })
  .strict();

export type AdminUserListQuery = z.infer<
  typeof adminUserListRequestSchema
>['query'];
export type AdminUserSuspendBody = z.infer<
  typeof adminUserSuspendRequestSchema
>['body'];
