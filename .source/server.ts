// @ts-nocheck
import * as __fd_glob_1 from "../content/components/sora-theme-picker.mdx?collection=docs"
import * as __fd_glob_0 from "../content/components/family-signin-drawer.mdx?collection=docs"
import { server } from 'fumadocs-mdx/runtime/server';
import type * as Config from '../source.config';

const create = server<typeof Config, import("fumadocs-mdx/runtime/types").InternalTypeConfig & {
  DocData: {
  }
}>({"doc":{"passthroughs":["extractedReferences"]}});

export const docs = await create.docs("docs", "content/components", {}, {"family-signin-drawer.mdx": __fd_glob_0, "sora-theme-picker.mdx": __fd_glob_1, });