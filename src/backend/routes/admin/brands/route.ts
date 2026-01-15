import type { Hono } from 'hono';
import { adminMiddleware } from '@/backend/middleware/auth';
import { ApiError } from '@/backend/error';
import { validate } from '@/backend/schema/validate';
import { createBrandSchema } from '@/backend/schema/admin/brand';
import { createBrand } from '@/services/brands/create';

export const adminBrands = {
  register(app: Hono) {
    app.post('/admin/brands', adminMiddleware, validate('form', createBrandSchema), async c => {
      const { name, website, image, category, keywords } = c.req.valid('form');

      try {
        const result = await createBrand({
          name,
          website,
          image,
          category,
          keywords,
        });

        return c.json({
          success: true,
          data: result,
        });
      } catch (error) {
        console.error('Failed to create brand:', error);
        throw new ApiError(500, 'Failed to create brand');
      }
    });
  },
};
