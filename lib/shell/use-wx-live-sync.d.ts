/**
 * Live synchronization between a WeChat work's host native conversation and
 * its right-hand studio view (`WxArticleStudio` / `WxTietuStudio`).
 *
 * 1. Whenever the AI invokes a structured WeChat tool (`wx_patch_article_html`,
 *    `wx_set_tietu_deck`, `wx_update_tietu_card`), reloads the updated work from
 *    the host and immediately reflects it in the right-hand canvas.
 * 2. If an assistant turn finishes without calling a WeChat tool (e.g. a model
 *    wrote the drafted article or tietu directly in chat), passes the finished
 *    assistant text to `onAssistantFallbackText` so the studio can still auto-sync
 *    it into the right-hand view.
 */
import type { Work } from '../shared/work.js';
import type { StudioApi } from './api.js';
import { type MirrorEntry } from './session-mirror.js';
/**
 * Return true if the latest turn (entries after the last `user/message` or `turn/start`)
 * already invoked a WeChat write tool, meaning the assistant's final text is only a summary
 * and MUST NOT be parsed as a fallback full-document overwrite.
 */
export declare function currentTurnUsedWxWriteTool(entries: readonly MirrorEntry[]): boolean;
export interface UseWxLiveSyncOptions {
    api: StudioApi;
    work: Work;
    /** Return true while the user has unsaved local edits in flight so remote sync waits. */
    hasLocalPending?: () => boolean;
    /** Called when the host persisted a newer revision of this work. */
    onRemoteWork: (latest: Work) => void;
    /** Called when an assistant turn completed without a host tool write. */
    onAssistantFallbackText?: (text: string) => void | Promise<void>;
}
export declare function useWxLiveSync({ api, work, hasLocalPending, onRemoteWork, onAssistantFallbackText, }: UseWxLiveSyncOptions): void;
//# sourceMappingURL=use-wx-live-sync.d.ts.map