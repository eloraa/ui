import { pgTable, text, integer, bigint, index, uniqueIndex } from 'drizzle-orm/pg-core';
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

export const brand = pgTable(
  'brand',
  {
    id: bigint('id', { mode: 'number' }).generatedAlwaysAsIdentity().primaryKey(),
    name: text('name').notNull(),
    website: text('website'),
    image: text('image'),
    category: integer('category').array().notNull(),
    keywords: integer('keywords').array().notNull(),
  },
  table => [
    index('brand_category_gin_idx').using('gin', table.category),
    index('brand_keywords_gin_idx').using('gin', table.keywords),
  ]
);

export const schema = {
  user,
  session,
  account,
  verification,
  twoFactor,
  passkey,
  keyword,
  brand,
  userRelations,
  sessionRelations,
  accountRelations,
  twoFactorRelations,
  passkeyRelations,
};

export { user, session, account, verification, twoFactor, passkey, userRelations, sessionRelations, accountRelations, twoFactorRelations, passkeyRelations };
