import { defineDocs, defineConfig, frontmatterSchema } from 'fumadocs-mdx/config';
import { z } from 'zod';

export const docs = defineDocs({
  dir: 'content/components',
  docs: {
    schema: frontmatterSchema.extend({
      component: z.string(),
      type: z.string(),
      target: z.string(),
      dependencies: z.array(z.string()).optional(),
    }),
  },
});

export default defineConfig();
