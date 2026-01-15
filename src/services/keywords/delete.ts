import { db } from '@/lib/server/db';
import { keyword } from '@/lib/server/db/schema';
import { eq } from 'drizzle-orm';

export async function deleteKeyword(id: number): Promise<void> {
  await db.delete(keyword).where(eq(keyword.id, id));
}
