/** Domain contract. Each level-1 module registers a descriptor; this file keeps the shared types. */
export const PAGES = ['config', 'create'];
/**
 * 公众号 has a data board and a sources page; documents have no account configuration.
 * `sources` was added with the creation pipeline: it lists the material tools and
 * belongs to the channel, not to one account or one work.
 */
export function pagesFor(channel) {
    if (channel === 'wx')
        return ['config', 'create', 'sources', 'board'];
    if (channel === 'doc')
        return ['create'];
    return PAGES;
}
//# sourceMappingURL=domain.js.map