import { Hono } from 'hono';
import { adminKeywords } from './routes/admin/keywords/route';

export const admin = new Hono();

adminKeywords.register(admin);
