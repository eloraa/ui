import { pgTable, pgEnum, text, integer, bigint, timestamp, index, uniqueIndex } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';
import { account, accountRelations, passkey, passkeyRelations, session, sessionRelations, twoFactor, twoFactorRelations, user, userRelations, verification } from './auth-schema';

export const keyword = pgTable(
  'keyword',
  {
    id: integer('id').generatedAlwaysAsIdentity().primaryKey(),
    value: text('value').notNull().unique(),
  },
  table => [
    uniqueIndex('keyword_value_idx').on(table.value),
    index('keyword_value_trgm_idx').using('gin', table.value.op('gin_trgm_ops')),
  ]
);

export const entityTypeEnum = pgEnum('entity_type', ['brand', 'component']);

export const entityKeyword = pgTable(
  'entity_keyword',
  {
    id: bigint('id', { mode: 'number' }).generatedAlwaysAsIdentity().primaryKey(),
    entityType: entityTypeEnum('entity_type').notNull(),
    entityId: bigint('entity_id', { mode: 'number' }).notNull(),
    keywordId: integer('keyword_id')
      .notNull()
      .references(() => keyword.id, { onDelete: 'cascade' }),
  },
  table => [
    index('entity_keyword_entity_idx').on(table.entityType, table.entityId),
    index('entity_keyword_keyword_idx').on(table.keywordId, table.entityType),
    uniqueIndex('entity_keyword_unique_idx').on(table.entityType, table.entityId, table.keywordId),
  ]
);

export const keywordRelations = relations(keyword, ({ many }) => ({
  entityKeywords: many(entityKeyword),
}));

export const entityKeywordRelations = relations(entityKeyword, ({ one }) => ({
  keyword: one(keyword, {
    fields: [entityKeyword.keywordId],
    references: [keyword.id],
  }),
}));

export const brand = pgTable(
  'brand',
  {
    id: bigint('id', { mode: 'number' }).generatedAlwaysAsIdentity().primaryKey(),
    name: text('name').notNull(),
    website: text('website'),
    image: text('image'),
    category: integer('category').array().notNull(),
  },
  table => [
    index('brand_category_gin_idx').using('gin', table.category),
  ]
);

export const component = pgTable(
  'component',
  {
    id: bigint('id', { mode: 'number' }).generatedAlwaysAsIdentity().primaryKey(),
    title: text('title').notNull(),
    slug: text('slug').notNull().unique(),
    brandId: bigint('brand_id', { mode: 'number' }).references(() => brand.id, { onDelete: 'set null' }),
    images: text('images').array().notNull().default([]),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  table => [
    uniqueIndex('component_slug_idx').on(table.slug),
    index('component_brand_idx').on(table.brandId),
  ]
);

export const componentRelations = relations(component, ({ one, many }) => ({
  brand: one(brand, {
    fields: [component.brandId],
    references: [brand.id],
  }),
  entityKeywords: many(entityKeyword),
}));

export const brandRelations = relations(brand, ({ many }) => ({
  components: many(component),
  entityKeywords: many(entityKeyword),
}));

export const schema = {
  user,
  session,
  account,
  verification,
  twoFactor,
  passkey,
  keyword,
  entityKeyword,
  brand,
  component,
  userRelations,
  sessionRelations,
  accountRelations,
  twoFactorRelations,
  passkeyRelations,
  keywordRelations,
  entityKeywordRelations,
  componentRelations,
  brandRelations,
};

export { user, session, account, verification, twoFactor, passkey, userRelations, sessionRelations, accountRelations, twoFactorRelations, passkeyRelations };
