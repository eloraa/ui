import { db } from '@/lib/server/db';
import { component } from '@/lib/server/db/schema';
import { eq } from 'drizzle-orm';
import { setKeywordsForEntity } from '@/services/keywords/entity-keywords';
import type { Component } from './types';

export type { Component };

interface UpdateComponentPayload {
  title?: string;
  slug?: string;
  brandId?: number | null;
  images?: string[];
  keywords?: number[];
}

export async function updateComponent(id: number, payload: UpdateComponentPayload): Promise<Component> {
  const updateData: Record<string, unknown> = {};

  if (payload.title !== undefined) updateData.title = payload.title;
  if (payload.slug !== undefined) updateData.slug = payload.slug;
  if (payload.brandId !== undefined) updateData.brandId = payload.brandId;
  if (payload.images !== undefined) updateData.images = payload.images;

  const [result] = await db
    .update(component)
    .set(updateData)
    .where(eq(component.id, id))
    .returning({
      id: component.id,
      title: component.title,
      slug: component.slug,
      brandId: component.brandId,
      images: component.images,
      createdAt: component.createdAt,
      updatedAt: component.updatedAt,
    });

  if (payload.keywords !== undefined) {
    await setKeywordsForEntity('component', id, payload.keywords);
  }

  return {
    ...result,
    brand: null,
    createdAt: result.createdAt.toISOString(),
    updatedAt: result.updatedAt.toISOString(),
  };
}
