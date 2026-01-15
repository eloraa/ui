import { db } from '@/lib/server/db';
import { keyword } from '@/lib/server/db/schema';
import { eq } from 'drizzle-orm';
import type { UpdateKeywordPayload, Keyword } from './types';

export type { UpdateKeywordPayload };

export async function updateKeyword(id: number, payload: UpdateKeywordPayload): Promise<Keyword> {
  const [result] = await db
    .update(keyword)
    .set({ value: payload.value })
    .where(eq(keyword.id, id))
    .returning({ id: keyword.id, value: keyword.value });

  return result;
}
