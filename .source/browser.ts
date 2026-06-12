// @ts-nocheck
import { browser } from 'fumadocs-mdx/runtime/browser';
import type * as Config from '../source.config';

const create = browser<typeof Config, import("fumadocs-mdx/runtime/types").InternalTypeConfig & {
  DocData: {
  }
}>();
const browserCollections = {
  docs: create.doc("docs", {"family-signin-drawer.mdx": () => import("../content/components/family-signin-drawer.mdx?collection=docs"), "sora-theme-picker.mdx": () => import("../content/components/sora-theme-picker.mdx?collection=docs"), }),
};
export default browserCollections;