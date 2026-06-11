import type { Hono } from 'hono';
import { adminMiddleware } from '@/backend/middleware/auth';
import { ApiError } from '@/backend/error';
import { validate } from '@/backend/schema/validate';
import { createBrandSchema } from '@/backend/schema/admin/brand';
import { createBrand } from '@/services/brands/create';
import { fetchBrandsList } from '@/services/brands/list';
import { updateBrand } from '@/services/brands/update';
import { deleteBrand } from '@/services/brands/delete';
import { db } from '@/lib/server/db';
import { brand } from '@/lib/server/db/schema';
import { eq } from 'drizzle-orm';
import { z } from 'zod';
import { getKeywordsForEntity } from '@/services/keywords/entity-keywords';

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

const coerceNumberArray = z
  .union([z.coerce.number(), z.array(z.coerce.number())])
  .transform(val => (Array.isArray(val) ? val : [val]));

const updateBrandFormSchema = z.object({
  name: z.string().min(1).max(255).optional(),
  website: z.string().optional(),
  image: z
    .instanceof(File)
    .refine(file => file.size <= MAX_IMAGE_SIZE, 'Max file size is 5MB')
    .refine(file => ACCEPTED_IMAGE_TYPES.includes(file.type), 'Only .jpg, .jpeg, .png and .webp formats are supported')
    .optional(),
  category: coerceNumberArray.optional(),
  keywords: coerceNumberArray.optional(),
});

export const adminBrands = {
  register(app: Hono) {
    app.get('/admin/brands', adminMiddleware, async c => {
      const page = Number(c.req.query('page')) || 1;
      const perPage = Number(c.req.query('per_page')) || 20;
      const search = c.req.query('search');
      const sort = c.req.query('sort') as 'asc' | 'desc' | undefined;

      try {
        const result = await fetchBrandsList({ page, per_page: perPage, search, sort });

        return c.json({
          success: true,
          ...result,
        });
      } catch {
        throw new ApiError(500, 'Failed to fetch brands');
      }
    });

    app.get('/admin/brands/:id', adminMiddleware, async c => {
      const id = Number(c.req.param('id'));

      try {
        const [result] = await db
          .select({
            id: brand.id,
            name: brand.name,
            website: brand.website,
            image: brand.image,
            category: brand.category,
          })
          .from(brand)
          .where(eq(brand.id, id));

        if (!result) {
          throw new ApiError(404, 'Brand not found');
        }

        const keywords = await getKeywordsForEntity('brand', id);

        return c.json({
          success: true,
          data: {
            ...result,
            keywords: keywords.map(k => k.id),
          },
        });
      } catch (error) {
        if (error instanceof ApiError) throw error;
        throw new ApiError(500, 'Failed to fetch brand');
      }
    });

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

    app.put('/admin/brands/:id', adminMiddleware, validate('form', updateBrandFormSchema), async c => {
      const id = Number(c.req.param('id'));
      const { name, website, image, category, keywords } = c.req.valid('form');

      try {
        const result = await updateBrand(id, { name, website, image, category, keywords });

        return c.json({
          success: true,
          data: result,
        });
      } catch {
        throw new ApiError(500, 'Failed to update brand');
      }
    });

    app.delete('/admin/brands/:id', adminMiddleware, async c => {
      const id = Number(c.req.param('id'));

      try {
        await deleteBrand(id);

        return c.json({
          success: true,
        });
      } catch {
        throw new ApiError(500, 'Failed to delete brand');
      }
    });
  },
};
