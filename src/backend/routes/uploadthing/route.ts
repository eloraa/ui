import { type FileRouter } from 'uploadthing/server';
import { createRouteHandler } from 'uploadthing/server';
import type { Hono } from 'hono';

const uploadRouter = {} satisfies FileRouter;

export type OurFileRouter = typeof uploadRouter;

const handlers = createRouteHandler({
  router: uploadRouter,
  config: {},
});

export const uploadthing = {
  register(app: Hono) {
    app.all('/uploadthing', c => handlers(c.req.raw));
  },
};
