// @ts-nocheck
import * as __fd_glob_4 from "../content/components/text-shimmer-animation-on-hover.mdx?collection=docs"
import * as __fd_glob_3 from "../content/components/sora-theme-picker.mdx?collection=docs"
import * as __fd_glob_2 from "../content/components/family-signin-drawer.mdx?collection=docs"
import * as __fd_glob_1 from "../content/components/dropbox-upload.mdx?collection=docs"
import * as __fd_glob_0 from "../content/components/cards-shader-effect.mdx?collection=docs"
import { server } from 'fumadocs-mdx/runtime/server';
import type * as Config from '../source.config';

const create = server<typeof Config, import("fumadocs-mdx/runtime/types").InternalTypeConfig & {
  DocData: {
  }
}>({"doc":{"passthroughs":["extractedReferences"]}});

export const docs = await create.docs("docs", "content/components", {}, {"cards-shader-effect.mdx": __fd_glob_0, "dropbox-upload.mdx": __fd_glob_1, "family-signin-drawer.mdx": __fd_glob_2, "sora-theme-picker.mdx": __fd_glob_3, "text-shimmer-animation-on-hover.mdx": __fd_glob_4, });