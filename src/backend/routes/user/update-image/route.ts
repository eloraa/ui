import type { Hono } from 'hono';
import { UTApi, UTFile } from 'uploadthing/server';
import sharp from 'sharp';
import { authMiddleware } from '@/backend/middleware/auth';
import { validate } from '@/backend/schema/validate';
import { updateImageSchema } from '@/backend/schema/user/update-image';
import { ApiError } from '@/backend/error';
import { auth } from '@/lib/server/auth';

const utapi = new UTApi();

export const updateUserImage = {
  register(app: Hono) {
    app.put('/user/update-image', authMiddleware, validate('form', updateImageSchema), async c => {
      const user = c.get('user');
      const { image } = c.req.valid('form');

      const arrayBuffer = await image.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);

      if (buffer.length === 0) {
        throw new ApiError(400, 'Invalid image file');
      }

      const resizedBuffer = await sharp(buffer)
        .resize(110, 110, {
          fit: 'cover',
          position: 'center',
        })
        .webp({ quality: 80 })
        .toBuffer();

      const uint8Array = new Uint8Array(resizedBuffer);
      const blob = new Blob([uint8Array], { type: 'image/webp' });
      const resizedFile = new UTFile([blob], `${user.id}.webp`);

      const uploadResult = await utapi.uploadFiles(resizedFile);

      if (uploadResult.error) {
        throw new ApiError(500, 'Failed to upload image');
      }

      await auth.api.updateUser({
        headers: c.req.raw.headers,
        body: {
          image: uploadResult.data.ufsUrl,
        },
      });

      return c.json({
        success: true,
        data: {
          url: uploadResult.data.ufsUrl,
          key: uploadResult.data.key,
        },
      });
    });
  },
};
