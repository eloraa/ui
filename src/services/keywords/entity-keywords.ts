import { db, dbInteractive } from '@/lib/server/db';
import { entityKeyword, keyword } from '@/lib/server/db/schema';
import { eq, and, inArray } from 'drizzle-orm';

export type EntityType = 'brand' | 'component';

/**
 * Get all keywords for an entity
 */
export async function getKeywordsForEntity(entityType: EntityType, entityId: number) {
  const results = await db
    .select({
      id: keyword.id,
      value: keyword.value,
    })
    .from(entityKeyword)
    .innerJoin(keyword, eq(entityKeyword.keywordId, keyword.id))
    .where(and(eq(entityKeyword.entityType, entityType), eq(entityKeyword.entityId, entityId)));

  return results;
}

/**
 * Set keywords for an entity (replaces existing)
 */
export async function setKeywordsForEntity(entityType: EntityType, entityId: number, keywordIds: number[]) {
  await dbInteractive.transaction(async tx => {
    // Remove existing keywords
    await tx
      .delete(entityKeyword)
      .where(and(eq(entityKeyword.entityType, entityType), eq(entityKeyword.entityId, entityId)));

    // Add new keywords
    if (keywordIds.length > 0) {
      await tx.insert(entityKeyword).values(
        keywordIds.map(keywordId => ({
          entityType,
          entityId,
          keywordId,
        }))
      );
    }
  });
}

/**
 * Add keywords to an entity (keeps existing)
 */
export async function addKeywordsToEntity(entityType: EntityType, entityId: number, keywordIds: number[]) {
  if (keywordIds.length === 0) return;

  await db
    .insert(entityKeyword)
    .values(
      keywordIds.map(keywordId => ({
        entityType,
        entityId,
        keywordId,
      }))
    )
    .onConflictDoNothing();
}

/**
 * Remove keywords from an entity
 */
export async function removeKeywordsFromEntity(entityType: EntityType, entityId: number, keywordIds: number[]) {
  if (keywordIds.length === 0) return;

  await db
    .delete(entityKeyword)
    .where(
      and(
        eq(entityKeyword.entityType, entityType),
        eq(entityKeyword.entityId, entityId),
        inArray(entityKeyword.keywordId, keywordIds)
      )
    );
}

/**
 * Remove all keywords for an entity (cleanup on entity delete)
 */
export async function removeAllKeywordsForEntity(entityType: EntityType, entityId: number) {
  await db
    .delete(entityKeyword)
    .where(and(eq(entityKeyword.entityType, entityType), eq(entityKeyword.entityId, entityId)));
}

/**
 * Get all entity IDs that have a specific keyword
 */
export async function getEntitiesWithKeyword(entityType: EntityType, keywordId: number) {
  const results = await db
    .select({ entityId: entityKeyword.entityId })
    .from(entityKeyword)
    .where(and(eq(entityKeyword.entityType, entityType), eq(entityKeyword.keywordId, keywordId)));

  return results.map(r => r.entityId);
}

/**
 * Get all entity IDs that have any of the specified keywords
 */
export async function getEntitiesWithKeywords(entityType: EntityType, keywordIds: number[]) {
  if (keywordIds.length === 0) return [];

  const results = await db
    .selectDistinct({ entityId: entityKeyword.entityId })
    .from(entityKeyword)
    .where(and(eq(entityKeyword.entityType, entityType), inArray(entityKeyword.keywordId, keywordIds)));

  return results.map(r => r.entityId);
}
