import { db } from '@/lib/server/db';
import { brand } from '@/lib/server/db/schema';
import { removeAllKeywordsForEntity } from '@/services/keywords/entity-keywords';
import { eq } from 'drizzle-orm';

export async function deleteBrand(id: number): Promise<void> {
  await removeAllKeywordsForEntity('brand', id);
  await db.delete(brand).where(eq(brand.id, id));
}
