import { z } from 'zod';

const objectIdSchema = z.string().regex(/^[a-f\d]{24}$/i, 'Invalid ID');

export const documentIdRequestSchema = z
  .object({
    body: z.object({}).strict().optional(),
    params: z.object({ id: objectIdSchema }).strict(),
    query: z.object({}).strict().optional(),
  })
  .strict();

export const documentReviewRequestSchema = z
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
