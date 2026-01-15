import { db } from '@/lib/server/db';
import { keyword } from '@/lib/server/db/schema';
import type { CreateKeywordPayload, Keyword } from './types';

export type { CreateKeywordPayload };

export async function createKeyword(payload: CreateKeywordPayload): Promise<Keyword> {
  const [result] = await db
    .insert(keyword)
    .values({ value: payload.value })
    .returning({ id: keyword.id, value: keyword.value });

  return result;
}
