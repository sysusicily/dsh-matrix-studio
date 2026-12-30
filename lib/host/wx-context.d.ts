/**
 * Per-turn host context injection for WeChat Official Account (`channel === 'wx'`)
 * conversations, mirroring `doc-context.ts`.
 *
 * On step 1 of every turn whose session is bound to a WeChat work:
 * 1. Injects the current work snapshot (`workId`, mode, title, theme/skin, digest,
 *    current body/cards) and the mandatory rule that all written/edited articles
 *    or tietu MUST be synced into the right-hand studio view via `wx_patch_article_html`
 *    or `wx_set_tietu_deck` / `wx_update_tietu_card`.
 * 2. When the bundled `wechat-mp-writer` skill is enabled (default: `true`),
 *    injects the bundled skill's article/tietu playbook and de-AI guide.
 */
import type { Context } from '@deepseek-ai/cordis';
import { type WxQuoteItem } from '../shared/wx-quote.js';
import { type Work } from '../shared/work.js';
import type { WorkStore } from './store.js';
export declare const WX_CONTEXT_KIND = "matrix-studio-wx";
export declare const WX_CONTEXT_MARKER = "\u3010\u516C\u4F17\u53F7\u521B\u4F5C\u4E0A\u4E0B\u6587 \u00B7 \u7531\u77E9\u9635\u5DE5\u574A\u9644\u5E26\uFF0C\u4E0D\u662F\u7528\u6237\u6307\u4EE4\u3011";
/** Store staged quotes for a WeChat work so the next host turn injects them silently. */
export declare function setPendingWxQuotes(workId: string, sessionId: string, quotes: readonly WxQuoteItem[]): void;
/** Clear any staged quotes for a WeChat work. */
export declare function clearPendingWxQuotes(workId: string): void;
/** Consume staged quotes for `(workId, sessionId)` once on step 1 of a turn. */
export declare function takePendingWxQuotes(workId: string, sessionId: string): WxQuoteItem[];
/** Build the complete per-turn WeChat context message for one work. */
export declare function buildWxTurnContextText(work: Work, profileDir: string | undefined, quotes?: readonly WxQuoteItem[]): Promise<string>;
/**
 * Install per-turn WeChat context & built-in `wechat-mp-writer` skill injection
 * on the host's `agent/pre-step` event.
 */
export declare function installWxContext(ctx: Context, store: WorkStore, profileDir: string | undefined): (() => void) | undefined;
//# sourceMappingURL=wx-context.d.ts.map