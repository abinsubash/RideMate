import { z } from 'zod';

const profileImageStorageKeySchema = z
  .string()
  .regex(
    /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\.(jpg|png)$/i,
    'Invalid profile image key',
  );

export const profileImageKeyRequestSchema = z
  .object({
    body: z.unknown().optional(),
    params: z.object({ key: profileImageStorageKeySchema }),
    query: z.unknown().optional(),
  })
  .strict();
