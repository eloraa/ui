import { zValidator } from '@hono/zod-validator';
import type { ZodType } from 'zod';
import { ApiError } from '@/backend/error';

export const validate = <T extends ZodType>(target: 'json' | 'form' | 'query' | 'param', schema: T) => {
  return zValidator(target, schema, result => {
    if (!result.success) {
      throw new ApiError(400, JSON.stringify(result.error.issues));
    }
  });
};
