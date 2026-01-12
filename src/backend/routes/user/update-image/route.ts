import type { Hono } from 'hono';
import { authMiddleware } from '@/backend/middleware/auth';
import { validate } from '@/backend/schema/validate';
import { updateImageSchema } from '@/backend/schema/user/update-image';
import { ApiError } from '@/backend/error';
import { processAndUploadUserImage } from '@/services/user/update-image';

export const updateUserImage = {
  register(app: Hono) {
    app.put('/user/update-image', authMiddleware, validate('form', updateImageSchema), async c => {
      const user = c.get('user');
      const { image } = c.req.valid('form');

      try {
        const uploadResult = await processAndUploadUserImage(
          image,
          user.id,
          c.req.raw.headers
        );

        return c.json({
          success: true,
          data: {
            url: uploadResult.url,
            key: uploadResult.key,
          },
        });
      } catch (error) {
        if (error instanceof Error) {
          if (error.message === 'Invalid image file') {
            throw new ApiError(400, error.message);
          }
          if (error.message === 'Failed to upload image') {
            throw new ApiError(500, error.message);
          }
        }
        throw error;
      }
    });
  },
};
