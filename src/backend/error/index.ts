import { HTTPException } from 'hono/http-exception';
import { METADATA } from '@/constant/metadata';
import { ContentfulStatusCode } from 'hono/utils/http-status';

export class ApiError extends HTTPException {
  constructor(status: ContentfulStatusCode, message: string) {
    super(status, {
      message,
      res: new Response(
        JSON.stringify({
          code: status,
          message,
          v: METADATA.version,
        }),
        {
          status,
          headers: { 'Content-Type': 'application/json' },
        }
      ),
    });
  }
}
