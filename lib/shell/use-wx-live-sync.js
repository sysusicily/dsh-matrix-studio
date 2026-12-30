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
import { useEffect, useRef } from 'react';
import { mirrorFrom, watchMirror } from './session-mirror.js';
import { activityFrom } from './session-activity.js';
const WX_WRITE_TOOL_NAMES = new Set([
    'wx_patch_article_html',
    'wx_set_tietu_deck',
    'wx_update_tietu_card',
    'wx_convert_article_to_tietu',
    'wx_convert_tietu_to_article',
]);
function toolNameOf(entry) {
    const data = entry.event.data;
    const raw = data?.source?.toolName ?? data?.message?.source?.toolName ?? data?.toolName ?? data?.name ?? data?.message?.toolName ?? data?.message?.name;
    return typeof raw === 'string' ? raw : undefined;
}
/**
 * Return true if the latest turn (entries after the last `user/message` or `turn/start`)
 * already invoked a WeChat write tool, meaning the assistant's final text is only a summary
 * and MUST NOT be parsed as a fallback full-document overwrite.
 */
export function currentTurnUsedWxWriteTool(entries) {
    let turnStart = 0;
    for (let i = entries.length - 1; i >= 0; i--) {
        const t = entries[i]?.event.type;
        if (t === 'user/message' || t === 'turn/start') {
            turnStart = i;
            break;
        }
    }
    for (let i = turnStart; i < entries.length; i++) {
        const entry = entries[i];
        const t = entry.event.type;
        if (t !== 'tool/call' && t !== 'tool/result')
            continue;
        const name = toolNameOf(entry);
        if (name && WX_WRITE_TOOL_NAMES.has(name))
            return true;
        if (t === 'tool/result') {
            const text = typeof entry.event.data === 'object' && entry.event.data !== null
                ? JSON.stringify(entry.event.data)
                : '';
            if (text.includes('"workId"') && (text.includes('"articleThemeId"') || text.includes('"cardCount"'))) {
                return true;
            }
        }
    }
    return false;
}
export function useWxLiveSync({ api, work, hasLocalPending, onRemoteWork, onAssistantFallbackText, }) {
    const workId = work.id;
    const sessionId = work.sessionId;
    const lastUpdatedAt = useRef(work.updatedAt);
    const callbacks = useRef({ hasLocalPending, onRemoteWork, onAssistantFallbackText });
    callbacks.current = { hasLocalPending, onRemoteWork, onAssistantFallbackText };
    useEffect(() => {
        lastUpdatedAt.current = work.updatedAt;
    }, [work.id, work.updatedAt]);
    useEffect(() => {
        if (!sessionId)
            return;
        let alive = true;
        let inFlight;
        /** Tracks whether the host persisted a newer work snapshot at ANY point during the active turn. */
        let syncedDuringTurn = false;
        const pullLatest = async () => {
            if (!api.readWxWork || !alive)
                return false;
            if (callbacks.current.hasLocalPending?.())
                return false;
            if (inFlight)
                return inFlight;
            const task = (async () => {
                try {
                    const latest = await api.readWxWork(workId);
                    if (!alive)
                        return false;
                    if (latest.updatedAt !== lastUpdatedAt.current) {
                        lastUpdatedAt.current = latest.updatedAt;
                        syncedDuringTurn = true;
                        callbacks.current.onRemoteWork(latest);
                        return true;
                    }
                }
                catch {
                    // Ignore transient read errors while host is busy
                }
                return false;
            })();
            inFlight = task;
            try {
                return await task;
            }
            finally {
                if (inFlight === task)
                    inFlight = undefined;
            }
        };
        const disposers = [];
        // 1. Watch host mirror events for tool/result and completed assistant turns
        if (api.mirror) {
            const initialWin = api.mirror.window(sessionId);
            let seenToolResults = initialWin
                ? initialWin.entries.filter(e => e.event.type === 'tool/result').length
                : 0;
            let seenUserStarts = initialWin
                ? initialWin.entries.filter(e => e.event.type === 'user/message' || e.event.type === 'turn/start').length
                : 0;
            const initialModel = initialWin ? mirrorFrom(initialWin.entries) : undefined;
            const initialAssistants = initialModel?.rows.filter(r => r.kind === 'assistant') ?? [];
            let seenAssistantKey = initialAssistants[initialAssistants.length - 1]?.key;
            const unwatch = watchMirror(api.mirror, sessionId, () => {
                if (!alive || !api.mirror)
                    return;
                const win = api.mirror.window(sessionId);
                if (!win)
                    return;
                const userStartCount = win.entries.filter(e => e.event.type === 'user/message' || e.event.type === 'turn/start').length;
                if (userStartCount > seenUserStarts) {
                    seenUserStarts = userStartCount;
                    syncedDuringTurn = false;
                }
                const toolResultCount = win.entries.filter(e => e.event.type === 'tool/result').length;
                if (toolResultCount > seenToolResults) {
                    seenToolResults = toolResultCount;
                    void pullLatest();
                }
                const model = mirrorFrom(win.entries);
                const assistants = model.rows.filter(r => r.kind === 'assistant');
                const latestAssistant = assistants[assistants.length - 1];
                if (model.state.ended
                    && latestAssistant
                    && !latestAssistant.streaming
                    && !latestAssistant.stopped
                    && latestAssistant.key !== seenAssistantKey) {
                    seenAssistantKey = latestAssistant.key;
                    const text = latestAssistant.text;
                    const usedToolInTurn = currentTurnUsedWxWriteTool(win.entries);
                    void (async () => {
                        const updatedNow = await pullLatest();
                        const alreadySyncedByTool = updatedNow || syncedDuringTurn || usedToolInTurn;
                        syncedDuringTurn = false;
                        if (!alive || alreadySyncedByTool)
                            return;
                        if (callbacks.current.onAssistantFallbackText && text.trim().length > 0) {
                            await callbacks.current.onAssistantFallbackText(text);
                        }
                    })();
                }
            });
            disposers.push(unwatch);
        }
        // 2. Also watch sessionStatus (running -> idle) + gentle poll while running
        if (api.sessionStatus) {
            let wasRunning = false;
            let timer;
            const syncStatus = () => {
                if (!alive || !api.sessionStatus)
                    return;
                const snap = api.sessionStatus.getSnapshot();
                const entry = snap?.get(sessionId);
                const running = activityFrom(entry) === 'running';
                if (running && !timer) {
                    timer = setInterval(() => { void pullLatest(); }, 1800);
                }
                else if (!running && timer) {
                    clearInterval(timer);
                    timer = undefined;
                }
                if (wasRunning && !running) {
                    void pullLatest();
                }
                wasRunning = running;
            };
            const unsub = api.sessionStatus.subscribe(syncStatus);
            syncStatus();
            disposers.push(() => {
                unsub();
                if (timer)
                    clearInterval(timer);
            });
        }
        return () => {
            alive = false;
            for (const dispose of disposers)
                dispose();
        };
    }, [api, workId, sessionId]);
}
//# sourceMappingURL=use-wx-live-sync.js.map