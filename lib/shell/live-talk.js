import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/**
 * The canvas's conversation column, bound to the work's real harness session.
 *
 * It shows the same events the chat panel shows, so the two cannot drift. A
 * turn goes through the host session; the offline form in `canvas.tsx` stays
 * for hosts that have no session service.
 */
import { useEffect, useRef, useState } from 'react';
import { newRequestId } from './mirror-port.js';
import { mirrorAvailability, mirrorFrom, toolSummaryOf, watchMirror } from './session-mirror.js';
import { ChatMarkdown } from './chat-markdown.js';
import { AdoptButton } from './versions.js';
import { Glyph } from './glyphs.js';
function rowClass(row) {
    return row.kind === 'user'
        ? 'dsh-matrix-studio-live-row dsh-matrix-studio-live-mine'
        : row.kind === 'tool'
            ? 'dsh-matrix-studio-live-row dsh-matrix-studio-live-tool'
            : 'dsh-matrix-studio-live-row dsh-matrix-studio-live-assistant';
}
/**
 * Add the selected block to a turn. The model is told which block it is and its
 * revision, so the answer can be applied as a patch rather than a new body.
 */
export function withSelection(prompt, selection) {
    if (selection === undefined)
        return prompt;
    const quote = selection.quote.trim();
    return [
        prompt,
        `【这一轮只改这一段 · block ${selection.blockId} · revision ${selection.revision}】`,
        quote.length > 0 ? quote : '（空段落）',
    ].join('\n\n');
}
/** One conversation column over a host session. */
export function LiveTalk({ t, work, port, buildPrompt, selectionQuote, selection, onClearSelection, nextVersion, currentVersion, onAdopt, onRebuild, materialChars, materialKey, startSignal, startInstruction, }) {
    const sessionId = work.sessionId ?? '';
    const [model, setModel] = useState(() => mirrorFrom(port.window(sessionId)?.entries ?? []));
    const [draft, setDraft] = useState('');
    const [sending, setSending] = useState(false);
    const [notice, setNotice] = useState(undefined);
    const [loadingOlder, setLoadingOlder] = useState(false);
    /**
     * The material set this page has been told about. Sending material requires
     * agreeing once per set; a changed set asks again, so one agreement is never
     * treated as blanket consent.
     */
    const [agreedKey, setAgreedKey] = useState(undefined);
    const bodyRef = useRef(null);
    const textareaRef = useRef(null);
    // A session id that the host cannot bind means the conversation is gone. The
    // page says so and offers a rebuild; it never mints a blank one silently.
    const missing = sessionId.length > 0 && !port.exists(sessionId);
    // Follow the window while this work is open; drop the subscription when the
    // work or the session changes so a closed canvas keeps no listener.
    useEffect(() => {
        const read = () => { setModel(mirrorFrom(port.window(sessionId)?.entries ?? [])); };
        if (sessionId.length === 0)
            return read();
        return watchMirror(port, sessionId, read);
    }, [port, sessionId]);
    // Keep the newest row in view as the answer streams in.
    useEffect(() => {
        const body = bodyRef.current;
        if (body === null)
            return;
        body.scrollTop = body.scrollHeight;
    }, [model.rows.length]);
    /** One turn through the host session. The composer and the first draft share it. */
    async function sendText(text) {
        if (text.trim().length === 0 || sending || missing)
            return;
        // Material goes to the model only after one confirmation for this set.
        if (needsMaterialConfirm) {
            setNotice(t('materialConfirmNeeded'));
            return;
        }
        setSending(true);
        setNotice(undefined);
        try {
            await port.prompt(sessionId, withSelection(buildPrompt(text), selection), newRequestId());
            setDraft('');
            onClearSelection();
        }
        catch {
            setNotice(t('turnFailed'));
        }
        finally {
            setSending(false);
        }
    }
    async function send(event) {
        event.preventDefault();
        await sendText(draft);
    }
    // The topic card's “start writing” produces the first turn. A counter keeps a
    // re-render from sending the same brief twice.
    const startSeen = useRef(0);
    useEffect(() => {
        if (startSignal === undefined || startSignal <= startSeen.current)
            return;
        startSeen.current = startSignal;
        void sendText(startInstruction ?? '');
    }, [startSignal]); // eslint-disable-line react-hooks/exhaustive-deps
    async function stop() {
        setNotice(undefined);
        try {
            await port.cancel(sessionId);
        }
        catch {
            setNotice(t('turnFailed'));
        }
    }
    async function older() {
        if (loadingOlder)
            return;
        setLoadingOlder(true);
        try {
            await port.loadOlder(sessionId);
        }
        catch {
            setNotice(t('turnFailed'));
        }
        finally {
            setLoadingOlder(false);
        }
    }
    const availability = mirrorAvailability({
        sessionId: work.sessionId,
        hasSessionService: true,
        sessionExists: sessionId.length === 0 ? undefined : !missing,
    });
    const streaming = model.state.turn !== undefined && !model.state.ended;
    const hasMaterial = materialChars !== undefined && materialChars > 0;
    const needsMaterialConfirm = hasMaterial && materialKey !== undefined && agreedKey !== materialKey;
    if (!availability.available && availability.reason === 'missing-session') {
        return (_jsxs("div", { className: "dsh-matrix-studio-talk", "data-talk": "missing", children: [_jsx("p", { role: "alert", className: "dsh-matrix-studio-alert", "data-mirror": "missing", children: _jsx("span", { children: t('mirrorSessionLost') }) }), onRebuild !== undefined ? (_jsx("button", { type: "button", "data-action": "rebuild-session", onClick: onRebuild, children: t('mirrorRebuild') })) : null] }));
    }
    const quickPrompts = [t('quickFirst'), t('quickTighten'), t('quickVoice')];
    return (_jsxs("form", { className: "dsh-matrix-studio-talk", "data-talk": "live", "aria-label": t('talk'), onSubmit: event => { void send(event); }, children: [_jsxs("header", { className: "dsh-matrix-studio-talk-head", children: [_jsx("span", { className: "dsh-matrix-studio-talk-mark", "aria-hidden": "true", children: _jsx(Glyph, { name: "create", size: 15 }) }), _jsxs("div", { className: "dsh-matrix-studio-talk-intro", children: [_jsx("span", { className: "dsh-matrix-studio-talk-title", children: t('assistant') }), _jsx("span", { className: "dsh-matrix-studio-hint", "data-bound-session": sessionId, children: t('boundSession', { id: sessionId }) })] }), _jsxs("span", { className: "dsh-matrix-studio-talk-state", "data-streaming": streaming ? 'true' : 'false', children: [_jsx("span", { className: "dsh-matrix-studio-pulse", "aria-hidden": "true" }), streaming ? t('mirrorStreaming') : t('talkReady')] })] }), _jsxs("div", { className: "dsh-matrix-studio-transcript", "aria-label": t('transcript'), ref: bodyRef, "data-mirror": "live", onScroll: event => {
                    // Reaching the top asks the host for the page before this one.
                    const element = event.currentTarget;
                    if (element.scrollTop <= 8)
                        void older();
                }, children: [model.rows.length === 0 ? (_jsxs("div", { className: "dsh-matrix-studio-talk-empty", "data-empty-transcript": "", children: [_jsx("span", { className: "dsh-matrix-studio-talk-empty-mark", "aria-hidden": "true", children: _jsx(Glyph, { name: "sparkles", size: 22 }) }), _jsx("p", { className: "dsh-matrix-studio-talk-empty-title", children: t('assistantLead') }), _jsx("p", { className: "dsh-matrix-studio-hint", children: t('mirrorEmpty') }), _jsx("div", { className: "dsh-matrix-studio-quick", children: quickPrompts.map(prompt => (_jsx("button", { type: "button", className: "dsh-matrix-studio-quick-prompt", onClick: () => {
                                        setDraft(prompt);
                                        textareaRef.current?.focus();
                                    }, children: prompt }, prompt))) })] })) : model.rows.map(row => (_jsx("div", { className: rowClass(row), "data-role": row.kind, "data-tool": row.tool ?? '', "data-stopped": row.stopped === true ? 'true' : '', "data-streaming": row.streaming === true ? 'true' : '', "data-failed": row.failed === true ? 'true' : '', children: row.kind === 'tool' ? (_jsxs(_Fragment, { children: [_jsx("span", { className: "dsh-matrix-studio-live-tool-mark", "aria-hidden": "true", "data-failed": row.failed === true ? 'true' : 'false', children: _jsx(Glyph, { name: row.failed === true ? 'alert' : 'check', size: 11 }) }), _jsx("span", { className: "dsh-matrix-studio-live-tool-name", children: row.tool ?? 'tool' }), _jsx("span", { className: "dsh-matrix-studio-live-tool-summary", children: toolSummaryOf(row) }), _jsxs("details", { className: "dsh-matrix-studio-live-tool-more", children: [_jsx("summary", { children: t('toolDetail') }), _jsx("pre", { className: "dsh-matrix-studio-live-tool-detail", children: row.text })] })] })) : row.kind === 'user' ? (_jsx("div", { className: "dsh-matrix-studio-live-bubble", children: _jsx("p", { className: "dsh-matrix-studio-live-text", children: row.text }) })) : (_jsxs("div", { className: "dsh-matrix-studio-live-bubble", children: [_jsx("span", { className: "dsh-matrix-studio-live-avatar", "aria-hidden": "true", children: _jsx(Glyph, { name: "sparkles", size: 13 }) }), _jsxs("div", { className: "dsh-matrix-studio-live-answer", children: [_jsx(ChatMarkdown, { text: row.text }), row.streaming === true ? (_jsxs("span", { className: "dsh-matrix-studio-live-typing", "aria-label": t('mirrorStreaming'), children: [_jsx("i", {}), _jsx("i", {}), _jsx("i", {})] })) : null, row.stopped === true ? (_jsx("span", { className: "dsh-matrix-studio-live-stopped", "data-stopped-note": "", children: t('mirrorStopped') })) : null, onAdopt !== undefined && nextVersion !== undefined && row.stopped !== true ? (_jsx("div", { className: "dsh-matrix-studio-live-adopt", children: _jsx(AdoptButton, { t: t, nextVersion: nextVersion, fromVersion: currentVersion, disabled: row.streaming === true, onAdopt: () => { onAdopt(row.text); } }) })) : null] })] })) }, row.key))), loadingOlder ? _jsx("p", { className: "dsh-matrix-studio-hint", "data-loading-older": "", children: t('loading') }) : null] }), _jsxs("div", { className: "dsh-matrix-studio-composer", children: [_jsx("div", { className: "dsh-matrix-studio-composer-head", children: selectionQuote !== undefined ? (_jsxs("span", { className: "dsh-matrix-studio-quote", children: [_jsx("span", { className: "dsh-matrix-studio-quote-text", children: selectionQuote }), _jsx("button", { type: "button", className: "dsh-matrix-studio-quote-clear", onClick: onClearSelection, children: t('clearSelection') })] })) : (_jsx("span", { className: "dsh-matrix-studio-hint", "data-selection": "none", children: t('noBlockSelected') })) }), _jsxs("label", { className: "dsh-matrix-studio-ask", children: [_jsx("span", { className: "dsh-matrix-studio-ask-label", children: t('askBlock') }), _jsx("textarea", { ref: textareaRef, "aria-label": t('askBlock'), placeholder: t('askPlaceholder'), rows: 3, value: draft, onChange: event => { setDraft(event.target.value); }, onKeyDown: event => {
                                    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
                                        event.preventDefault();
                                        event.currentTarget.form?.requestSubmit();
                                    }
                                } })] }), _jsxs("div", { className: "dsh-matrix-studio-actions dsh-matrix-studio-composer-actions", children: [_jsx("span", { className: "dsh-matrix-studio-hint dsh-matrix-studio-composer-hint", children: t('composerKeyHint') }), streaming ? (_jsx("button", { type: "button", className: "dsh-matrix-studio-stop", "data-action": "stop-turn", onClick: () => { void stop(); }, children: t('stopTurn') })) : null, _jsxs("button", { type: "submit", className: "dsh-matrix-studio-primary dsh-matrix-studio-send", "data-action": "send-turn", disabled: sending || needsMaterialConfirm, children: [t('sendTurn'), _jsx("span", { "aria-hidden": "true", children: "\u2192" })] })] })] }), needsMaterialConfirm ? (_jsxs("div", { className: "dsh-matrix-studio-material-confirm", "data-material": "confirm", children: [_jsx("span", { children: t('materialConfirmAsk', { n: materialChars ?? 0 }) }), _jsx("button", { type: "button", "data-action": "confirm-material", onClick: () => { setAgreedKey(materialKey); setNotice(undefined); }, children: t('materialConfirmOk') })] })) : null, notice !== undefined ? _jsx("p", { role: "alert", className: "dsh-matrix-studio-alert", children: _jsx("span", { children: notice }) }) : null] }));
}
//# sourceMappingURL=live-talk.js.map