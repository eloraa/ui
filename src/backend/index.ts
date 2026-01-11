import { Hono } from 'hono';
import { HTTPException } from 'hono/http-exception';
import { HTTP_STATUS } from '@/constant/http-status';
import { METADATA } from '@/constant/metadata';
import { uploadthing } from './routes/uploadthing/route';
import { v1 } from './v1';

export const base = new Hono().basePath('/api');

base.onError((err, c) => {
  if (err instanceof HTTPException) {
    return err.getResponse();
  }

  console.error(err);
  return c.json(
    {
      code: HTTP_STATUS.INTERNAL_SERVER_ERROR,
      message: 'Internal server error',
      v: METADATA.version,
    },
    HTTP_STATUS.INTERNAL_SERVER_ERROR
  );
});

base.notFound(c => {
  return c.json(
    {
      code: HTTP_STATUS.NOT_FOUND,
      message: 'Not found',
      v: METADATA.version,
    },
    HTTP_STATUS.NOT_FOUND
  );
});

uploadthing.register(base);

base.route('/v1', v1);
