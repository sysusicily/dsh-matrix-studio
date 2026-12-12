/**
 * Level-1 entries the catalog draws.
 * The table is `modules.config.ts` at the repo root. The file next to this
 * module is that same file, so the client build can import it without leaving
 * `src`. `enabled` on a domain is a separate fact: an entry can show and still
 * be closed for works.
 */
import type { DomainId } from '../shared/domain.js'
import { moduleEntries } from './modules.config.js'

export type ModuleEntries = { readonly [id in DomainId]: boolean }

/**
 * Catalog display order. The registry keeps its own order; key order in the
 * config is not the catalog order.
 */
export const DOMAIN_ORDER: readonly DomainId[] = ['office', 'media', 'stock', 'commerce']

/** Domain ids from `order` whose entry is on. */
export function visibleDomainIds(order: readonly DomainId[], entries: ModuleEntries): readonly DomainId[] {
  return order.filter(id => entries[id])
}

export { moduleEntries }
