import type { Hono } from 'hono';
import { adminMiddleware } from '@/backend/middleware/auth';
import { ApiError } from '@/backend/error';
import { db } from '@/lib/server/db';
import { component } from '@/lib/server/db/schema';
import { eq } from 'drizzle-orm';
import { createComponent } from '@/services/components/create';
import { updateComponent } from '@/services/components/update';
import { deleteComponent } from '@/services/components/delete';
import { fetchComponentsList } from '@/services/components/list';
import { uploadImage } from '@/services/upload/image';
import { getKeywordsForEntity } from '@/services/keywords/entity-keywords';
import { revalidateTag } from 'next/cache';
import { z } from 'zod';

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
const MAX_IMAGES = 10;

const coerceNumberArray = z
  .union([z.coerce.number(), z.array(z.coerce.number())])
  .transform(val => (Array.isArray(val) ? val : [val]));

const createComponentSchema = z.object({
  title: z.string().min(1, 'Title is required').max(255, 'Title is too long'),
  slug: z
    .string()
    .min(1, 'Slug is required')
    .max(255, 'Slug is too long')
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug must be lowercase alphanumeric with hyphens'),
  brandId: z.coerce.number().optional(),
  keywords: coerceNumberArray.default([]),
});

export const adminComponents = {
  register(app: Hono) {
    app.get('/admin/components', adminMiddleware, async c => {
      const page = Number(c.req.query('page')) || 1;
      const perPage = Number(c.req.query('per_page')) || 20;
      const search = c.req.query('search');
      const sort = c.req.query('sort') as 'asc' | 'desc' | undefined;

      try {
        const result = await fetchComponentsList({ page, per_page: perPage, search, sort });

        return c.json({
          success: true,
          ...result,
        });
      } catch {
        throw new ApiError(500, 'Failed to fetch components');
      }
    });

    app.get('/admin/components/:id', adminMiddleware, async c => {
      const id = Number(c.req.param('id'));

      try {
        const [result] = await db
          .select({
            id: component.id,
            title: component.title,
            slug: component.slug,
            brandId: component.brandId,
            images: component.images,
            createdAt: component.createdAt,
            updatedAt: component.updatedAt,
          })
          .from(component)
          .where(eq(component.id, id));

        if (!result) {
          throw new ApiError(404, 'Component not found');
        }

        const keywords = await getKeywordsForEntity('component', id);

        return c.json({
          success: true,
          data: {
            ...result,
            createdAt: result.createdAt.toISOString(),
            updatedAt: result.updatedAt.toISOString(),
            keywords: keywords.map(k => k.id),
          },
        });
      } catch (error) {
        if (error instanceof ApiError) throw error;
        throw new ApiError(500, 'Failed to fetch component');
      }
    });

    app.post('/admin/components', adminMiddleware, async c => {
      const formData = await c.req.formData();

      const parsed = createComponentSchema.safeParse({
        title: formData.get('title'),
        slug: formData.get('slug'),
        brandId: formData.get('brandId'),
        keywords: formData.getAll('keywords'),
      });

      if (!parsed.success) {
        throw new ApiError(400, parsed.error.issues.map((e: { message: string }) => e.message).join(', '));
      }

      const { title, slug, brandId, keywords } = parsed.data;
      const files = formData.getAll('images').filter((f): f is File => f instanceof File);

      if (files.length > MAX_IMAGES) {
        throw new ApiError(400, `Maximum ${MAX_IMAGES} images allowed`);
      }

      for (const file of files) {
        if (file.size > MAX_IMAGE_SIZE) {
          throw new ApiError(400, 'Max file size is 5MB');
        }
        if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
          throw new ApiError(400, 'Only .jpg, .jpeg, .png and .webp formats are supported');
        }
      }

      try {
        const uploadResults = await Promise.all(
          files.map(file => uploadImage(file, `component-${Date.now()}-${file.name}`))
        );
        const imageUrls = uploadResults.map(r => r.url);

        const result = await createComponent({ title, slug, brandId, images: imageUrls, keywords });

        revalidateTag('components', 'max')

        return c.json({
          success: true,
          data: result,
        });
      } catch (error) {
        console.log(error);
        throw new ApiError(500, 'Failed to create component');
      }
    });

    app.put('/admin/components/:id', adminMiddleware, async c => {
      const id = Number(c.req.param('id'));
      const formData = await c.req.formData();

      const parsed = z.object({
        title: z.string().min(1).max(255).optional(),
        slug: z.string().min(1).max(255).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).optional(),
        brandId: z.coerce.number().optional(),
        keywords: coerceNumberArray.optional(),
      }).safeParse({
        title: formData.get('title'),
        slug: formData.get('slug'),
        brandId: formData.get('brandId'),
        keywords: formData.getAll('keywords'),
      });

      if (!parsed.success) {
        throw new ApiError(400, parsed.error.issues.map((e: { message: string }) => e.message).join(', '));
      }

      const { title, slug, brandId, keywords } = parsed.data;

      // Handle image uploads
      const files = formData.getAll('images').filter((f): f is File => f instanceof File);
      for (const file of files) {
        if (file.size > MAX_IMAGE_SIZE) {
          throw new ApiError(400, 'Max file size is 5MB');
        }
        if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
          throw new ApiError(400, 'Only .jpg, .jpeg, .png and .webp formats are supported');
        }
      }

      // Also handle image URLs that might be passed as strings (existing images kept)
      const existingImages = formData.getAll('existingImages').filter((f): f is string => typeof f === 'string');

      try {
        const uploadResults = await Promise.all(
          files.map(file => uploadImage(file, `component-${Date.now()}-${file.name}`))
        );
        const newImageUrls = uploadResults.map(r => r.url);
        const images = existingImages.length > 0 ? [...existingImages, ...newImageUrls] : undefined;

        const result = await updateComponent(id, {
          title,
          slug,
          brandId,
          images,
          keywords,
        });

        revalidateTag('components', 'max')

        return c.json({
          success: true,
          data: result,
        });
      } catch (error) {
        console.log(error);
        throw new ApiError(500, 'Failed to update component');
      }
    });

    app.delete('/admin/components/:id', adminMiddleware, async c => {
      const id = Number(c.req.param('id'));

      try {
        await deleteComponent(id);

        revalidateTag('components', 'max')

        return c.json({
          success: true,
        });
      } catch {
        throw new ApiError(500, 'Failed to delete component');
      }
    });
  },
};
