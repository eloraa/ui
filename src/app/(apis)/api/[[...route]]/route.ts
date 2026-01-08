import { HTTP_STATUS } from '@/constant/http-status';
import { METADATA } from '@/constant/metadata';
import { Hono } from 'hono';
import { handle } from 'hono/vercel';

const app = new Hono().basePath('/api');

app.notFound(c => {
  return c.json({
    code: HTTP_STATUS.NOT_FOUND,
    message: 'Not found',
    v: METADATA.version,
  });
});

export const GET = handle(app);
export const POST = handle(app);
