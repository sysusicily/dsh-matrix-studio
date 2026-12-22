import type { ModuleEntries } from '../src/shell/entries.ts'

/** All implemented level-1 entries on. Capability suites use this instead of the product default. */
export const capabilityEntries: ModuleEntries = {
  media: true,
  stock: true,
  office: true,
  commerce: true,
}

/** Media-only catalog so WeChat / Xiaohongshu UI tests still land on 公众号 / 创作. */
export const mediaEntries: ModuleEntries = {
  media: true,
  stock: false,
  office: false,
  commerce: false,
}
