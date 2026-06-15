import { Hono } from 'hono';
import { db } from '@/lib/server/db';
import { component, brand } from '@/lib/server/db/schema';
import { eq } from 'drizzle-orm';
import { fetchComponentsList } from '@/services/components/list';
import { getKeywordsForEntity } from '@/services/keywords/entity-keywords';
import { z } from 'zod';
import { zValidator } from '@hono/zod-validator';

const listQuerySchema = z.object({
  page: z.coerce.number().optional().default(1),
  per_page: z.coerce.number().optional().default(20),
  search: z.string().optional(),
  sort: z.enum(['asc', 'desc']).optional().default('desc'),
});

const app = new Hono();

app.get('/', zValidator('query', listQuerySchema), async (c) => {
  const filters = c.req.valid('query');
  const result = await fetchComponentsList({
    page: filters.page,
    per_page: filters.per_page,
    search: filters.search,
    sort: filters.sort,
  });
  return c.json({ success: true, ...result });
});

app.get('/:slug', async (c) => {
  const slug = c.req.param('slug');

  const [result] = await db
    .select({
      id: component.id,
      title: component.title,
      slug: component.slug,
      brandId: component.brandId,
      brandName: brand.name,
      brandImage: brand.image,
      images: component.images,
      createdAt: component.createdAt,
      updatedAt: component.updatedAt,
    })
    .from(component)
    .leftJoin(brand, eq(component.brandId, brand.id))
    .where(eq(component.slug, slug));

  if (!result) {
    return c.json({ success: false, error: 'Not found' }, 404);
  }

  const keywords = await getKeywordsForEntity('component', result.id);

  return c.json({
    success: true,
    data: {
      id: result.id,
      title: result.title,
      slug: result.slug,
      brandId: result.brandId,
      brand: result.brandId
        ? { id: result.brandId, name: result.brandName ?? '', image: result.brandImage }
        : null,
      images: result.images,
      keywords: keywords.map(k => ({ id: k.id, name: k.value })),
      createdAt: result.createdAt.toISOString(),
      updatedAt: result.updatedAt.toISOString(),
    },
  });
});

export const publicComponents = app;
