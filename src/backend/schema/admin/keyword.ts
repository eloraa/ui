import { z } from 'zod';

export const createKeywordSchema = z.object({
  value: z.string().min(1, 'Keyword is required').max(255, 'Keyword is too long'),
});

export type CreateKeywordInput = z.infer<typeof createKeywordSchema>;

export const updateKeywordSchema = z.object({
  value: z.string().min(1, 'Keyword is required').max(255, 'Keyword is too long'),
});

export type UpdateKeywordInput = z.infer<typeof updateKeywordSchema>;
