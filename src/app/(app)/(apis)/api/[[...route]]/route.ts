import { base } from '@/backend';
import { handle } from 'hono/vercel';

export const GET = handle(base);
export const POST = handle(base);
export const PUT = handle(base);
export const DELETE = handle(base);
export const PATCH = handle(base);
