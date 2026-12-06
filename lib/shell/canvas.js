import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
/**
 * Creation canvas. The note is a pure rendering of the work's blocks.
 * A patch stays beside its block until the user accepts or rejects it.
 */
import { useEffect, useRef, useState } from 'react';
import { selectionFor, visiblePatches, } from '../shared/patch.js';
import { arrangeBlocks } from '../shared/render.js';
import { Glyph } from './glyphs.js';
import { LiveTalk } from './live-talk.js';
import { briefPrompt } from './brief.js';
import { VersionDiff, VersionStrip } from './versions.js';
import { PhonePreview } from './preview.js';
const DIFFERENCE_KEYS = {
    'missing-bold': 'diffMissingBold',
    'missing-italic': 'diffMissingItalic',
    'missing-link': 'diffMissingLink',
    'missing-style': 'diffMissingStyle',
    'missing-block': 'diffMissingBlock',
    'text-changed': 'diffTextChanged',
    'image-lost': 'diffImageLost',
};
/** The sentence after a write: clean, not yet checked, or checked and different. */
export function DraftReceipt({ t, work, onRecheck, }) {
    const fidelity = work.receipt?.fidelity;
    if (work.status === '待复核' && fidelity === 'unread') {
        return (_jsxs("div", { className: "dsh-matrix-studio-draft-receipt", "data-draft": "unread", children: [_jsx(Glyph, { name: "alert", size: 16 }), _jsx("p", { children: t('draftUnread') }), onRecheck !== undefined ? (_jsx("button", { type: "button", "data-action": "recheck-draft", onClick: onRecheck, children: t('draftRecheck') })) : null] }));
    }
    if (fidelity === 'mismatch') {
        const codes = work.receipt?.differences ?? [];
        return (_jsxs("div", { className: "dsh-matrix-studio-draft-receipt", "data-draft": "mismatch", children: [_jsx("p", { children: t('draftStyleChanged') }), codes.length > 0 ? (_jsx("ul", { children: codes.map(code => (_jsx("li", { children: t(DIFFERENCE_KEYS[code] ?? 'diffMissingStyle') }, code))) })) : null] }));
    }
    return (_jsxs("div", { className: "dsh-matrix-studio-draft-receipt", "data-draft": "done", children: [_jsx(Glyph, { name: "check", size: 16 }), _jsx("p", { children: t('draftSaved', { id: work.receipt?.draftId ?? '' }) })] }));
}
export function CreationCanvas({ t, work, title, actions, completeTurn, onAccept, publish, wxDraft, mirror, buildPrompt, versions, versionsLoading, versionsError, currentVersion, readingVersion, comparingVersion, onReadVersion, onRestoreVersion, onCompareVersion, onAdopt, onRebuildSession, reading, diff, materialChars, materialKey, previewTheme, linksKept, brief, startSignal, startInstruction, }) {
    const [boundId, setBoundId] = useState(work.id);
    const [selectedId, setSelectedId] = useState(undefined);
    const [draft, setDraft] = useState('');
    const [lines, setLines] = useState([]);
    const [pending, setPending] = useState([]);
    const [notice, setNotice] = useState(undefined);
    const [sending, setSending] = useState(false);
    /** Which face the paper shows: the editable draft, or the 375-wide reader frame. */
    const [sheetView, setSheetView] = useState('draft');
    if (work.id !== boundId) {
        setBoundId(work.id);
        setSelectedId(undefined);
        setDraft('');
        setLines([]);
        setPending([]);
        setNotice(undefined);
        setSheetView('draft');
    }
    // "Start writing" on the topic card: the live column sends on its own, and the
    // offline form puts the same instruction in the composer so the click is never
    // a no-op.
    const seenStart = useRef(startSignal ?? 0);
    useEffect(() => {
        if (startSignal === undefined || startSignal <= seenStart.current)
            return;
        seenStart.current = startSignal;
        setDraft(startInstruction ?? '');
    }, [startSignal, startInstruction]);
    const arranged = arrangeBlocks(work.channel, work.blocks);
    const selectedBlock = selectedId === undefined
        ? undefined
        : work.blocks.find(block => block.id === selectedId);
    const quote = selectedBlock === undefined ? undefined : selectionFor(selectedBlock);
    function choose(blockId) {
        if (!work.blocks.some(item => item.id === blockId))
            return;
        setSelectedId(blockId);
        setNotice(undefined);
    }
    function clearSelection() {
        setSelectedId(undefined);
    }
    async function send(event) {
        event.preventDefault();
        const text = draft.trim();
        if (text.length === 0 || sending)
            return;
        const attachment = quote;
        setSending(true);
        setNotice(undefined);
        setLines(current => [...current, { role: 'user', text, ...(attachment !== undefined ? { selection: attachment } : {}) }]);
        try {
            const result = await completeTurn(work.id, text, attachment);
            if (result.unavailable !== undefined) {
                setNotice(t('turnUnavailable'));
                return;
            }
            const shown = visiblePatches(attachment, result.patches);
            if (result.prose.trim().length > 0) {
                setLines(current => [...current, { role: 'assistant', text: result.prose }]);
            }
            if (shown.length === 0)
                return;
            setPending(shown);
            setDraft('');
        }
        catch {
            setNotice(t('turnFailed'));
        }
        finally {
            setSending(false);
        }
    }
    async function accept(patch) {
        const outcome = await onAccept(patch);
        if (outcome.status !== 'accepted') {
            setNotice(t('stalePatch'));
            return;
        }
        setPending(current => current.filter(item => item.blockId !== patch.blockId || item.baseRevision !== patch.baseRevision));
        setNotice(undefined);
    }
    function reject(patch) {
        setPending(current => current.filter(item => item !== patch));
        setNotice(undefined);
    }
    const chars = work.blocks.reduce((sum, block) => sum + [...block.text.trim()].length, 0);
    const hasDraftBody = work.blocks.some(block => block.kind !== 'cover' && block.text.trim().length > 0);
    // Only a WeChat article has a reader frame to preview; elsewhere the paper is
    // the only face, so the switch is not offered.
    const canPreview = work.channel === 'wx';
    const view = canPreview && sheetView === 'preview' ? 'preview' : 'draft';
    // The conversation is the left column and the paper is the right one. In a
    // stacked (narrow) panel the paper stays first, so the draft is not pushed
    // below a long transcript; the stylesheet flips the order there.
    const talk = mirror !== undefined && work.sessionId !== undefined && work.sessionId.length > 0 ? (_jsx(LiveTalk, { t: t, work: work, port: mirror, buildPrompt: buildPrompt ?? (instruction => briefPrompt(work.brief, { instruction })), selectionQuote: quote?.quote, ...(quote !== undefined ? { selection: quote } : {}), onClearSelection: clearSelection, ...(onAdopt !== undefined ? { onAdopt } : {}), ...(onRebuildSession !== undefined ? { onRebuild: onRebuildSession } : {}), ...(versions !== undefined ? { nextVersion: (versions[0]?.n ?? 0) + 1 } : {}), ...(currentVersion !== undefined ? { currentVersion } : {}), ...(materialChars !== undefined ? { materialChars } : {}), ...(materialKey !== undefined ? { materialKey } : {}), ...(startSignal !== undefined ? { startSignal } : {}), ...(startInstruction !== undefined ? { startInstruction } : {}) })) : (_jsxs("form", { className: "dsh-matrix-studio-talk", "aria-label": t('talk'), onSubmit: event => { void send(event); }, "data-talk": "offline", children: [_jsx("p", { className: "dsh-matrix-studio-hint", "data-bound-session": work.sessionId ?? '', children: work.sessionId === undefined ? t('sessionMissing') : t('boundSession', { id: work.sessionId }) }), _jsx("div", { className: "dsh-matrix-studio-transcript", "aria-label": t('transcript'), children: lines.map((line, index) => (_jsx("p", { "data-role": line.role, "data-line-block": line.selection?.blockId ?? '', "data-line-revision": line.selection !== undefined ? String(line.selection.revision) : '', "data-line-quote": line.selection?.quote ?? '', children: line.text }, `${line.role}-${index}`))) }), quote !== undefined ? (_jsxs("span", { className: "dsh-matrix-studio-quote", "data-selection": quote.blockId, "data-revision": quote.revision, "data-quote": quote.quote, children: [_jsx("span", { children: quote.quote }), _jsx("button", { type: "button", onClick: clearSelection, children: t('clearSelection') })] })) : (_jsx("span", { className: "dsh-matrix-studio-hint", "data-selection": "none", children: t('noBlockSelected') })), _jsxs("label", { className: "dsh-matrix-studio-ask", children: [_jsx("span", { children: t('askBlock') }), _jsx("textarea", { "aria-label": t('askBlock'), placeholder: t('askPlaceholder'), rows: 3, value: draft, onChange: event => { setDraft(event.target.value); }, onKeyDown: event => {
                            if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
                                event.preventDefault();
                                event.currentTarget.form?.requestSubmit();
                            }
                        } })] }), _jsx("div", { className: "dsh-matrix-studio-actions", children: _jsx("button", { type: "submit", className: "dsh-matrix-studio-primary", disabled: sending, children: t('sendTurn') }) }), notice !== undefined ? _jsx("p", { role: "alert", className: "dsh-matrix-studio-alert", children: _jsx("span", { children: notice }) }) : null] }));
    return (_jsxs("div", { className: "dsh-matrix-studio-canvas", "data-canvas": "open", children: [talk, _jsxs("div", { className: "dsh-matrix-studio-canvas-main", children: [brief, _jsxs("article", { className: "dsh-matrix-studio-sheet", "aria-label": t('draft'), children: [_jsxs("div", { className: "dsh-matrix-studio-sheet-head", children: [_jsxs("div", { className: "dsh-matrix-studio-sheet-title", children: [_jsxs("div", { className: "dsh-matrix-studio-sheet-view", role: "tablist", "aria-label": t('viewSwitch'), children: [_jsxs("button", { type: "button", role: "tab", "data-view": "draft", "aria-selected": view === 'draft', onClick: () => { setSheetView('draft'); }, children: [_jsx(Glyph, { name: "file", size: 12 }), t('draft')] }), canPreview ? (_jsxs("button", { type: "button", role: "tab", "data-view": "preview", "aria-selected": view === 'preview', title: t('previewToggleHint'), onClick: () => { setSheetView('preview'); }, children: [_jsx(Glyph, { name: "phone", size: 12 }), t('previewToggle')] })) : null] }), chars > 0 ? _jsx("span", { className: "dsh-matrix-studio-sheet-count", children: t('workChars', { n: chars }) }) : null] }), actions] }), versions !== undefined && onReadVersion !== undefined && onRestoreVersion !== undefined && onCompareVersion !== undefined ? (_jsx(VersionStrip, { t: t, versions: versions, current: currentVersion, loading: versionsLoading === true, error: versionsError, reading: readingVersion, comparing: comparingVersion, onRead: onReadVersion, onRestore: onRestoreVersion, onCompare: onCompareVersion })) : null, _jsx("div", { className: "dsh-matrix-studio-sheet-body", "data-sheet-view": view, role: "tabpanel", children: view === 'preview' ? (_jsx(PhonePreview, { t: t, title: title, blocks: reading ?? work.blocks, ...(previewTheme === undefined ? {} : { theme: previewTheme }), ...(linksKept === undefined ? {} : { linksKept }) })) : (_jsxs(_Fragment, { children: [_jsx(Note, { t: t, work: work, arranged: arranged, selectedId: reading === undefined ? quote?.blockId : undefined, pending: reading === undefined ? pending : [], onChoose: reading === undefined ? choose : () => undefined, onAccept: accept, onReject: reject, ...(reading !== undefined ? { readonlyBlocks: reading } : {}) }), diff !== undefined ? _jsx(VersionDiff, { t: t, rows: [...diff] }) : null] })) }), work.evidence.length > 0 ? (_jsxs("div", { className: "dsh-matrix-studio-evidence-block", children: [_jsx("h3", { children: t('evidence') }), _jsx("ul", { className: "dsh-matrix-studio-evidence", "aria-label": t('evidence'), children: work.evidence.map(item => (_jsxs("li", { children: [_jsx(Glyph, { name: "pin", size: 13 }), _jsx("span", { children: item.excerpt })] }, item.id))) })] })) : null, publish !== undefined ? (_jsx(PublishBar, { t: t, work: work, title: title, locked: pending.length > 0, publish: publish })) : null, wxDraft !== undefined ? (_jsx(WxDraftBar, { t: t, work: work, locked: pending.length > 0, hasBody: hasDraftBody, draft: wxDraft })) : null] })] })] }));
}
function WxDraftBar({ t, work, locked, hasBody, draft, }) {
    const [cover, setCover] = useState(undefined);
    const [askCover, setAskCover] = useState(false);
    const blockSource = work.blocks.find(block => block.kind === 'source')?.text ?? '';
    const [sourceWork, setSourceWork] = useState(work.id);
    const [sourceUrl, setSourceUrl] = useState(blockSource);
    // Gate-level overrides. They start from the account's draft defaults and are
    // sent with the write; leaving them alone keeps the channel default in force.
    const [author, setAuthor] = useState(draft.author ?? '');
    const [openComment, setOpenComment] = useState(draft.openComment === true);
    const [fansOnly, setFansOnly] = useState(draft.fansOnlyComment === true);
    const [digest, setDigest] = useState(draft.digest ?? '');
    if (work.id !== sourceWork) {
        setSourceWork(work.id);
        setSourceUrl(work.blocks.find(block => block.kind === 'source')?.text ?? '');
        setAuthor(draft.author ?? '');
        setOpenComment(draft.openComment === true);
        setFansOnly(draft.fansOnlyComment === true);
        setDigest(draft.digest ?? '');
    }
    if (!draft.available) {
        return (_jsxs("div", { className: "dsh-matrix-studio-draft-closed", "data-draft": "closed", children: [_jsxs("div", { className: "dsh-matrix-studio-draft-closed-copy", children: [_jsx(Glyph, { name: "alert", size: 15 }), _jsx("p", { className: "dsh-matrix-studio-hint", children: t('draftUnavailable') })] }), _jsx("button", { type: "button", "data-action": "open-config", onClick: draft.onOpenConfig, children: t('openConfig') })] }));
    }
    if (work.status === '已交付' || (work.status === '待复核' && work.receipt?.fidelity === 'unread')) {
        return _jsx(DraftReceipt, { t: t, work: work, ...(draft.onRecheck === undefined ? {} : { onRecheck: draft.onRecheck }) });
    }
    async function chooseCover(event) {
        const file = event.target.files?.[0];
        if (file === undefined || (file.type !== 'image/jpeg' && file.type !== 'image/png')) {
            setCover(undefined);
            setAskCover(true);
            return;
        }
        const bytes = new Uint8Array(await file.arrayBuffer());
        if (bytes.length === 0 || bytes.length > 2_000_000) {
            setCover(undefined);
            setAskCover(true);
            return;
        }
        let binary = '';
        for (const byte of bytes)
            binary += String.fromCharCode(byte);
        setCover({ filename: file.name, mime: file.type, base64: btoa(binary) });
        setAskCover(false);
    }
    const gate = (_jsxs("section", { className: "dsh-matrix-studio-draft-gate", "data-draft": "ready", children: [_jsxs("header", { className: "dsh-matrix-studio-draft-head", children: [_jsxs("div", { children: [_jsx("h3", { children: t('draftGateTitle') }), _jsx("p", { className: "dsh-matrix-studio-hint", children: t('draftGateHint') })] }), draft.version !== undefined ? (_jsx("span", { className: "dsh-matrix-studio-chip", "data-draft-version": draft.version, children: t('draftVersion', { n: draft.version }) })) : null] }), _jsxs("div", { className: "dsh-matrix-studio-draft-layout", children: [_jsxs("label", { className: "dsh-matrix-studio-cover-drop", "data-has-cover": cover !== undefined ? 'true' : 'false', children: [_jsx("input", { type: "file", accept: "image/jpeg,image/png", "data-action": "upload-cover", "aria-label": t('uploadCover'), onChange: event => { void chooseCover(event); } }), cover !== undefined ? (_jsxs("div", { className: "dsh-matrix-studio-cover-preview", children: [_jsx("img", { src: `data:${cover.mime};base64,${cover.base64}`, alt: cover.filename, className: "dsh-matrix-studio-cover-thumb" }), _jsxs("div", { className: "dsh-matrix-studio-cover-meta", children: [_jsxs("span", { className: "dsh-matrix-studio-cover-badge", "data-cover": "chosen", children: [_jsx(Glyph, { name: "check", size: 12 }), t('coverChosen')] }), _jsx("span", { className: "dsh-matrix-studio-cover-name", children: cover.filename }), _jsx("span", { className: "dsh-matrix-studio-cover-replace", children: t('coverReplace') })] })] })) : (_jsxs("div", { className: "dsh-matrix-studio-cover-empty", children: [_jsx("span", { className: "dsh-matrix-studio-cover-icon", "aria-hidden": "true", children: _jsx(Glyph, { name: "image", size: 20 }) }), _jsx("span", { className: "dsh-matrix-studio-cover-title", children: t('coverDropTitle') }), _jsx("span", { className: "dsh-matrix-studio-hint", children: t('coverDropHint') })] }))] }), _jsxs("div", { className: "dsh-matrix-studio-draft-fields", children: [_jsxs("div", { className: "dsh-matrix-studio-draft-grid", children: [_jsxs("label", { className: "dsh-matrix-studio-cover-picker", children: [_jsx("span", { children: t('authorLabel') }), _jsx("input", { "aria-label": t('authorLabel'), "data-action": "draft-author", maxLength: 16, value: author, onChange: event => {
                                                    const next = event.target.value;
                                                    setAuthor(next);
                                                    draft.onSettings?.({ author: next, openComment, fansOnlyComment: fansOnly });
                                                } })] }), _jsxs("label", { className: "dsh-matrix-studio-cover-picker", children: [_jsx("span", { children: t('sourceUrl') }), _jsx("input", { "aria-label": t('sourceUrl'), "data-action": "source-url", value: sourceUrl, placeholder: draft.defaultSourceUrl ?? t('sourceUrlHint'), onChange: event => { setSourceUrl(event.target.value); } })] })] }), _jsxs("label", { className: "dsh-matrix-studio-cover-picker", children: [_jsx("span", { children: t('digestLabel') }), _jsx("input", { "aria-label": t('digestLabel'), "data-action": "draft-digest", maxLength: 120, value: digest, placeholder: t('digestPlaceholder'), onChange: event => { setDigest(event.target.value); } })] }), _jsxs("div", { className: "dsh-matrix-studio-draft-toggles", children: [_jsxs("label", { className: "dsh-matrix-studio-check", children: [_jsx("span", { children: t('openComment') }), _jsx("input", { "aria-label": t('openComment'), "data-action": "draft-open-comment", type: "checkbox", checked: openComment, onChange: event => {
                                                    const next = event.target.checked;
                                                    setOpenComment(next);
                                                    draft.onSettings?.({ author, openComment: next, fansOnlyComment: fansOnly });
                                                } })] }), _jsxs("label", { className: "dsh-matrix-studio-check", "data-locked": openComment ? 'false' : 'true', children: [_jsx("span", { children: t('fansOnlyComment') }), _jsx("input", { "aria-label": t('fansOnlyComment'), "data-action": "draft-fans-only", type: "checkbox", checked: openComment && fansOnly, disabled: !openComment, onChange: event => {
                                                    const next = event.target.checked;
                                                    setFansOnly(next);
                                                    draft.onSettings?.({ author, openComment, fansOnlyComment: next });
                                                } })] })] })] })] }), draft.staleVersion === true ? (_jsx("p", { role: "alert", className: "dsh-matrix-studio-alert", "data-draft": "stale-version", children: _jsx("span", { children: t('draftStaleVersion') }) })) : null, draft.styleUnverified === true ? (_jsx("p", { className: "dsh-matrix-studio-hint", "data-draft": "style-unverified", children: t('styleUnverified') })) : null, locked ? _jsx("p", { className: "dsh-matrix-studio-hint", children: t('deliverNeedsClean') }) : null, askCover ? _jsx("p", { role: "alert", className: "dsh-matrix-studio-alert", "data-draft": "needs-cover", children: _jsx("span", { children: t('needCover') }) }) : null, draft.notice !== undefined ? _jsx("p", { role: "alert", className: "dsh-matrix-studio-alert", children: _jsx("span", { children: draft.notice }) }) : null, _jsxs("div", { className: "dsh-matrix-studio-draft-foot", children: [_jsx("span", { className: "dsh-matrix-studio-hint", children: t('draftStop') }), _jsx("button", { type: "button", className: "dsh-matrix-studio-primary dsh-matrix-studio-wx-deliver", "data-action": "write-draft", disabled: locked, onClick: () => {
                            if (locked)
                                return;
                            if (cover === undefined) {
                                setAskCover(true);
                                return;
                            }
                            setAskCover(false);
                            draft.onWrite(cover, sourceUrl, draft.version, { author, openComment, fansOnlyComment: fansOnly, digest });
                        }, children: t('writeDraft') })] })] }));
    if (!hasBody && work.status === '创作中') {
        return (_jsxs("details", { className: "dsh-matrix-studio-draft-fold", "data-draft-fold": "collapsed", children: [_jsxs("summary", { children: [_jsx("span", { className: "dsh-matrix-studio-draft-fold-title", children: t('draftGateTitle') }), _jsx("span", { className: "dsh-matrix-studio-hint", children: t('draftGateFold') })] }), gate] }));
    }
    return gate;
}
function bodyText(work) {
    return work.blocks
        .filter(block => block.kind === 'paragraph')
        .map(block => block.text.trim())
        .filter(text => text.length > 0)
        .join('\n\n');
}
function PublishBar({ t, work, title, locked, publish, }) {
    if (publish.blocked !== undefined) {
        const message = publish.blocked === 'captcha' ? t('failureCaptcha') : t('failureLoggedOut');
        return (_jsxs("div", { "data-publish": "blocked", "data-failure": publish.blocked, children: [_jsx("p", { role: "alert", className: "dsh-matrix-studio-alert", children: _jsx("span", { children: message }) }), _jsx("button", { type: "button", "data-action": "open-config", onClick: publish.onOpenConfig, children: t('openConfig') })] }));
    }
    if (work.status === '待复核') {
        return _jsx("p", { "data-publish": "review", children: t('reviewStopped') });
    }
    if (work.status === '已交付')
        return null;
    if (work.status === '待确认') {
        return (_jsxs("div", { "data-publish": "ready", children: [_jsx("p", { className: "dsh-matrix-studio-hint", children: t('publishReady') }), _jsxs("div", { className: "dsh-matrix-studio-preview", children: [_jsxs("p", { children: [_jsx("span", { children: t('publishAccount') }), " ", _jsx("strong", { "data-publish-account": "", children: publish.account ?? '' })] }), _jsx("p", { children: _jsx("strong", { "data-publish-title": "", children: title }) }), _jsx("p", { "data-publish-body": "", children: bodyText(work) })] }), _jsx("button", { type: "button", className: "dsh-matrix-studio-primary", "data-action": "confirm-submit", disabled: locked, onClick: publish.onSubmit, children: t('confirmSubmit') }), locked ? _jsx("p", { className: "dsh-matrix-studio-hint", children: t('deliverNeedsClean') }) : null, publish.notice !== undefined ? _jsx("p", { role: "alert", className: "dsh-matrix-studio-alert", children: _jsx("span", { children: publish.notice }) }) : null] }));
    }
    return (_jsxs("div", { "data-publish": "fill", children: [_jsx("button", { type: "button", className: "dsh-matrix-studio-primary", "data-action": "deliver", disabled: locked, onClick: publish.onFill, children: t('deliver') }), locked ? _jsx("p", { className: "dsh-matrix-studio-hint", children: t('deliverNeedsClean') }) : null, publish.notice !== undefined ? _jsx("p", { role: "alert", className: "dsh-matrix-studio-alert", children: _jsx("span", { children: publish.notice }) }) : null] }));
}
function Note({ t, work, arranged, selectedId, pending, onChoose, onAccept, onReject, readonlyBlocks, }) {
    if (readonlyBlocks !== undefined) {
        const older = arrangeBlocks(work.channel, readonlyBlocks.map(block => ({ ...block })));
        const shown = [
            older.title,
            older.digest,
            older.source,
            ...older.body,
            older.tags,
        ].filter((block) => block !== undefined);
        return (_jsxs("div", { className: "dsh-matrix-studio-note", "data-layout": work.channel, "data-note": "readonly", children: [_jsx("p", { className: "dsh-matrix-studio-hint", "data-readonly-note": "", children: t('versionReadonly') }), shown.length === 0 ? _jsx("p", { className: "dsh-matrix-studio-hint", children: t('noBlocks') }) : null, shown.map(block => (_jsx("div", { className: "dsh-matrix-studio-block-wrap", "data-kind": block.kind, "data-readonly": "true", children: _jsx("div", { className: "dsh-matrix-studio-block", "data-block-id": block.id, "data-kind": block.kind, "data-revision": block.revision, children: block.text }) }, block.id)))] }));
    }
    const blocks = [
        arranged.cover,
        arranged.title,
        arranged.digest,
        arranged.source,
        ...arranged.paragraphs,
        arranged.tags,
    ].filter((block) => block !== undefined);
    return (_jsxs("div", { className: "dsh-matrix-studio-note", "data-layout": work.channel, children: [arranged.cover !== undefined ? (_jsx("div", { className: "dsh-matrix-studio-cover", "data-kind": "cover", children: _jsx(BlockView, { t: t, block: arranged.cover, selected: selectedId === arranged.cover.id, pending: pending, onChoose: onChoose, onAccept: onAccept, onReject: onReject }) })) : null, blocks.filter(block => block.kind !== 'cover').map(block => (_jsx(BlockView, { t: t, block: block, selected: selectedId === block.id, pending: pending, onChoose: onChoose, onAccept: onAccept, onReject: onReject }, block.id))), blocks.length === 0 ? (work.channel === 'wx' ? (_jsxs("div", { className: "dsh-matrix-studio-sheet-empty", "data-empty": "blocks", children: [_jsx("span", { className: "dsh-matrix-studio-sheet-empty-mark", "aria-hidden": "true", children: _jsx(Glyph, { name: "file", size: 20 }) }), _jsx("p", { className: "dsh-matrix-studio-sheet-empty-title", children: t('sheetEmptyTitle') }), _jsx("p", { className: "dsh-matrix-studio-hint", children: t('sheetEmptyHint') })] })) : (_jsx("p", { className: "dsh-matrix-studio-hint", children: t('noBlocks') }))) : null] }));
}
function BlockView({ t, block, selected, pending, onChoose, onAccept, onReject, }) {
    const patch = pending.find(item => item.blockId === block.id);
    const stale = patch !== undefined && patch.baseRevision !== block.revision;
    const Tag = block.kind === 'title' ? 'h3' : 'div';
    return (_jsxs(Tag, { className: "dsh-matrix-studio-block-wrap", "data-kind": block.kind, children: [_jsx("button", { type: "button", className: "dsh-matrix-studio-block", "data-block-id": block.id, "data-kind": block.kind, "data-revision": block.revision, "aria-pressed": selected, "aria-label": block.text.length > 0 ? undefined : t('emptyCover'), onClick: () => { onChoose(block.id); }, children: block.text }), patch !== undefined ? (_jsxs("div", { className: "dsh-matrix-studio-suggest", "data-suggest": block.id, "data-state": stale ? 'stale' : 'pending', children: [_jsx("p", { children: patch.replacement }), stale ? _jsx("p", { className: "dsh-matrix-studio-hint", children: t('stalePatch') }) : null, _jsxs("span", { className: "dsh-matrix-studio-actions", children: [_jsx("button", { type: "button", className: "dsh-matrix-studio-primary", "data-action": "accept", "data-block-id": block.id, onClick: () => { void onAccept(patch); }, children: t('acceptPatch') }), _jsx("button", { type: "button", "data-action": "reject", "data-block-id": block.id, onClick: () => { onReject(patch); }, children: t('rejectPatch') })] })] })) : null] }));
}
//# sourceMappingURL=canvas.js.map