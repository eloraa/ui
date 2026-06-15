import { Hono } from 'hono';
import { db } from '@/lib/server/db';
import { userLibrary, component, brand } from '@/lib/server/db/schema';
import { eq, and, desc, count } from 'drizzle-orm';
import { authMiddleware } from '@/backend/middleware/auth';
import { z } from 'zod';
import { zValidator } from '@hono/zod-validator';
import { ApiError } from '@/backend/error';

const app = new Hono();

app.get('/components', authMiddleware, zValidator('query', z.object({
  page: z.coerce.number().optional().default(1),
  per_page: z.coerce.number().optional().default(20),
})), async (c) => {
  const user = c.get('user');
  const { page, per_page } = c.req.valid('query');

  const offset = (page - 1) * per_page;

  const [totalResult] = await db
    .select({ total: count() })
    .from(userLibrary)
    .where(eq(userLibrary.userId, user.id));

  const total = totalResult?.total ?? 0;

  const rows = await db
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
      savedAt: userLibrary.createdAt,
    })
    .from(userLibrary)
    .innerJoin(component, eq(userLibrary.componentId, component.id))
    .leftJoin(brand, eq(component.brandId, brand.id))
    .where(eq(userLibrary.userId, user.id))
    .orderBy(desc(userLibrary.createdAt))
    .limit(per_page)
    .offset(offset);

  return c.json({
    success: true,
    data: rows.map(r => ({
      id: r.id,
      title: r.title,
      slug: r.slug,
      brandId: r.brandId,
      brand: r.brandId
        ? { id: r.brandId, name: r.brandName ?? '', image: r.brandImage }
        : null,
      images: r.images,
      createdAt: r.createdAt.toISOString(),
      updatedAt: r.updatedAt.toISOString(),
      savedAt: r.savedAt.toISOString(),
    })),
    meta: {
      current_page: page,
      per_page,
      total,
      last_page: Math.ceil(total / per_page),
    },
  });
});

app.get('/components/:slug/check', authMiddleware, async (c) => {
  const user = c.get('user');
  const slug = c.req.param('slug');

  const [comp] = await db
    .select({ id: component.id })
    .from(component)
    .where(eq(component.slug, slug))
    .limit(1);

  if (!comp) {
    throw new ApiError(404, 'Component not found');
  }

  const [saved] = await db
    .select({ id: userLibrary.id })
    .from(userLibrary)
    .where(and(
      eq(userLibrary.userId, user.id),
      eq(userLibrary.componentId, comp.id),
    ))
    .limit(1);

  return c.json({ success: true, data: { saved: !!saved } });
});

app.post('/components/:slug', authMiddleware, async (c) => {
  const user = c.get('user');
  const slug = c.req.param('slug');

  const [comp] = await db
    .select({ id: component.id })
    .from(component)
    .where(eq(component.slug, slug))
    .limit(1);

  if (!comp) {
    throw new ApiError(404, 'Component not found');
  }

  const [existing] = await db
    .select({ id: userLibrary.id })
    .from(userLibrary)
    .where(and(
      eq(userLibrary.userId, user.id),
      eq(userLibrary.componentId, comp.id),
    ))
    .limit(1);

  if (!existing) {
    await db.insert(userLibrary).values({
      userId: user.id,
      componentId: comp.id,
    });
  }

  return c.json({ success: true, data: { saved: true } });
});

app.delete('/components/:slug', authMiddleware, async (c) => {
  const user = c.get('user');
  const slug = c.req.param('slug');

  const [comp] = await db
    .select({ id: component.id })
    .from(component)
    .where(eq(component.slug, slug))
    .limit(1);

  if (!comp) {
    throw new ApiError(404, 'Component not found');
  }

  await db
    .delete(userLibrary)
    .where(and(
      eq(userLibrary.userId, user.id),
      eq(userLibrary.componentId, comp.id),
    ));

  return c.json({ success: true, data: { saved: false } });
});

export const libraryRoutes = app;
