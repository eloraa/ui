import { createMiddleware } from 'hono/factory';
import { auth } from '@/lib/server/auth';
import { ApiError } from '@/backend/error';
import type { Session, User } from 'better-auth/types';

export type AuthVariables = {
  user: User;
  session: Session;
};

export const authMiddleware = createMiddleware<{
  Variables: AuthVariables;
}>(async (c, next) => {
  const session = await auth.api.getSession({ headers: c.req.raw.headers });

  if (!session) {
    throw new ApiError(401, 'Unauthorized');
  }

  c.set('user', session.user);
  c.set('session', session.session);

  await next();
});
