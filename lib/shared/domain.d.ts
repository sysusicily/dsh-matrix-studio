/** Domain contract. Each level-1 module registers a descriptor; this file keeps the shared types. */
export type DomainId = 'media' | 'commerce' | 'office' | 'stock';
export type MediaChannelId = 'xhs' | 'wx';
export type ChannelId = MediaChannelId | 'doc';
/**
 * Page ids across channels.
 * `wx-article` (文章创作) and `wx-tietu` (贴图创作) are the two child entries
 * under 公众号. Legacy `config` / `sources` / `board` remain in the union only
 * for parsing persisted view state and backward-compatible migration.
 */
export type PageId = 'config' | 'create' | 'board' | 'sources' | 'wx-article' | 'wx-tietu';
export declare const PAGES: readonly PageId[];
/** Placeholder channels stay as a single level-2 node with no child pages. */
export declare function isPlaceholderChannel(channel: ChannelId): boolean;
/**
 * 公众号 exposes 文章创作 (`wx-article`) and 贴图创作 (`wx-tietu`); outer
 * 配置 and 看板 are removed from the sidebar tree. 小红书 is a single-level
 * placeholder with no child pages.
 */
export declare function pagesFor(channel: ChannelId): readonly PageId[];
export interface Domain {
    id: DomainId;
    enabled: boolean;
    /** Locale keys for future station names. Empty when the domain has channels. */
    stages: readonly string[];
    channels: readonly ChannelId[];
}
//# sourceMappingURL=domain.d.ts.map