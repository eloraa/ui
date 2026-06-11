import { z } from 'zod';

const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5MB
const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

const coerceNumberArray = z
  .union([z.coerce.number(), z.array(z.coerce.number())])
  .transform(val => (Array.isArray(val) ? val : [val]));

export const createBrandSchema = z.object({
  name: z.string().min(1, 'Brand name is required').max(255, 'Brand name is too long'),
  website: z.url('Invalid website URL').optional().or(z.literal('')),
  image: z
    .instanceof(File)
    .refine(file => file.size <= MAX_IMAGE_SIZE, 'Max file size is 5MB')
    .refine(file => ACCEPTED_IMAGE_TYPES.includes(file.type), 'Only .jpg, .jpeg, .png and .webp formats are supported'),
  category: coerceNumberArray.pipe(z.array(z.number()).min(1, 'At least one category is required')),
  keywords: coerceNumberArray.pipe(z.array(z.number())).default([]),
});

export type CreateBrandInput = z.infer<typeof createBrandSchema>;
