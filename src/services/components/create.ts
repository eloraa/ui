import { db } from '@/lib/server/db';
import { component } from '@/lib/server/db/schema';
import { setKeywordsForEntity } from '@/services/keywords/entity-keywords';
import type { Component, CreateComponentPayload } from './types';

export type { Component, CreateComponentPayload };

export async function createComponent(payload: CreateComponentPayload): Promise<Component> {
  const [result] = await db
    .insert(component)
    .values({
      title: payload.title,
      slug: payload.slug,
      brandId: payload.brandId || null,
      images: payload.images ?? [],
    })
    .returning({
      id: component.id,
      title: component.title,
      slug: component.slug,
      brandId: component.brandId,
      images: component.images,
      createdAt: component.createdAt,
      updatedAt: component.updatedAt,
    });

  if (payload.keywords && payload.keywords.length > 0) {
    await setKeywordsForEntity('component', result.id, payload.keywords);
  }

  return {
    ...result,
    brand: null,
    createdAt: result.createdAt.toISOString(),
    updatedAt: result.updatedAt.toISOString(),
  };
}
