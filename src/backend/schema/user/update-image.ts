import { z } from 'zod';

const MAX_FILE_SIZE = 1024 * 1024; // 1MB
const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

export const updateImageSchema = z.object({
  image: z
    .instanceof(File)
    .refine(file => file.size <= MAX_FILE_SIZE, 'Max file size is 1MB')
    .refine(
      file => ACCEPTED_IMAGE_TYPES.includes(file.type),
      'Only .jpg, .jpeg, .png and .webp formats are supported'
    ),
});

export type UpdateImageInput = z.infer<typeof updateImageSchema>;
