/**
 * One serializer for a WeChat article body.
 * Both the phone preview and the draft-box write read this output, so what the
 * page shows and what WeChat stores cannot drift apart. Styles are inline
 * because the official editor strips <style> and class attributes.
 *
 * Pure: no filesystem, no network, no clock.
 */
import type { Block, Work } from './work.js';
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
export declare const ARTICLE_TAGS: readonly ['section', 'p', 'h2', 'h3', 'blockquote', 'ul', 'ol', 'li', 'strong', 'em', 'span', 'a', 'img', 'figure', 'figcaption', 'table', 'thead', 'tbody', 'tr', 'th', 'td', 'pre', 'code', 'br', 'hr'];
export declare const ARTICLE_TEMPLATE_IDS: readonly ['editorial-sage', 'warm-paper', 'minimalist-ink', 'tech-slate'];
export type ArticleTemplateId = typeof ARTICLE_TEMPLATE_IDS[number];
export interface ArticleTemplateSpec {
    id: ArticleTemplateId;
    name: string;
    tagline: string;
    accentColor: string;
    canvasBg: string;
    theme: ArticleTheme;
    h3: string;
    strong: string;
    code: string;
    pre: string;
    hr: string;
    table: string;
    th: string;
    td: string;
    wrapper: string;
}
/** Four mobile-optimized WeChat reading templates with inline CSS and absolute hex colors. */
export declare const ARTICLE_TEMPLATES: Record<ArticleTemplateId, ArticleTemplateSpec>;
export declare function articleTemplateFor(id: string | undefined): ArticleTemplateSpec;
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
export interface SanitizeWechatHtmlOptions {
    linksKept?: boolean;
    /** Replace image `src` attributes (e.g. local asset path -> WeChat mmbiz URL). */
    resolveImgSrc?: (src: string) => string | undefined;
    /** Wrap output in a root `<section>` carrying template font & base ink color. */
    wrapRoot?: boolean;
}
/**
 * Normalize arbitrary HTML into 100% WeChat Draft Box-compatible inline-style HTML.
 * - Drops `<style>`, `<script>`, `<iframe>`, `class`, `id`, `on*`, `var(--*)`, `position:fixed`.
 * - Maps h1 -> h2 and h4..h6 -> h3 so hierarchy stays clean on mobile.
 * - Applies the chosen mobile reading template's inline CSS with absolute hex colors.
 */
export declare function sanitizeWechatHtml(rawHtml: string, templateId?: string, options?: SanitizeWechatHtmlOptions): string;
/** Extract clean plain text from WeChat HTML for word counting and digest generation. */
export declare function extractPlainTextFromHtml(html: string): string;
/** Generate a compliant <=120 char digest from explicit digest or opening paragraph of HTML. */
export declare function extractDigestFromHtml(html: string, explicit?: string): string;
/**
 * Produce canonical WeChat-compatible inline HTML for any `wx` article work:
 * prefers `work.articleHtml` when present, and falls back smoothly to serializing legacy `work.blocks`.
 */
export declare function workToWechatHtml(work: Work, templateId?: string, options?: SanitizeWechatHtmlOptions): string;
//# sourceMappingURL=article.d.ts.map