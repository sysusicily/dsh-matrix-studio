/**
 * WeChat image-post (贴图 / newspic) data helpers, strict plain-text sanitizer,
 * validation, and 6-archetype × 3-skin HTML/SVG 1080×1440 card templates.
 *
 * Pure module: no filesystem, no network.
 */
import type { TietuAspectRatio, TietuCard, TietuSkinId, TietuSpec, TietuTemplateKind } from './work.js';
export declare const TIETU_LIMITS: {
    readonly titleRecommended: 20;
    readonly titleHard: 32;
    readonly descriptionMax: 1000;
    readonly cardsMin: 1;
    readonly cardsMax: 20;
    readonly imageMaxBytes: 10000000;
};
export declare const TIETU_SKINS: ReadonlyArray<{
    id: TietuSkinId;
    name: string;
    desc: string;
}>;
export declare const TIETU_TEMPLATES: ReadonlyArray<{
    kind: TietuTemplateKind;
    label: string;
    desc: string;
}>;
/**
 * Strict plain-text sanitizer for WeChat `newspic` description (`content`).
 * Strips all HTML tags, decodes common entities, removes code fences, unwraps
 * Markdown syntax (**bold**, *em*, ~~strike~~, ## heading, [label](url), > quote),
 * normalizes newlines, and preserves plain text, Emoji, and `#topic` tags.
 */
export declare function sanitizeTietuPlainText(raw: string): string;
export declare function extractHashtags(plainText: string): string[];
export interface TietuValidation {
    ok: boolean;
    errors: string[];
    warnings: string[];
    titleChars: number;
    descriptionChars: number;
    cardCount: number;
}
export declare function validateTietu(spec: TietuSpec): TietuValidation;
export declare function defaultTietuSpec(topic?: string, skinId?: TietuSkinId, aspectRatio?: TietuAspectRatio): TietuSpec;
/**
 * Generate a crisp 1080×1440 (3:4) SVG representation of a template TietuCard.
 * Rendered to PNG natively by `sharp` on the host.
 */
export declare function renderTietuCardSvg(card: TietuCard, skinId: TietuSkinId, index: number, total: number): string;
/**
 * Lightweight HTML preview for a template card (100% consistent with SVG skin tokens).
 */
export declare function renderTietuCardHtml(card: TietuCard, skinId: TietuSkinId, index: number, total: number): string;
/** Derive an initial TietuSpec from an existing WeChat article HTML. */
export declare function articleToTietuDraft(title: string, articleHtml: string, skinId?: TietuSkinId): TietuSpec;
/** Expand a TietuSpec into an initial WeChat-compatible HTML article skeleton. */
export declare function tietuToArticleHtml(title: string, spec: TietuSpec): string;
//# sourceMappingURL=tietu.d.ts.map