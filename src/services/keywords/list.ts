import { db } from '@/lib/server/db';
import { keyword } from '@/lib/server/db/schema';
import { asc, desc, sql, ilike } from 'drizzle-orm';
import type { KeywordListFilters, KeywordListResult } from './types';

export type { KeywordListFilters, KeywordListResult };

export async function fetchKeywordsList(filters: KeywordListFilters = {}): Promise<KeywordListResult> {
  const page = filters.page || 1;
  const perPage = filters.per_page || 20;
  const offset = (page - 1) * perPage;
  const sortOrder = filters.sort === 'desc' ? desc : asc;

  // Build query conditions
  const conditions = filters.search
    ? ilike(keyword.value, `%${filters.search}%`)
    : undefined;

  // Get total count
  const [countResult] = await db
    .select({ count: sql<number>`count(*)` })
    .from(keyword)
    .where(conditions);

  const total = Number(countResult.count);
  const lastPage = Math.ceil(total / perPage);

  // Get paginated results
  const results = await db
    .select({
      id: keyword.id,
      value: keyword.value,
    })
    .from(keyword)
    .where(conditions)
    .orderBy(sortOrder(keyword.value))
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
