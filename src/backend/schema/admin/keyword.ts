import { z } from 'zod';

export const createKeywordSchema = z.object({
  value: z.string().min(1, 'Keyword is required').max(255, 'Keyword is too long'),
});

export type CreateKeywordInput = z.infer<typeof createKeywordSchema>;

export const updateKeywordSchema = z.object({
  value: z.string().min(1, 'Keyword is required').max(255, 'Keyword is too long'),
});

export type UpdateKeywordInput = z.infer<typeof updateKeywordSchema>;

const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5MB
const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

export const uploadImageSchema = z.object({
  image: z
    .instanceof(File)
    .refine(file => file.size <= MAX_IMAGE_SIZE, 'Max file size is 5MB')
    .refine(file => ACCEPTED_IMAGE_TYPES.includes(file.type), 'Only .jpg, .jpeg, .png and .webp formats are supported'),
});

export type UploadImageInput = z.infer<typeof uploadImageSchema>;
