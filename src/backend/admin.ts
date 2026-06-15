import { Hono } from 'hono';
import { adminKeywords } from './routes/admin/keywords/route';
import { adminBrands } from './routes/admin/brands/route';
import { adminComponents } from './routes/admin/components/route';

export const admin = new Hono();

adminKeywords.register(admin);
adminBrands.register(admin);
adminComponents.register(admin);
