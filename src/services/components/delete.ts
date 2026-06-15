import { db } from '@/lib/server/db';
import { component } from '@/lib/server/db/schema';
import { removeAllKeywordsForEntity } from '@/services/keywords/entity-keywords';
import { eq } from 'drizzle-orm';

export async function deleteComponent(id: number): Promise<void> {
  await removeAllKeywordsForEntity('component', id);
  await db.delete(component).where(eq(component.id, id));
}
