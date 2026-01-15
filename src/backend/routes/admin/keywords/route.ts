import type { Hono } from 'hono';
import { adminMiddleware } from '@/backend/middleware/auth';
import { ApiError } from '@/backend/error';
import { validate } from '@/backend/schema/validate';
import { createKeywordSchema, updateKeywordSchema } from '@/backend/schema/admin/keyword';
import { fetchKeywordsList } from '@/services/keywords/list';
import { createKeyword } from '@/services/keywords/create';
import { updateKeyword } from '@/services/keywords/update';
import { deleteKeyword } from '@/services/keywords/delete';

export const adminKeywords = {
  register(app: Hono) {
    app.get('/admin/keywords', adminMiddleware, async c => {
      const page = Number(c.req.query('page')) || 1;
      const perPage = Number(c.req.query('per_page')) || 20;
      const search = c.req.query('search');
      const sort = c.req.query('sort') as 'asc' | 'desc' | undefined;

      try {
        const result = await fetchKeywordsList({
          page,
          per_page: perPage,
          search,
          sort,
        });

        return c.json({
          success: true,
          ...result,
        });
      } catch (error) {
        throw new ApiError(500, 'Failed to fetch keywords');
      }
    });

    app.post('/admin/keywords', adminMiddleware, validate('json', createKeywordSchema), async c => {
      const { value } = c.req.valid('json');

      try {
        const result = await createKeyword({ value });

        return c.json({
          success: true,
          data: result,
        });
      } catch (error) {
        throw new ApiError(500, 'Failed to create keyword');
      }
    });

    app.put('/admin/keywords/:id', adminMiddleware, validate('json', updateKeywordSchema), async c => {
      const id = Number(c.req.param('id'));
      const { value } = c.req.valid('json');

      try {
        const result = await updateKeyword(id, { value });

        return c.json({
          success: true,
          data: result,
        });
      } catch (error) {
        throw new ApiError(500, 'Failed to update keyword');
      }
    });

    app.delete('/admin/keywords/:id', adminMiddleware, async c => {
      const id = Number(c.req.param('id'));

      try {
        await deleteKeyword(id);

        return c.json({
          success: true,
        });
      } catch (error) {
        throw new ApiError(500, 'Failed to delete keyword');
      }
    });
  },
};
