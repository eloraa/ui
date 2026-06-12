// source.config.ts
import { defineDocs, defineConfig, frontmatterSchema } from "fumadocs-mdx/config";
import { z } from "zod";
var docs = defineDocs({
  dir: "content/components",
  docs: {
    schema: frontmatterSchema.extend({
      component: z.string(),
      type: z.string(),
      target: z.string(),
      dependencies: z.array(z.string()).optional()
    })
  }
});
var source_config_default = defineConfig();
export {
  source_config_default as default,
  docs
};
