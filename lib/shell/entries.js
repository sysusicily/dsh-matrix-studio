import { moduleEntries } from './modules.config.js';
/**
 * Catalog display order. The registry keeps its own order; key order in the
 * config is not the catalog order.
 */
export const DOMAIN_ORDER = ['office', 'media', 'stock', 'commerce'];
/** Domain ids from `order` whose entry is on. */
export function visibleDomainIds(order, entries) {
    return order.filter(id => entries[id]);
}
export { moduleEntries };
//# sourceMappingURL=entries.js.map