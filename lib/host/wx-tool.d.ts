/**
 * Structured AI co-editing tools for WeChat Official Account articles (`news`)
 * and image-posts (`newspic` / 贴图), with editorial and Advertising Law
 * compliance rules baked into tool descriptions and execution.
 */
import type { Context } from '@deepseek-ai/cordis';
import { type TietuSkinId, type Work } from '../shared/work.js';
import type { HostToolDefinition } from './doc-tool.js';
import { type WorkStore } from './store.js';
export declare const WX_TOOL_NAMES: {
    readonly patchArticleHtml: 'wx_patch_article_html';
    readonly updateTietuCard: 'wx_update_tietu_card';
    readonly setTietuDeck: 'wx_set_tietu_deck';
    readonly convertArticleToTietu: 'wx_convert_article_to_tietu';
    readonly convertTietuToArticle: 'wx_convert_tietu_to_article';
};
/** Build all 5 WeChat structured co-editing tool definitions bound to the host WorkStore. */
export declare function createWxToolDefinitions(store: WorkStore, versionsRoot?: string): HostToolDefinition[];
/** Shared disk helper for one-click Article <-> Tietu cross-format conversion. */
export declare function convertWxWorkOnDisk(worksDir: string, sourceWorkId: string, targetType: 'article' | 'tietu', sessionId?: string, skinId?: TietuSkinId, articleThemeId?: string): Promise<Work>;
/** Register the 5 WeChat co-editing tools on the host tool registry if present. */
export declare function registerWxTools(ctx: Context, store: WorkStore, versionsRoot?: string): boolean;
//# sourceMappingURL=wx-tool.d.ts.map