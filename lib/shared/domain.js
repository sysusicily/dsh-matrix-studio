/** Domain contract. Each level-1 module registers a descriptor; this file keeps the shared types. */
export const PAGES = ['create'];
/** Placeholder channels stay as a single level-2 node with no child pages. */
export function isPlaceholderChannel(channel) {
    return channel === 'xhs';
}
/**
 * 公众号 exposes 文章创作 (`wx-article`) and 贴图创作 (`wx-tietu`); outer
 * 配置 and 看板 are removed from the sidebar tree. 小红书 is a single-level
 * placeholder with no child pages.
 */
export function pagesFor(channel) {
    if (channel === 'wx')
        return ['wx-article', 'wx-tietu'];
    if (channel === 'xhs')
        return [];
    if (channel === 'doc')
        return ['create'];
    return PAGES;
}
//# sourceMappingURL=domain.js.map