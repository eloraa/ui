import { db } from '@/lib/server/db';
import { brand } from '@/lib/server/db/schema';
import { asc, desc, sql, ilike } from 'drizzle-orm';
import type { Brand } from './types';

export type { Brand };

interface BrandListFilters {
  page?: number;
  per_page?: number;
  search?: string;
  sort?: 'asc' | 'desc';
}

interface BrandListResult {
  data: Brand[];
  meta: {
    current_page: number;
    per_page: number;
    total: number;
    last_page: number;
  };
}

export async function fetchBrandsList(filters: BrandListFilters = {}): Promise<BrandListResult> {
  const page = filters.page || 1;
  const perPage = filters.per_page || 20;
  const offset = (page - 1) * perPage;
  const sortOrder = filters.sort === 'desc' ? desc : asc;

  const conditions = filters.search
    ? ilike(brand.name, `%${filters.search}%`)
    : undefined;

  const [countResult] = await db
    .select({ count: sql<number>`count(*)` })
    .from(brand)
    .where(conditions);

  const total = Number(countResult.count);
  const lastPage = Math.ceil(total / perPage);

  const results = await db
    .select({
      id: brand.id,
      name: brand.name,
      website: brand.website,
      image: brand.image,
      category: brand.category,
    })
    .from(brand)
    .where(conditions)
    .orderBy(sortOrder(brand.name))
    .limit(perPage)
    .offset(offset);

  return {
    data: results,
    meta: {
      current_page: page,
      per_page: perPage,
      total,
      last_page: lastPage,
    },
  };
}
