import { jsx as _jsx } from "react/jsx-runtime";
/**
 * The document canvas' chat column: the host's own DeepSeek Conversation.
 *
 * Nothing here re-implements chat. The seat keeps its own Session reference and
 * renders the native Conversation body for it, so the transcript, streaming,
 * the composer, attachments, and the model picker are the ones the main chat
 * panel shows. The paper only adds two gestures: a selected passage becomes
 * draft text in that composer, and a picked image becomes an attachment.
 *
 * Props are structural: the host passes its own objects, and this plugin does
 * not pull the session-controller's type graph into the browser bundle.
 */
import { useEffect, useMemo, useRef } from 'react';
import { registerChat } from './doc-chat-bridge.js';
/** Hold an independent reference so the body survives a paper remount. */
export function DocChatSeat({ workId, sessionId, zh, retain, renderSlot, SessionProvider }) {
    const reference = useMemo(() => (sessionId && retain ? retain(sessionId) : undefined), [retain, sessionId]);
    useEffect(() => () => { reference?.release(); }, [reference]);
    const note = (cn, en) => _jsx("p", { className: "ms-doc-chat-note", children: zh ? cn : en });
    if (renderSlot === undefined || SessionProvider === undefined) {
        return note('当前宿主没有会话界面，仍可手写、保存和导出。', 'Chat is unavailable. Editing and export still work.');
    }
    if (reference === undefined)
        return note('这篇文档还没有绑定会话。', 'This document has no linked session yet.');
    const empty = () => note('会话暂不可用，正在等待恢复。', 'The session is unavailable. Waiting for it to reopen.');
    return _jsx(SessionProvider, { session: reference, empty: empty, children: renderSlot('dsh-matrix-studio.doc-chat.body', { workId, zh }) });
}
/**
 * Render the native Conversation body and publish the paper's bridge for it.
 * @param props - work identity plus the framework's render and composer shares.
 * @returns the native chat column.
 */
export function DocChatBody({ workId, zh, sessionId, useInput, inputActions, stage, renderFactorySlot }) {
    const root = useRef(null);
    const draft = useInput?.(state => state.draft) ?? '';
    const latest = useRef({ draft, inputActions, stage, sessionId });
    latest.current = { draft, inputActions, stage, sessionId };
    useEffect(() => {
        const bridge = {
            focus: () => {
                const field = root.current?.querySelector('[contenteditable=true]');
                if (!field)
                    return false;
                field.focus();
                return true;
            },
            append: text => {
                const actions = latest.current.inputActions;
                if (actions === undefined)
                    return false;
                const current = latest.current.draft.trimEnd();
                actions.setDraft(current ? `${current}\n\n${text}` : text);
                return true;
            },
            replace: (before, after) => {
                const actions = latest.current.inputActions;
                if (actions === undefined)
                    return false;
                const current = latest.current.draft;
                // A sent message clears the composer, so an earlier context can be gone.
                // Whatever remains, the newest context must still reach the model.
                if (!current.includes(before)) {
                    if (!after)
                        return true;
                    actions.setDraft(current.trimEnd() ? `${current.trimEnd()}\n\n${after}` : after);
                    return true;
                }
                actions.setDraft(after ? current.split(before).join(after)
                    : current.split(before).join('').replace(/\n{3,}/g, '\n\n').trimEnd());
                return true;
            },
            attach: files => {
                const id = latest.current.sessionId;
                if (latest.current.stage === undefined || id === undefined)
                    return false;
                const ids = latest.current.stage(id, files);
                return ids.length > 0 && latest.current.inputActions?.addAttachments(ids) === true;
            },
        };
        return registerChat(workId, bridge);
    }, [workId]);
    if (renderFactorySlot === undefined) {
        return _jsx("p", { className: "ms-doc-chat-note", children: zh ? '当前宿主没有会话界面。' : 'This host has no chat surface.' });
    }
    return _jsx("div", { ref: root, className: "ms-doc-chat-native", "data-doc-chat": workId, children: renderFactorySlot('conversation.content', {
            variant: 'embedded',
            phase: 'active',
            hero: false,
            onWorkspaceSelected: async () => undefined,
        }, {
            fallback: _jsx("p", { className: "ms-doc-chat-note", children: zh ? '当前宿主没有会话界面。' : 'This host has no chat surface.' }),
        }) });
}
//# sourceMappingURL=doc-chat.js.map