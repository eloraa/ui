import { cacheTag } from 'next/cache';
import { db } from '@/lib/server/db';
import { component, brand } from '@/lib/server/db/schema';
import { asc, desc, eq, sql, ilike } from 'drizzle-orm';
import type { ComponentListResult } from './types';

export type { ComponentListResult };

interface ComponentListFilters {
  page?: number;
  per_page?: number;
  search?: string;
  sort?: 'asc' | 'desc';
}

export async function fetchComponentsList(filters: ComponentListFilters = {}): Promise<ComponentListResult> {
  'use cache'
  cacheTag('components')
  const page = filters.page || 1;
  const perPage = filters.per_page || 20;
  const offset = (page - 1) * perPage;
  const sortOrder = filters.sort === 'desc' ? desc : asc;

  const conditions = filters.search
    ? ilike(component.title, `%${filters.search}%`)
    : undefined;

  const [countResult] = await db
    .select({ count: sql<number>`count(*)` })
    .from(component)
    .where(conditions);

  const total = Number(countResult.count);
  const lastPage = Math.ceil(total / perPage);

  const results = await db
    .select({
      id: component.id,
      title: component.title,
      slug: component.slug,
      brandId: component.brandId,
      brandName: brand.name,
      brandImage: brand.image,
      brandIdJoin: brand.id,
      images: component.images,
      createdAt: component.createdAt,
      updatedAt: component.updatedAt,
    })
    .from(component)
    .leftJoin(brand, eq(component.brandId, brand.id))
    .where(conditions)
    .orderBy(sortOrder(component.createdAt))
    .limit(perPage)
    .offset(offset);

  return {
    data: results.map(r => ({
      id: r.id,
      title: r.title,
      slug: r.slug,
      brandId: r.brandId,
      brand: r.brandId && r.brandIdJoin
        ? { id: r.brandIdJoin, name: r.brandName ?? '', image: r.brandImage }
        : null,
      images: r.images,
      createdAt: r.createdAt.toISOString(),
      updatedAt: r.updatedAt.toISOString(),
    })),
    meta: {
      current_page: page,
      per_page: perPage,
      total,
      last_page: lastPage,
    },
  };
}
