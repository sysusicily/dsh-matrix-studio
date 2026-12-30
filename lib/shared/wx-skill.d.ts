/**
 * Shared types and pure fallback parsers for the bundled WeChat Official Account
 * writing skill (`wechat-mp-writer` / `公众号文章与贴图写作`).
 *
 * Pure module: no filesystem, no network.
 */
import type { TietuSpec } from './work.js';
export declare const WX_BUILTIN_SKILL_ID = "wechat-article-tietu";
export declare const WX_BUILTIN_SKILL_NAME = "\u516C\u4F17\u53F7\u6587\u7AE0\u4E0E\u8D34\u56FE\u5199\u4F5C";
export interface WxBuiltinSkillState {
    id: string;
    name: string;
    version: string;
    description: string;
    /** Enabled by default; users may uncheck anytime. */
    enabled: boolean;
    skillDir?: string;
}
export declare const DEFAULT_WX_SKILL_STATE: WxBuiltinSkillState;
export interface ParsedAssistantArticle {
    title?: string;
    digest?: string;
    html: string;
}
/**
 * Fallback parser when an assistant drafts a WeChat article directly in chat
 * without calling `wx_patch_article_html`. Returns `undefined` for short chat
 * replies, status summaries, or clarifying questions so ordinary replies never
 * overwrite the canvas.
 */
export declare function extractArticleFromAssistantText(rawText: string, fallbackTitle: string, themeId?: string): ParsedAssistantArticle | undefined;
/**
 * Fallback parser when an assistant outputs a structured WeChat Tietu (image-post)
 * draft directly in chat without calling `wx_set_tietu_deck`.
 */
export declare function extractTietuFromAssistantText(rawText: string, prevSpec: TietuSpec): TietuSpec | undefined;
//# sourceMappingURL=wx-skill.d.ts.map