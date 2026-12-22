/**
 * One serializer for a WeChat article body.
 * Both the phone preview and the draft-box write read this output, so what the
 * page shows and what WeChat stores cannot drift apart. Styles are inline
 * because the official editor strips <style> and class attributes.
 *
 * Pure: no filesystem, no network, no clock.
 */
import type { Block } from './work.js';
/** Field limits the official draft box enforces. */
export declare const ARTICLE_LIMITS: {
    readonly title: 64;
    readonly digest: 120;
    readonly author: 16;
    /** Characters taken from the first paragraph when no digest block exists. */
    readonly digestFromBody: 54;
};
/**
 * A tag the serializer may emit. Anything else is escaped to text, so a
 * document that arrives with scripts cannot inject markup into a preview.
 */
export declare const ARTICLE_TAGS: readonly ['section', 'p', 'h2', 'h3', 'blockquote', 'ul', 'ol', 'li', 'strong', 'em', 'a', 'img', 'figure', 'figcaption', 'br'];
export interface ArticleTheme {
    body: string;
    heading: string;
    quote: string;
    list: string;
    image: string;
    caption: string;
}
/** Reading defaults that match the phone preview's "standard" setting. */
export declare const DEFAULT_ARTICLE_THEME: ArticleTheme;
/** Why a block could not be written as intended. The page shows these. */
export type ArticleWarning = 'title-too-long' | 'digest-truncated' | 'image-missing-url' | 'empty-body';
export interface ArticleInput {
    blocks: readonly Block[];
    theme?: ArticleTheme;
    /**
     * Resolve an image block to the URL the body will reference. The draft write
     * uploads first and passes WeChat's URL here; the preview passes the local
     * object URL. Returning undefined leaves a caption only and warns.
     */
    imageUrl?: (block: Block) => string | undefined;
    /**
     * Whether an image block may fall back to its own `ref` when `imageUrl` finds
     * nothing. True for preview (a local path is fine to draw), false for the
     * draft write (a local path must never reach WeChat).
     */
    allowRefFallback?: boolean;
    /** Explicit digest override, for example the gate's summary field. */
    digest?: string;
    /**
     * When false, link marks are written as plain text. An account whose probe
     * showed that links do not survive uses this so the preview matches the send.
     */
    linksKept?: boolean;
}
export interface Article {
    title: string;
    digest: string;
    html: string;
    warnings: ArticleWarning[];
}
/** Escape every character that could end a text node or an attribute. */
export declare function escapeHtml(value: string): string;
/** Count characters the way a reader counts them, not UTF-16 units. */
export declare function charCount(value: string): number;
/** Slice by reader-visible character, never splitting a surrogate pair. */
export declare function sliceChars(value: string, max: number): string;
/**
 * A list block carries one item per line. Ordered lists keep their numbers;
 * the official editor loses <ul>/<ol>, so every item is a padded section with a
 * hanging indent and the original marker as text.
 */
/** Keep allowlisted declarations. A token with no colon is returned unchanged. */
export declare function styleWithinTable(style: string): string;
export declare function serializeList(text: string, theme: ArticleTheme): string;
/**
 * Serialize a work's blocks into the official draft body.
 * Cover, source, and digest are fields on the draft request, not body content.
 */
export declare function serializeArticle(input: ArticleInput): Article;
//# sourceMappingURL=article.d.ts.map