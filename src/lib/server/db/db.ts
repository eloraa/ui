import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';
import { drizzle as drizzleInteractive } from 'drizzle-orm/node-postgres';

const sql = neon(process.env.DATABASE_URL!);
export const db = drizzle({ client: sql });

export const dbInteractive = drizzleInteractive(process.env.DATABASE_URL!);
