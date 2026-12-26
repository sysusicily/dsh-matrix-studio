import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useCallback, useEffect, useLayoutEffect, useMemo, useReducer, useRef, useState } from 'react';
import { docId, leaves, leafText } from '../shared/doc.js';
import { bodiesToMarkdown, markdownToBodies } from '../shared/doc-markdown.js';
import { manualTextChange, parseHtml, renderBody, renderDocument, sanitizeFragment, validateBody, validateDocHtml, validateSelection } from '../shared/doc-sanitize.js';
import { lastTurnScope, latestWrite } from './chat-proposals.js';
import { chatFor } from './doc-chat-bridge.js';
import { selectionContext, selectionTurn } from './doc-context.js';
import { committed, DocDraft } from './doc-draft.js';
import { cachedDocThumbnail, DocInteractivePreview, DocReader, documentHtml, openDocument } from './doc-reader.js';
import { extractUserMessageMeta, inferAnchorKind, loadSentQuotes, mergeSentQuotes, quoteItemsOf, quoteKindMeta, recoverSentQuotesFromEntries, saveSentQuotes, SentQuotesOverlay, } from './doc-sent-quotes.js';
import { docStyles } from './styles-doc.js';
import { readDocView, writeDocView } from './view-state.js';
export async function base64ToBlobUrl(base64, mime) {
    try {
        if (typeof fetch === 'function') {
            const res = await fetch(`data:${mime};base64,${base64}`);
            const blob = await res.blob();
            return URL.createObjectURL(blob);
        }
    }
    catch { /* Fall back to atob in environments where fetch(data:) is unsupported. */ }
    const raw = atob(base64);
    const bytes = new Uint8Array(raw.length);
    for (let i = 0; i < raw.length; i++)
        bytes[i] = raw.charCodeAt(i);
    return URL.createObjectURL(new Blob([bytes], { type: mime }));
}
function download({ filename, html, mime, base64 }) {
    const trigger = (href) => {
        const link = document.createElement('a');
        link.download = filename;
        link.href = href;
        link.click();
        setTimeout(() => URL.revokeObjectURL(href), 30000);
    };
    if (base64) {
        void base64ToBlobUrl(base64, mime ?? 'application/octet-stream').then(trigger);
    }
    else {
        trigger(URL.createObjectURL(new Blob([html], { type: mime ?? 'text/html;charset=utf-8' })));
    }
}
export function DocCanvas(props) {
    return _jsx(Workspace, { ...props }, props.work.id);
}
/** The words of one body, for a review preview that shows text rather than markup. */
function plainTextOf(body) {
    // A kept fragment has no runs to join, so its markup is shown as-is; the
    // preview is a sanity check, not a renderer.
    if (body.kind === 'html')
        return body.html;
    return leaves(body).map(leafText).join(' ');
}
/**
 * Whether a document holds nothing a reader would miss — the test for
 * "write, don't append". A picture counts as content even with an empty
 * caption, and so does a kept fragment: replacing the body would drop both.
 */
function isBlank(doc) {
    return doc.blocks.every(block => block.kind !== 'image' && block.kind !== 'html'
        && leaves(block).every(leaf => leafText(leaf).trim().length === 0));
}
/** The words of one block, trimmed, for comparing an answer with what is stored. */
function textOf(body) {
    // A kept fragment has no runs; its markup is its content, and comparing the
    // HTML is what distinguishes one fragment from another.
    if (body.kind === 'html')
        return String(body.html ?? '').trim();
    return leaves(body)
        .map(leaf => leafText(leaf).trim()).join('|');
}
/**
 * Whether these bodies already sit in the document.
 *
 * This is what stops a reopened document from writing the same answer again: a
 * conversation is read whole, so yesterday's reply is always in the window.
 * @param doc - the stored document.
 * @param bodies - the blocks the answer would write.
 * @param replace - compare the whole body when it would be replaced, else its tail.
 */
function alreadyLanded(doc, bodies, replace) {
    if (bodies.length === 0 || doc.blocks.length < bodies.length)
        return false;
    if (replace && doc.blocks.length !== bodies.length)
        return false;
    const tail = doc.blocks.slice(-bodies.length);
    return tail.every((block, index) => block.kind === bodies[index].kind && textOf(block) === textOf(bodies[index]));
}
/** Locate the visible input card framing the composer field so references sit flush above it. */
function findComposer(stage) {
    const native = stage.querySelector('.ms-doc-chat-native') ?? stage;
    const field = native.querySelector('[contenteditable="true"], textarea');
    if (!field)
        return undefined;
    const stageBox = stage.getBoundingClientRect();
    const fieldBox = field.getBoundingClientRect();
    if (stageBox.height <= 0 || fieldBox.height <= 0)
        return undefined;
    let current = field;
    let best = field;
    while (current && current !== native && native.contains(current)) {
        const rect = current.getBoundingClientRect();
        const topGap = fieldBox.top - rect.top;
        if (rect.height > 0 && topGap >= 0 && topGap <= 36 && rect.height < stageBox.height * 0.55) {
            best = current;
            const style = getComputedStyle(current);
            const hasFrame = Number.parseFloat(style.borderTopWidth) > 0
                || (style.boxShadow !== 'none' && style.boxShadow !== '');
            if (hasFrame && Number.parseFloat(style.borderTopLeftRadius) >= 8) {
                return current;
            }
        }
        else if (topGap > 36) {
            break;
        }
        current = current.parentElement;
    }
    return best;
}
/** Slice entries that arrived after a snapshot, even when the mirror is a fixed-size sliding window. */
function newEntriesSince(entries, cursor) {
    if (cursor.lastEntry !== undefined) {
        const idx = entries.lastIndexOf(cursor.lastEntry);
        if (idx >= 0)
            return entries.slice(idx + 1);
    }
    if (cursor.lastSeq !== undefined) {
        const idx = entries.findIndex(entry => typeof entry.event.seq === 'number' && entry.event.seq > cursor.lastSeq);
        if (idx >= 0)
            return entries.slice(idx);
        return [];
    }
    return entries.slice(cursor.fallbackCount);
}
function Workspace({ api, work, onBack, onWork, zh, beforeLeave, renderChat }) {
    const t = useCallback((cn, en) => zh ? cn : en, [zh]);
    const id = work.id;
    const [, redraw] = useReducer(n => n + 1, 0);
    const [draft, setDraft] = useState();
    const [attempt, retry] = useReducer(n => n + 1, 0);
    const [notice, setNotice] = useState('');
    const [view, setView] = useState(readDocView);
    const [pane, setPane] = useState('read');
    const [pdfPreview, setPdfPreview] = useState();
    const [pptxPreview, setPptxPreview] = useState();
    const [activeSlideIdx, setActiveSlideIdx] = useState(0);
    const pdfPreviewRef = useRef(pdfPreview);
    pdfPreviewRef.current = pdfPreview;
    const pptxPreviewRef = useRef(pptxPreview);
    pptxPreviewRef.current = pptxPreview;
    const pptxPreviewPaneRef = useRef(null);
    useEffect(() => () => {
        if (pdfPreviewRef.current?.url)
            URL.revokeObjectURL(pdfPreviewRef.current.url);
        pptxPreviewRef.current?.slides?.forEach(s => URL.revokeObjectURL(s.url));
        if (pptxPreviewRef.current?.pdfUrl)
            URL.revokeObjectURL(pptxPreviewRef.current.pdfUrl);
    }, []);
    useEffect(() => {
        if (pane === 'paged' && draft?.current.format === 'pptx' && pptxPreview?.status === 'ready' && pptxPreview.mode === 'images') {
            pptxPreviewPaneRef.current?.focus({ preventScroll: true });
        }
    }, [pane, draft?.current.format, pptxPreview?.status, pptxPreview?.mode]);
    const [pickMode, setPickMode] = useState(false);
    const [layoutIssues, setLayoutIssues] = useState([]);
    const [runtimeError, setRuntimeError] = useState('');
    const [title, setTitle] = useState();
    const [versions, setVersions] = useState([]);
    const [snapshot, setSnapshot] = useState();
    const [busy, setBusy] = useState(false);
    const [ranges, setRanges] = useState([]);
    const [images, setImages] = useState([]);
    const [sentQuotes, setSentQuotes] = useState(() => loadSentQuotes(work.sessionId));
    useEffect(() => {
        setSentQuotes(loadSentQuotes(work.sessionId));
    }, [work.sessionId]);
    const [patch, setPatch] = useState();
    const [context, setContext] = useState();
    const [expired, setExpired] = useState(false);
    const [undoAt, setUndoAt] = useState();
    /**
     * An answer the document did not take automatically, with the reason.
     * `take` is present when the words can still be written, which is what makes
     * the banner a one-click path instead of lost text.
     */
    const [pending, setPending] = useState();
    const docRootRef = useRef(null);
    const dragSplitRef = useRef(undefined);
    const reader = useRef(null);
    const interactiveReader = useRef(null);
    const chatStage = useRef(null);
    const [refsDock, setRefsDock] = useState();
    /** Turns whose selection context is prepared, keyed by request id. */
    const turns = useRef(new Map());
    /** Data URLs for quoted inline images inside `kind: 'html'` blocks, keyed by `refId`. */
    const inlineImageUrls = useRef(new Map());
    /** Image refIds already attached to the native chat composer in this quote batch. */
    const attachedImageIds = useRef(new Set());
    /** Highest revision synced or in-flight via live tool/result or turn/end. */
    const lastSyncedRev = useRef(0);
    /** Visual object kinds (`table`, `card`, `grid`, `svg`, ...) for quoted ranges, keyed by `rangeId`. */
    const anchorKinds = useRef(new Map());
    /** Pending selection scope waiting for the next user turn in the native chat. */
    const pendingScope = useRef();
    const history = useRef(null);
    const lock = useRef(false);
    /** The live draft, so a subscription callback never reads a stale render. */
    const live = useRef(undefined);
    const proposed = useMemo(() => {
        if (!patch)
            return;
        if ('kind' in patch.proposal && patch.proposal.kind === 'document') {
            try {
                return parseHtml(patch.proposal.html);
            }
            catch {
                return [];
            }
        }
        if ('mode' in patch.proposal && patch.proposal.mode === 'regenerate') {
            try {
                return parseHtml(patch.proposal.html);
            }
            catch {
                return [];
            }
        }
        return undefined;
    }, [patch]);
    useEffect(() => {
        if (!undoAt)
            return;
        const timer = setTimeout(() => setUndoAt(undefined), 5000);
        return () => clearTimeout(timer);
    }, [undoAt]);
    const hasRefs = ranges.length > 0 || images.length > 0;
    useLayoutEffect(() => {
        if (!hasRefs) {
            setRefsDock(undefined);
            return;
        }
        const stage = chatStage.current;
        if (!stage)
            return;
        const native = stage.querySelector('.ms-doc-chat-native');
        let tracked;
        let raf;
        const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(() => scheduleMeasure()) : undefined;
        const measure = () => {
            const composer = (tracked && tracked.isConnected && stage.contains(tracked)) ? tracked : findComposer(stage);
            if (!composer) {
                setRefsDock(undefined);
                return;
            }
            if (composer !== tracked) {
                if (tracked)
                    ro?.unobserve(tracked);
                tracked = composer;
                ro?.observe(composer);
                // Once the composer is found and tracked by ResizeObserver, disconnect MutationObserver
                // so streaming message DOM insertions never trigger layout reads.
                mo?.disconnect();
            }
            const stageRect = stage.getBoundingClientRect();
            const compRect = composer.getBoundingClientRect();
            if (stageRect.height <= 0 || compRect.height <= 0) {
                setRefsDock(undefined);
                return;
            }
            const bottom = Math.max(0, Math.round(stageRect.bottom - compRect.top)) + 6;
            const left = Math.max(8, Math.round(compRect.left - stageRect.left));
            const right = Math.max(8, Math.round(stageRect.right - compRect.right));
            setRefsDock(prev => (prev && prev.bottom === bottom && prev.left === left && prev.right === right)
                ? prev : { bottom, left, right });
        };
        const scheduleMeasure = () => {
            if (raf !== undefined)
                return;
            raf = requestAnimationFrame(() => {
                raf = undefined;
                measure();
            });
        };
        const mo = typeof MutationObserver === 'function' ? new MutationObserver(() => scheduleMeasure()) : undefined;
        measure();
        ro?.observe(stage);
        if (native)
            ro?.observe(native);
        if (!tracked)
            mo?.observe(stage, { childList: true, subtree: true });
        window.addEventListener('resize', scheduleMeasure);
        scheduleMeasure();
        return () => {
            if (raf !== undefined)
                cancelAnimationFrame(raf);
            window.removeEventListener('resize', scheduleMeasure);
            ro?.disconnect();
            mo?.disconnect();
        };
    }, [hasRefs, view.split]);
    const updateLayoutIssues = useCallback((next) => {
        setLayoutIssues(prev => (prev.length === next.length && prev.every((v, i) => v.blockId === next[i]?.blockId && v.message === next[i]?.message)) ? prev : next);
    }, []);
    const fail = useCallback((error) => {
        const reason = error instanceof Error ? error.message : String(error);
        setNotice(reason.includes('stale') ? (zh ? '原文已变化，请重新核对' : 'The original has changed')
            : reason.includes('too-large') ? (zh ? '超出大小限制，请拆分文档或压缩图片' : 'Too large. Split the document or compress images.')
                : reason.includes('missing') ? (zh ? '文档或段落已删除' : 'Document or paragraph missing')
                    : reason.includes('invalid') ? (zh ? '内容无效，请重新检查' : 'Invalid content')
                        : (zh ? '操作失败，请重试' : 'Operation failed. Please retry.'));
    }, [zh]);
    useEffect(() => {
        let alive = true;
        setNotice('');
        api.readDoc(id).then(doc => {
            if (alive) {
                setDraft(new DocDraft(doc, api, redraw));
                if (doc.rawHtml !== undefined)
                    setPane('interactive');
            }
        }, err => { if (alive)
            fail(err); });
        return () => { alive = false; };
    }, [api, id, attempt, fail]);
    live.current = draft;
    const hasInteractive = draft?.current.rawHtml !== undefined;
    const currentRevision = draft?.current.revision;
    useEffect(() => {
        if (!hasInteractive && pane === 'interactive')
            setPane('read');
    }, [hasInteractive, pane]);
    useEffect(() => {
        setRuntimeError('');
    }, [currentRevision]);
    useEffect(() => { writeDocView(view); }, [view]);
    useEffect(() => {
        if (draft === undefined)
            return;
        let alive = true;
        const refresh = async () => {
            if (draft.dirty || lock.current)
                return;
            const res = await api.readDoc(id, draft.saved.revision);
            if ('unchanged' in res && res.unchanged)
                return;
            const latest = res;
            if (alive && !draft.dirty && !lock.current && latest.revision > draft.saved.revision) {
                draft.undo.length = draft.redo.length = 0;
                draft.reset(latest);
            }
        };
        const focus = () => { void refresh().catch(fail); };
        const protect = (event) => {
            if (draft.dirty || lock.current) {
                event.preventDefault();
                event.returnValue = true;
            }
        };
        window.addEventListener('focus', focus);
        window.addEventListener('beforeunload', protect);
        return () => {
            alive = false;
            window.removeEventListener('focus', focus);
            window.removeEventListener('beforeunload', protect);
            if (draft.dirty)
                void draft.flush().catch(() => { });
        };
    }, [api, draft, fail, id]);
    const flush = useCallback(async () => {
        const current = live.current;
        if (current === undefined)
            throw new Error('missing');
        return current.flush();
    }, []);
    /**
     * A write arrives in the native conversation, not in a request this component
     * issued: the model answers, and its answer — a `提出文档编辑` call, a fenced
     * fallback, or plain prose — lands in the session window.
     *
     * A tool call is unambiguous: the model was asked to write and said what to
     * write, so its result is committed to the body and the version history plus a
     * one-click undo is the safety net rather than a review step.
     *
     * Prose is ambiguous, because a question and a draft read the same. It is
     * written on its own only where nothing can be overwritten — the first draft
     * into an empty document — and offered as one click everywhere else. Anything
     * that cannot be located safely (a local rewrite with no anchor in this window,
     * a proposal the document has moved past, a full rewrite offered for one
     * passage) becomes a card instead of a write.
     *
     * The subscription is created once per session and reads everything else
     * through refs, so it can never resubscribe on its own output.
     */
    const seenWrites = useRef(new Set());
    /** Consecutive auto-repair prompts sent for invalid HTML proposals (bounded to prevent loops). */
    const repairCount = useRef(0);
    /** Re-run the scan when the document stops being dirty, so a held-back answer lands. */
    const scanWrites = useRef(() => { });
    const hasDraft = draft !== undefined;
    const mirrorPort = api.mirror;
    useEffect(() => {
        const port = mirrorPort;
        const sessionId = work.sessionId;
        if (!port || !sessionId || !hasDraft)
            return;
        let alive = true;
        /**
         * Put a write in front of the reader as a card, for the cases where writing
         * it silently would be wrong.
         *
         * A local rewrite is applicable only when this window opened the selection
         * it names: without that anchor there is no passage to replace. A stale
         * whole-document proposal is shown against the revision it was written for,
         * so the canvas marks it expired and offers only the copy action — the text
         * is not lost, and nobody's newer words are replaced.
         */
        const review = async (proposal, current) => {
            const known = proposal.requestId ? turns.current.get(proposal.requestId) : undefined;
            if (known !== undefined) {
                setPatch({ turn: known, proposal, opId: docId() });
                setExpired(false);
                return;
            }
            if (!('kind' in proposal) || proposal.kind !== 'document' || !work.sessionId) {
                setNotice(t('这条局部改动没有对应的选区，请选中文字后再说一次。', 'That rewrite has no selection to land on. Select the text and ask again.'));
                return;
            }
            const outdated = proposal.baseDocRevision !== current.revision;
            // A current proposal is re-pinned to the words on screen; an outdated one
            // keeps the revision it named, which is what makes the card read as expired.
            const turn = {
                workId: id, sessionId: work.sessionId, requestId: proposal.requestId,
                scope: {
                    mode: 'document', epoch: current.epoch,
                    baseDocRevision: outdated ? proposal.baseDocRevision : current.revision,
                },
            };
            if (!outdated) {
                try {
                    await api.prepareDocTurn(turn);
                }
                catch {
                    setNotice(t('这条建议已经过期，请重新提问。', 'That suggestion has expired. Please ask again.'));
                    return;
                }
            }
            if (!alive)
                return;
            turns.current.set(turn.requestId, turn);
            setPatch({ turn, proposal, opId: docId() });
            setExpired(outdated);
        };
        /** Commit bodies and re-point the draft at the new revision. */
        const commit = (result) => {
            if (result.status === 'stale') {
                setNotice(t('正文已改动，这条回答没有写入。', 'The document changed, so this answer was not written.'));
                return false;
            }
            if (result.status !== 'accepted' && result.status !== 'unchanged') {
                setNotice(t('回答未能写入正文。', 'The answer could not be written into the document.'));
                return false;
            }
            const next = committed(result);
            const liveDraft = live.current;
            if (liveDraft === undefined)
                return true;
            liveDraft.remember(next);
            liveDraft.reset(next);
            if (result.status === 'accepted') {
                setUndoAt(next.revision);
                setNotice(t('已写入正文', 'Written into the document'));
            }
            return true;
        };
        /**
         * Offer an answer the document did not take on its own.
         *
         * The words are not lost: the banner keeps them and offers both writing them
         * in and copying them out, so the reader decides instead of the heuristic.
         */
        const offerAnswer = (text, opId, note) => {
            setPending({
                text,
                note,
                take: () => {
                    const liveDraft = live.current;
                    if (liveDraft === undefined)
                        return;
                    const bodies = markdownToBodies(text);
                    if (bodies.length === 0)
                        return;
                    // Read the revision after flushing: the reader may have typed since the
                    // banner appeared, and writing against the old revision would be refused.
                    void (async () => {
                        const saved = await liveDraft.flush();
                        if (commit(await api.writeDocBodies(id, opId, saved.revision, bodies, isBlank(saved))))
                            setPending(undefined);
                    })().catch(fail);
                },
            });
        };
        /** Apply a local rewrite this window anchored itself. */
        const applyRanges = async (proposal, current) => {
            // The op key comes from the turn, so the same rewrite offered again after a
            // remount returns the first receipt instead of editing twice.
            const opId = `rng_${proposal.requestId.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 120)}`;
            const result = await api.applyDocPatch(id, opId, proposal.requestId, proposal);
            if (result.status === 'accepted' || result.status === 'unchanged') {
                commit(result);
                return;
            }
            if (result.status === 'invalid' && repairCount.current < 2) {
                // Multi-element HTML block (e.g. a 3-card grid or table) refused plain-text
                // splicing to avoid hollowing out empty cards; ask the agent to use kind="blocks".
                repairCount.current += 1;
                setNotice(t('该引用跨越多个 HTML 元素，已自动反馈给写作助手改用区块 HTML 替换…', 'This quote spans multiple HTML elements; asking assistant to use block HTML update…'));
                const turn = turns.current.get(proposal.requestId);
                const targetIds = turn?.scope.mode === 'ranges'
                    ? [...new Set(turn.scope.selection.ranges.map(r => `${r.blockId} (v${r.baseRevision})`))].join('、')
                    : '';
                const reason = `【HTML 预校验未通过，未写入文档】被引用的区块（${targetIds}）包含多个子元素（如多张卡片或表格），不能用 kind="ranges" 做纯文本替换，否则会清空内部卡片留下空框导致跑版。请改用 kind="blocks" 提交该区块更新后的完整 HTML！`;
                await port.prompt(sessionId, reason, docId()).catch(fail);
                return;
            }
            // The words it targeted changed under it. Keep it reviewable.
            await review(proposal, current);
        };
        let syncing;
        const syncFromStore = async (expectedRevision) => {
            const liveNow = live.current;
            if (expectedRevision !== undefined && liveNow && expectedRevision <= Math.max(liveNow.current.revision, lastSyncedRev.current)) {
                return false;
            }
            if (syncing)
                return syncing;
            const task = (async () => {
                const knownRev = live.current?.current.revision;
                const res = knownRev !== undefined && knownRev > 0
                    ? await api.readDoc(id, knownRev)
                    : await api.readDoc(id);
                if ('unchanged' in res && res.unchanged) {
                    lastSyncedRev.current = Math.max(lastSyncedRev.current, res.revision);
                    return false;
                }
                const latest = res;
                const liveDraft = live.current;
                if (liveDraft && (latest.revision !== liveDraft.current.revision || latest.updatedAt !== liveDraft.current.updatedAt)) {
                    lastSyncedRev.current = Math.max(lastSyncedRev.current, latest.revision);
                    liveDraft.remember(latest);
                    liveDraft.reset(latest);
                    attachedImageIds.current.clear();
                    setRanges([]);
                    setImages([]);
                    setContext(undefined);
                    setPatch(undefined);
                    setPending(undefined);
                    if (liveDraft.undo.length)
                        setUndoAt(latest.revision);
                    return true;
                }
                return false;
            })();
            syncing = task;
            try {
                return await task;
            }
            finally {
                if (syncing === task)
                    syncing = undefined;
            }
        };
        const write = async (found, opId, current) => {
            if (found.kind === 'applied') {
                await syncFromStore(found.revision);
                return;
            }
            if (found.kind === 'proposal') {
                if (found.applied === true) {
                    // The host tool already validated and committed this edit atomically in DocStore.
                    await syncFromStore(found.revision);
                    return;
                }
                if ('mode' in found.proposal) {
                    // Always check whether the host already committed this tool edit first
                    // (even when `tool/result` omitted `data.meta.applied === true`).
                    if (await syncFromStore())
                        return;
                    // Fallback when a host without DocStore-backed tool execution returns a mode proposal.
                    if (found.proposal.mode === 'regenerate') {
                        const checked = validateDocHtml(found.proposal.html);
                        if (!checked.ok) {
                            if (repairCount.current < 2) {
                                repairCount.current += 1;
                                await port.prompt(sessionId, checked.reason, docId()).catch(fail);
                            }
                            return;
                        }
                        const bodies = parseHtml(found.proposal.html);
                        if (bodies.length > 0 && !alreadyLanded(current, bodies, true)) {
                            commit(await api.writeDocBodies(id, opId, current.revision, bodies, true));
                        }
                    }
                    return;
                }
                // A tool call is not ambiguous: the model was asked to write and said
                // what to write, so it lands with the version history as the safety net.
                if (found.proposal.kind === 'blocks') {
                    const turn = turns.current.get(found.proposal.requestId);
                    if (turn?.scope.mode === 'ranges') {
                        const allowed = new Set([
                            ...turn.scope.selection.ranges.map(r => r.blockId),
                            ...turn.scope.selection.images.map(i => i.blockId),
                        ]);
                        const outside = found.proposal.blocks.filter(item => !allowed.has(item.blockId));
                        if (outside.length > 0) {
                            if (repairCount.current < 2) {
                                repairCount.current += 1;
                                setNotice(t('仅允许修改引用的区块，已自动反馈给写作助手修正…', 'Only quoted blocks may be edited; asking assistant to narrow the patch…'));
                                const allowedList = [...allowed].join('、');
                                await port.prompt(sessionId, `【仅限局部修改，未写入文档】本次只允许修改用户引用的区块（${allowedList}），请勿改动未引用的区块（${outside.map(o => o.blockId).join('、')}）。请仅提交被引用区块的 kind="blocks" 更新。`, docId()).catch(fail);
                            }
                            return;
                        }
                    }
                    const changes = [];
                    for (const item of found.proposal.blocks) {
                        const checked = validateDocHtml(item.html);
                        if (!checked.ok) {
                            if (repairCount.current < 2) {
                                repairCount.current += 1;
                                setNotice(t('区块 HTML 预校验未通过，已自动反馈给写作助手修复…', 'Block HTML pre-check failed; sent back to assistant to fix…'));
                                await port.prompt(sessionId, `块 ${item.blockId} 校验失败：\n${checked.reason}`, docId()).catch(fail);
                            }
                            return;
                        }
                        const parsed = parseHtml(item.html);
                        const body = parsed.length === 1
                            ? parsed[0]
                            : validateBody({ kind: 'html', html: sanitizeFragment(item.html) });
                        changes.push({ blockId: item.blockId, baseRevision: item.baseRevision, body });
                    }
                    repairCount.current = 0;
                    commit(await api.saveDocBlocks(id, {
                        opId,
                        epoch: current.epoch,
                        baseDocRevision: current.revision,
                        changes,
                    }));
                    return;
                }
                if (found.proposal.kind === 'ranges') {
                    const htmlEdit = found.proposal.edits.find(edit => /<\/?(?:span|div|p|section|table|strong|em|mark|style|svg|h[1-6]|ul|ol|li|blockquote|pre|code)\b[^>]*>/i.test(edit.replacementText));
                    if (htmlEdit !== undefined) {
                        if (repairCount.current < 2) {
                            repairCount.current += 1;
                            setNotice(t('检测到局部改写包含 HTML 标签，已自动反馈给写作助手改用区块更新…', 'HTML tags detected in plain-text range edit; asking assistant to use block update…'));
                            const reason = `【HTML 预校验未通过，未写入文档】kind="ranges" 的 replacementText 仅支持纯文本，不能包含 HTML 标签（检测到：${htmlEdit.replacementText.slice(0, 80)}）。请改用 kind="blocks" 仅替换目标区块的 HTML，以免丢失文档其余内容。`;
                            await port.prompt(sessionId, reason, docId()).catch(fail);
                        }
                        return;
                    }
                    repairCount.current = 0;
                    if (turns.current.has(found.proposal.requestId))
                        await applyRanges(found.proposal, current);
                    else
                        await review(found.proposal, current);
                    return;
                }
                const checked = validateDocHtml(found.proposal.html);
                if (!checked.ok) {
                    if (repairCount.current < 2) {
                        repairCount.current += 1;
                        setNotice(t('HTML 预校验未通过，已自动反馈给写作助手修复…', 'HTML pre-check failed; sent back to the assistant to fix…'));
                        await port.prompt(sessionId, checked.reason, docId()).catch(fail);
                    }
                    else {
                        setNotice(t('HTML 多次预校验未通过，请让助手简化或重写', 'HTML failed validation repeatedly. Ask the assistant to simplify or rewrite.'));
                    }
                    return;
                }
                repairCount.current = 0;
                const bodies = parseHtml(found.proposal.html);
                if (bodies.length === 0 || alreadyLanded(current, bodies, true))
                    return;
                if (found.proposal.baseDocRevision !== current.revision) {
                    // Written against words that have since changed: never replace blind.
                    await review(found.proposal, current);
                    return;
                }
                // A replacement drops every block it does not name, so a document holding
                // pictures the answer did not reproduce must not be replaced silently.
                if (current.blocks.some(block => block.kind === 'image')) {
                    await review(found.proposal, current);
                    return;
                }
                commit(await api.writeDocBodies(id, opId, current.revision, bodies, true));
                return;
            }
            // Always check whether the host already updated the document during this turn
            // (e.g. via `matrix_studio_edit_docx` or another tool) before treating prose as a draft.
            if (await syncFromStore())
                return;
            // Word (.docx) & PPT (.pptx) documents are updated directly via their host tools;
            // never show a manual "写入正文" confirmation banner for the closing summary prose.
            if (current.format === 'docx' || current.format === 'pptx')
                return;
            // Prose is the ambiguous case: a question and a draft read the same. So it
            // is written on its own only where there is nothing to overwrite — the
            // first draft into an empty document. Anything else is one click away,
            // because replacing words the user wrote is not a guess worth taking.
            const bodies = markdownToBodies(found.text);
            if (bodies.length === 0)
                return;
            if (alreadyLanded(current, bodies, isBlank(current)))
                return;
            if (!isBlank(current)) {
                offerAnswer(found.text, opId, t('这条回答留在对话里。要写进正文就点「写入正文」。', 'This answer stayed in the chat. Use “Write into the document” to keep it.'));
                return;
            }
            commit(await api.writeDocBodies(id, opId, current.revision, bodies, true));
        };
        let lastEntriesLen = 0;
        let lastTailSeq;
        let lastTailEntry;
        const callNames = new Map();
        const read = () => {
            const current = live.current;
            if (!alive || lock.current || current === undefined)
                return;
            const entries = port.window(sessionId)?.entries ?? [];
            const tailEntry = entries.length > 0 ? entries[entries.length - 1] : undefined;
            const tailSeq = tailEntry?.event.seq;
            let isReset = entries.length < lastEntriesLen;
            let startIdx = isReset ? 0 : lastEntriesLen;
            if (lastEntriesLen > 0 && entries.length > 0) {
                if (lastTailSeq !== undefined) {
                    let foundIdx = -1;
                    for (let i = entries.length - 1; i >= 0; i--) {
                        if (entries[i]?.event.seq === lastTailSeq) {
                            foundIdx = i;
                            break;
                        }
                    }
                    if (foundIdx >= 0) {
                        isReset = false;
                        startIdx = foundIdx + 1;
                    }
                    else {
                        isReset = true;
                        startIdx = 0;
                    }
                }
                else if (lastTailEntry !== undefined) {
                    const foundIdx = entries.lastIndexOf(lastTailEntry);
                    if (foundIdx >= 0) {
                        isReset = false;
                        startIdx = foundIdx + 1;
                    }
                    else {
                        isReset = true;
                        startIdx = 0;
                    }
                }
            }
            if (isReset)
                callNames.clear();
            let hasUserOrTurnStart = isReset || lastEntriesLen === 0;
            let hasToolResult = isReset || lastEntriesLen === 0;
            let hasTurnOrMessageEnd = isReset || lastEntriesLen === 0;
            if (entries.length === lastEntriesLen && tailSeq === lastTailSeq && tailEntry === lastTailEntry && lastEntriesLen > 0) {
                // Explicit rescan (e.g. after document settled from dirty -> clean): allow write check only.
                hasTurnOrMessageEnd = true;
            }
            else {
                for (let i = startIdx; i < entries.length; i++) {
                    const ev = entries[i]?.event;
                    if (!ev)
                        continue;
                    if (ev.sessionId !== undefined && ev.sessionId !== sessionId)
                        continue;
                    const type = ev.type;
                    if (type === 'tool/call') {
                        const data = ev.data;
                        const name = data?.toolName ?? data?.name;
                        if (typeof data?.callId === 'string' && typeof name === 'string')
                            callNames.set(data.callId, name);
                    }
                    else if (type === 'user/message' || type === 'turn/start') {
                        hasUserOrTurnStart = true;
                    }
                    else if (type === 'tool/result') {
                        hasToolResult = true;
                        hasTurnOrMessageEnd = true;
                    }
                    else if (type === 'turn/end' || type === 'assistant/message') {
                        hasTurnOrMessageEnd = true;
                    }
                }
                lastEntriesLen = entries.length;
                lastTailSeq = tailSeq;
                lastTailEntry = tailEntry;
                // Pure streaming text delta: O(1) fast return without rescanning history.
                if (!hasUserOrTurnStart && !hasToolResult && !hasTurnOrMessageEnd)
                    return;
            }
            if (hasUserOrTurnStart && entries.length > 0) {
                const recovered = recoverSentQuotesFromEntries(entries, sessionId);
                if (recovered.length > 0) {
                    setSentQuotes(prev => {
                        const merged = mergeSentQuotes(prev, recovered);
                        if (merged.length === prev.length)
                            return prev;
                        saveSentQuotes(sessionId, merged);
                        return merged;
                    });
                }
            }
            if (hasUserOrTurnStart && pendingScope.current && !pendingScope.current.consumed) {
                const fresh = newEntriesSince(entries, pendingScope.current.cursor);
                const started = fresh.some(entry => entry.event.type === 'turn/start' || entry.event.type === 'user/message');
                if (started) {
                    const scope = pendingScope.current;
                    scope.consumed = true;
                    if (scope.items.length > 0) {
                        const recordId = docId();
                        scope.recordId = recordId;
                        const { messageId, messageText } = extractUserMessageMeta(fresh, 0);
                        setSentQuotes(prev => {
                            const next = [...prev, { id: recordId, messageId, messageText, items: scope.items }];
                            saveSentQuotes(sessionId, next);
                            return next;
                        });
                    }
                    attachedImageIds.current.clear();
                    setRanges([]);
                    setImages([]);
                    setContext(undefined);
                }
            }
            else if (hasUserOrTurnStart && pendingScope.current?.consumed && pendingScope.current.recordId) {
                const fresh = newEntriesSince(entries, pendingScope.current.cursor);
                const { messageId, messageText } = extractUserMessageMeta(fresh, 0);
                if (messageText || messageId) {
                    const recordId = pendingScope.current.recordId;
                    setSentQuotes(prev => {
                        const target = prev.find(item => item.id === recordId);
                        if (!target || (target.messageText === messageText && target.messageId === messageId))
                            return prev;
                        const next = prev.map(item => item.id === recordId ? { ...item, messageId: messageId ?? item.messageId, messageText: messageText || item.messageText } : item);
                        saveSentQuotes(sessionId, next);
                        return next;
                    });
                }
            }
            // Immediately sync live tool commits (e.g. `matrix_studio_edit_pptx` / `matrix_studio_edit_docx` / `matrix_studio_edit_doc`)
            // as soon as their `tool/result` arrives, without waiting for `turn/end`.
            if (hasToolResult && !current.dirty) {
                let liveKey;
                const isEditToolName = (n) => n === 'matrix_studio_edit_doc' || n === 'matrix_studio_edit_docx' || n === 'matrix_studio_edit_pptx' || n === '提出文档编辑';
                const metaFrom = (raw) => {
                    if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
                        return raw;
                    }
                    return undefined;
                };
                for (let i = entries.length - 1; i >= 0; i--) {
                    const ev = entries[i]?.event;
                    if (!ev)
                        continue;
                    if (ev.sessionId !== undefined && ev.sessionId !== sessionId)
                        continue;
                    if (ev.type === 'tool/result') {
                        const data = ev.data;
                        if (data?.error !== undefined || data?.isError === true || data?.ok === false || data?.success === false)
                            continue;
                        const meta = metaFrom(data?.meta) ?? metaFrom(data?.result) ?? metaFrom(data?.message?.result);
                        if (meta?.applied === true && typeof meta.revision === 'number' && meta.revision > current.current.revision
                            && (meta.workId === undefined || meta.workId === id)) {
                            liveKey = `live-applied:${meta.revision}`;
                            break;
                        }
                        const callId = typeof data?.message?.toolCallId === 'string' ? data.message.toolCallId
                            : typeof data?.message?.source?.callId === 'string' ? data.message.source.callId
                                : typeof data?.source?.callId === 'string' ? data.source.callId
                                    : typeof data?.callId === 'string' ? data.callId : undefined;
                        const name = data?.source?.toolName ?? data?.message?.source?.toolName ?? data?.toolName ?? data?.message?.name ?? data?.message?.toolName
                            ?? (callId ? callNames.get(callId) : undefined);
                        if (isEditToolName(name)) {
                            liveKey = `live-tool-result:${typeof ev.seq === 'number' ? ev.seq : i}`;
                            break;
                        }
                    }
                }
                if (liveKey && !seenWrites.current.has(liveKey)) {
                    const keyToRecord = liveKey;
                    const revMatch = /^live-applied:(\d+)$/.exec(keyToRecord);
                    const targetRev = revMatch ? Number.parseInt(revMatch[1], 10) : undefined;
                    if (targetRev !== undefined)
                        lastSyncedRev.current = Math.max(lastSyncedRev.current, targetRev);
                    void syncFromStore().then(() => {
                        seenWrites.current.add(keyToRecord);
                    }).catch(fail);
                }
            }
            if (!hasTurnOrMessageEnd)
                return;
            const found = latestWrite(entries, sessionId);
            if (found === undefined || seenWrites.current.has(found.key))
                return;
            // A dirty document means the user is typing: writing under them would move
            // the caret and lose the words they are in the middle of. The scan runs
            // again once the document settles.
            if (current.dirty)
                return;
            seenWrites.current.add(found.key);
            const parsedScope = lastTurnScope(entries, sessionId);
            const turnScope = parsedScope !== 'document'
                ? parsedScope
                : found.kind === 'proposal'
                    ? ((found.proposal.requestId ? turns.current.get(found.proposal.requestId)?.scope.mode : undefined)
                        ?? ('mode' in found.proposal
                            ? (found.proposal.mode === 'replace' ? 'ranges' : 'document')
                            : (found.proposal.kind === 'ranges' ? 'ranges' : 'document')))
                    : (pendingScope.current?.consumed ? pendingScope.current.mode : 'document');
            pendingScope.current = undefined;
            // A turn that only asked about a picture was told to answer, not to write.
            if (turnScope === 'ask')
                return;
            const opId = `ans_${found.key.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 120)}`;
            if (found.kind === 'applied') {
                void write(found, opId, current.current).catch(fail);
                return;
            }
            if (turnScope === 'ranges' && found.kind === 'answer') {
                // First check if the host already committed an update during this turn
                // (e.g. via `matrix_studio_edit_docx` or `matrix_studio_edit_doc`). If so,
                // refresh silently with no confirmation banner; the prose is just a summary.
                void (async () => {
                    if (await syncFromStore())
                        return;
                    if (current.current.format === 'docx' || current.current.format === 'pptx')
                        return;
                    offerAnswer(found.text, opId, t('这条回答没有指明要改哪一段。可以放进正文，或选中文字再说一次。', 'That answer did not name a passage. Keep it in the document, or select the text and ask again.'));
                })().catch(fail);
                return;
            }
            if (turnScope === 'ranges' && found.kind === 'proposal' && !found.applied && 'kind' in found.proposal && found.proposal.kind === 'document') {
                // Never allow a quoted-block turn to overwrite the entire document.
                if (repairCount.current < 2) {
                    repairCount.current += 1;
                    setNotice(t('引用局部内容时不允许重写全文，已自动反馈给写作助手改用局部区块更新…', 'Full-document rewrite blocked for a quoted selection; asking assistant to use block update…'));
                    const known = turns.current.get(found.proposal.requestId);
                    const targets = known?.scope.mode === 'ranges'
                        ? [...new Set(known.scope.selection.ranges.map(r => `${r.blockId} (baseRevision: ${r.baseRevision})`))].join('、')
                        : '';
                    const hint = targets ? `（目标区块：${targets}）` : '';
                    void port.prompt(sessionId, `【仅限局部修改，已拦截整篇重写】用户只引用了指定区块${hint}，不应使用 kind="document" 重写全文。请改用 kind="blocks" 仅替换被引用的区块 HTML（其余文档内容保持不变），然后重新调用 matrix_studio_edit_doc！`, docId()).catch(fail);
                }
                return;
            }
            void write(found, opId, current.current).catch(fail);
        };
        const stop = port.subscribe(sessionId, read);
        scanWrites.current = read;
        read();
        return () => { alive = false; stop(); scanWrites.current = () => { }; };
    }, [api, fail, hasDraft, id, mirrorPort, t, work.sessionId]);
    /**
     * An answer that arrived while the user was typing was held back, not dropped:
     * once the document stops being dirty it is written. The same scan runs when
     * the draft first loads, so a turn that closed before the page finished
     * opening is not missed. The write is keyed by the turn, so nothing that
     * already landed is written again.
     */
    const dirty = draft?.dirty === true;
    useEffect(() => {
        if (draft === undefined || dirty)
            return;
        const timer = setTimeout(() => { scanWrites.current(); }, 0);
        return () => clearTimeout(timer);
    }, [dirty, draft]);
    useEffect(() => {
        if (!beforeLeave || !draft)
            return;
        beforeLeave.current = async () => {
            if (lock.current)
                return false;
            try {
                await flush();
                return !draft.dirty && !lock.current;
            }
            catch (error) {
                fail(error);
                return false;
            }
        };
        return () => { beforeLeave.current = undefined; };
    }, [beforeLeave, draft, flush, fail]);
    if (!draft)
        return _jsxs("div", { role: "status", children: [_jsxs("button", { onClick: onBack, children: ["\u2190 ", t('作品表', 'Works')] }), " ", notice || t('正在打开…', 'Opening…'), notice && _jsx("button", { onClick: retry, children: t('重试', 'Retry') })] });
    const doc = draft.current;
    const clear = () => { attachedImageIds.current.clear(); setRanges([]); setImages([]); };
    const discard = () => {
        const requestId = patch?.turn.requestId;
        if (requestId)
            void api.cancelDocTurn(id, requestId).catch(() => undefined);
        setPatch(undefined);
        setExpired(false);
    };
    const run = async (task) => {
        if (lock.current)
            return;
        lock.current = true;
        setBusy(true);
        setNotice('');
        try {
            await task(await flush());
        }
        catch (error) {
            fail(error);
        }
        finally {
            lock.current = false;
            setBusy(false);
        }
    };
    const restore = (action) => run(async (current) => {
        const stack = action === 'undo' ? draft.undo : draft.redo;
        const n = action === 'history' ? snapshot?.revision : stack.at(-1);
        if (!n || (action === 'history' && !window.confirm(t(`将 v${n} 恢复为新版本？`, `Restore v${n} as a new version?`))))
            return;
        const next = committed(await api.restoreDocVersion(id, n, current.revision, docId()));
        if (action === 'history')
            draft.remember(next);
        else {
            stack.pop();
            (action === 'undo' ? draft.redo : draft.undo).push(current.revision);
        }
        discard();
        clear();
        draft.reset(next);
        history.current?.close();
    });
    /**
     * Put the current selection in front of the model, in the composer the user
     * sends from. The conversation itself stays the native one: this only adds
     * message context, never a parallel request.
     */
    const publish = async (next) => {
        const chat = chatFor(id);
        if (!work.sessionId) {
            setNotice(t('这篇文档还没有绑定会话', 'This document has no linked conversation'));
            return false;
        }
        try {
            const saved = await flush();
            validateSelection(saved, {
                id: docId(), workId: id, epoch: saved.epoch, revisionSnapshot: saved.revision,
                ranges: next.ranges, images: next.images, createdAt: new Date().toISOString(),
            });
            const turn = selectionTurn(saved, id, work.sessionId, next.ranges, next.images);
            const prepared = await api.prepareDocTurn(turn);
            if (context?.turn.requestId && context.turn.requestId !== turn.requestId) {
                void api.cancelDocTurn(id, context.turn.requestId).catch(() => undefined);
            }
            turns.current.set(turn.requestId, turn);
            const existingEntries = api.mirror?.window(work.sessionId)?.entries ?? [];
            const lastEntry = existingEntries.at(-1);
            pendingScope.current = (turn.scope.mode === 'ranges' || turn.scope.mode === 'ask')
                ? {
                    cursor: {
                        lastEntry,
                        lastSeq: typeof lastEntry?.event.seq === 'number' ? lastEntry.event.seq : undefined,
                        fallbackCount: existingEntries.length,
                    },
                    mode: turn.scope.mode,
                    consumed: false,
                    items: quoteItemsOf(next.ranges, next.images, anchorKinds.current),
                }
                : undefined;
            if (prepared.hostInjected === true) {
                if (context?.text)
                    chat.replace(context.text, '');
                setContext({ turn, text: '' });
            }
            else {
                const text = selectionContext(turn, saved);
                const swapped = context?.text ? chat.replace(context.text, text) : false;
                if (!swapped && !chat.append(text))
                    throw Error('no-chat');
                setContext({ turn, text });
            }
            if (next.images.length)
                await attachImages(chat, next.images);
            setNotice('');
            chat.focus();
            return true;
        }
        catch (error) {
            fail(error);
            return false;
        }
    };
    /**
     * A picture the user pointed at is a real attachment, not just a number: the
     * model sees the same pixels the composer would send from anywhere else.
     */
    const attachImages = async (chat, pictures) => {
        const fresh = pictures.filter(p => !attachedImageIds.current.has(p.refId));
        if (fresh.length === 0)
            return;
        const loaded = await Promise.all(fresh.map(async (picture) => {
            const data = inlineImageUrls.current.get(picture.refId)
                ?? await cachedDocThumbnail(api, id, picture.assetId);
            return { picture, data };
        }));
        const files = [];
        for (const { picture, data } of loaded) {
            const match = /^data:(image\/(?:png|jpeg|webp));base64,(.+)$/.exec(data);
            if (!match)
                continue;
            const bytes = Uint8Array.from(atob(match[2]), char => char.charCodeAt(0));
            files.push(new File([bytes], `image-${picture.ordinal}.${match[1] === 'image/png' ? 'png' : match[1].split('/')[1]}`, { type: match[1] }));
            attachedImageIds.current.add(picture.refId);
        }
        if (files.length)
            chat.attach(files);
    };
    const clearAllRefs = () => {
        attachedImageIds.current.clear();
        setRanges([]);
        setImages([]);
        pendingScope.current = undefined;
        if (context) {
            if (context.turn.requestId)
                void api.cancelDocTurn(id, context.turn.requestId).catch(() => undefined);
            if (context.text)
                chatFor(id).replace(context.text, '');
            setContext(undefined);
        }
        setNotice(t('已移除引用，范围回到全文', 'References cleared. Scope reset to the entire document.'));
    };
    const removeRef = async (key) => {
        attachedImageIds.current.delete(key);
        const next = { ranges: ranges.filter(item => item.rangeId !== key), images: images.filter(item => item.refId !== key) };
        setRanges(next.ranges);
        setImages(next.images);
        if (!next.ranges.length && !next.images.length) {
            pendingScope.current = undefined;
            if (context) {
                if (context.turn.requestId)
                    void api.cancelDocTurn(id, context.turn.requestId).catch(() => undefined);
                if (context.text)
                    chatFor(id).replace(context.text, '');
                setContext(undefined);
            }
            setNotice(t('已移除最后一项，范围回到全文', 'Scope reset to the entire document'));
            return;
        }
        await publish(next);
    };
    const append = async (added, pictures, inlineUrls, kinds) => {
        if (added.some(a => ranges.some(b => a.interactive && b.interactive
            ? (a.interactive.selector === b.interactive.selector && a.quote === b.quote)
            : (!a.interactive && !b.interactive && a.leafId === b.leafId && a.start < b.end && b.start < a.end)))
            || pictures.some(a => images.some(b => a.blockId === b.blockId))) {
            setNotice(t('已引用或选区重叠，请重新选择', 'Duplicate or overlapping reference'));
            return;
        }
        if (images.length + pictures.length > 4) {
            setNotice(t('最多引用 4 张图', 'Limit: four images'));
            return;
        }
        if (inlineUrls) {
            for (const [key, url] of inlineUrls)
                inlineImageUrls.current.set(key, url);
        }
        if (kinds) {
            for (const [key, kind] of kinds)
                anchorKinds.current.set(key, kind);
        }
        try {
            const captured = draft.current;
            const saved = draft.dirty ? await flush() : captured;
            const sameSnapshot = captured === saved;
            const revision = (blockId) => {
                const before = captured.blocks.find(b => b.id === blockId);
                const after = sameSnapshot ? before : saved.blocks.find(b => b.id === blockId);
                if (!before || !after || captured.epoch !== saved.epoch)
                    throw Error('stale');
                if (!sameSnapshot && JSON.stringify(validateBody(before)) !== JSON.stringify(validateBody(after)))
                    throw Error('stale');
                return after.revision;
            };
            const attached = added.map(a => {
                if (a.interactive) {
                    if (captured.epoch !== saved.epoch || captured.rawHtml !== saved.rawHtml || saved.rawHtml === undefined)
                        throw Error('stale');
                    return { ...a, baseRevision: saved.revision };
                }
                return { ...a, baseRevision: revision(a.blockId) };
            });
            const attachedImages = pictures.map(a => ({ ...a, baseRevision: revision(a.blockId) }));
            const ok = await publish({ ranges: [...ranges, ...attached], images: [...images, ...attachedImages] });
            if (!ok)
                return;
            setRanges(list => [...list, ...attached]);
            setImages(list => [...list, ...attachedImages]);
        }
        catch (error) {
            fail(error);
        }
    };
    const editSelectionText = async (anchor, text) => {
        if (lock.current || !live.current)
            throw new Error('busy');
        lock.current = true;
        setBusy(true);
        setNotice('');
        try {
            const saved = await flush();
            const block = saved.blocks.find(b => b.id === anchor.blockId);
            if (!block)
                throw new Error('stale');
            const changes = manualTextChange(saved, { ...anchor, baseRevision: block.revision }, text);
            const result = await api.saveDocBlocks(id, {
                opId: docId(),
                epoch: saved.epoch,
                baseDocRevision: saved.revision,
                changes,
            });
            if (result.status === 'stale')
                throw new Error('stale');
            if (result.status !== 'accepted' && result.status !== 'unchanged')
                throw new Error(result.status);
            const next = committed(result);
            const liveDraft = live.current;
            if (liveDraft) {
                liveDraft.remember(next);
                liveDraft.reset(next);
                if (result.status === 'accepted')
                    setUndoAt(next.revision);
            }
            const scopeNow = context?.turn.scope;
            const quoted = scopeNow && scopeNow.mode !== 'document'
                && scopeNow.selection.ranges.some(item => item.blockId === anchor.blockId);
            setRanges(prev => prev.filter(item => item.blockId !== anchor.blockId));
            if (quoted && context) {
                if (context.turn.requestId)
                    void api.cancelDocTurn(id, context.turn.requestId).catch(() => undefined);
                if (context.text)
                    chatFor(id).replace(context.text, '');
                setContext(undefined);
                pendingScope.current = undefined;
            }
            setNotice(t('已修改选中文字', 'Updated the selected text'));
        }
        catch (error) {
            fail(error);
            throw error;
        }
        finally {
            lock.current = false;
            setBusy(false);
        }
    };
    const scope = patch?.turn.scope;
    const refs = scope && scope.mode !== 'document' ? scope.selection : undefined;
    const stale = expired || (scope?.mode === 'document'
        ? scope.epoch !== doc.epoch || scope.baseDocRevision !== doc.revision || draft.dirty
        : refs && (refs.epoch !== doc.epoch || [...refs.ranges, ...refs.images].some(a => 'interactive' in a && a.interactive
            ? a.baseRevision !== doc.revision
            : doc.blocks.find(b => b.id === a.blockId)?.revision !== a.baseRevision)));
    const adopt = (candidate) => run(async (current) => {
        const { opId, proposal, turn } = candidate;
        if (turn.scope.mode === 'ranges') {
            try {
                validateSelection(current, turn.scope.selection);
            }
            catch (error) {
                setExpired(true);
                throw error;
            }
        }
        const full = ('kind' in proposal && proposal.kind === 'document') || ('mode' in proposal && proposal.mode === 'regenerate');
        const removed = doc.blocks.flatMap((b, i) => b.kind === 'image' ? [`#${i + 1} ${b.alt}`] : []);
        const warning = removed.length ? t('将移除以下图片：', 'Images to be removed: ') + removed.join('、') : '';
        if (full && !window.confirm(t('替换全文并保留旧版？', 'Replace the entire document and keep the previous version?') + '\n' + warning))
            return;
        if ('kind' in proposal && proposal.kind === 'ranges' && proposal.edits.some(edit => !edit.replacementText)
            && !window.confirm(t('建议中包含删除，确认采用？', 'This proposal deletes text. Apply?')))
            return;
        const result = 'mode' in proposal
            ? (proposal.mode === 'regenerate'
                ? await api.writeDocBodies(id, opId, current.revision, parseHtml(proposal.html), true)
                : { status: 'invalid', ids: [] })
            : full ? await api.adoptDoc(id, opId, proposal.requestId, proposal)
                : proposal.kind === 'ranges'
                    ? await api.applyDocPatch(id, opId, proposal.requestId, proposal)
                    : await api.saveDocBlocks(id, {
                        opId, epoch: current.epoch, baseDocRevision: current.revision,
                        changes: proposal.blocks.map(item => {
                            const parsed = parseHtml(item.html);
                            const body = parsed.length === 1 ? parsed[0] : validateBody({ kind: 'html', html: sanitizeFragment(item.html) });
                            return { blockId: item.blockId, baseRevision: item.baseRevision, body };
                        }),
                    });
        if (result.status === 'stale' || result.status === 'missing')
            setExpired(true);
        const next = committed(result);
        draft.remember(next);
        draft.reset(next);
        clear();
        discard();
        if (result.status === 'accepted' && draft.undo.length)
            setUndoAt(next.revision);
    });
    const resize = (split) => setView({ ...view, split: Math.max(28, Math.min(46, Math.round(split))) });
    const saveCopy = async () => {
        const html = await documentHtml(api, doc, work.title);
        download({ filename: `${work.title}.html`, html });
        if (doc.blocks.some(block => block.kind === 'image') && !html.includes('data:image/')) {
            setNotice(t('副本中有图片不可用', 'Some images were unavailable in the copy'));
        }
    };
    /**
     * The same page a reader gets, opened the way an editor does it. The pane
     * switch below shows it in place; this hands it to the browser.
     */
    const openBrowser = async () => {
        try {
            openDocument(await documentHtml(api, doc, work.title));
        }
        catch {
            setNotice(t('当前内容超限或无效，无法在浏览器打开', 'This document is too large or invalid to open'));
        }
    };
    const resetSession = () => run(async () => {
        if (!api.createSession)
            return;
        if (!window.confirm(t('清空当前对话上下文并开启新对话？文档正文和版本历史会完整保留。', 'Clear conversation context and start a new chat? The document and its version history will be kept.')))
            return;
        const nextSessionId = await api.createSession().catch(() => undefined);
        if (!nextSessionId) {
            setNotice(t('当前无法创建新对话，请稍后重试', 'Unable to start a new conversation. Please retry.'));
            return;
        }
        const updated = await api.rebindDocSession(id, work.sessionId ?? '', nextSessionId);
        discard();
        clear();
        setContext(undefined);
        setPending(undefined);
        setSentQuotes([]);
        seenWrites.current.clear();
        pendingScope.current = undefined;
        repairCount.current = 0;
        inlineImageUrls.current.clear();
        anchorKinds.current.clear();
        onWork(updated);
        setNotice(t('已清空上下文并开启新对话', 'Context cleared. Started a new conversation.'));
    });
    const loadVersions = async (cursor) => {
        const page = await api.listDocVersions(id, cursor);
        setVersions(cursor ? versions.concat(page) : page);
        if (!cursor) {
            setSnapshot(draft.saved);
            history.current?.showModal();
        }
    };
    return _jsxs("div", { ref: docRootRef, className: "ms-doc", "data-pane": pane, style: { '--doc-split': `${view.split}%` }, children: [_jsx("style", { children: docStyles }), _jsxs("div", { className: "ms-doc-head", children: [_jsxs("div", { className: "ms-doc-head-main", children: [_jsxs("button", { className: "ms-doc-back", disabled: busy, onClick: () => void run(async () => onBack()), title: t('返回作品表', 'Back to works'), children: [_jsx("span", { "aria-hidden": "true", children: "\u2190" }), _jsx("span", { className: "ms-doc-back-label", children: t('作品表', 'Works') })] }), title === undefined
                                ? _jsx("button", { className: "ms-doc-title", title: work.title, onClick: () => setTitle(work.title), children: work.title })
                                : _jsx("input", { className: "ms-doc-title-input", autoFocus: true, "aria-label": t('标题', 'Title'), value: title, onChange: e => setTitle(e.target.value), onKeyDown: e => {
                                        if (e.nativeEvent.isComposing)
                                            return;
                                        if (e.key === 'Escape')
                                            setTitle(undefined);
                                        if (e.key === 'Enter')
                                            e.currentTarget.blur();
                                    }, onBlur: () => {
                                        if (title.trim() && title.trim() !== work.title)
                                            void api.renameWork(id, title.trim()).then(onWork, fail);
                                        setTitle(undefined);
                                    } }), _jsx("span", { className: "ms-doc-format", "data-format": doc.format, children: doc.format === 'markdown' ? 'MD' : doc.format === 'docx' ? 'DOCX' : doc.format === 'pptx' ? 'PPTX' : 'HTML' }), _jsx("span", { className: "ms-doc-status", role: "status", "data-dirty": draft.dirty ? 'true' : 'false', children: draft.error ? t('未保存', 'Unsaved') : draft.dirty
                                    ? t('正在保存…', 'Saving…') : t('已保存', 'Saved') })] }), _jsxs("div", { className: "ms-doc-head-tools", children: [_jsx("div", { className: "ms-doc-views", role: "tablist", "aria-label": t('视图', 'View'), children: doc.format === 'docx' ? _jsxs(_Fragment, { children: [_jsx("button", { role: "tab", "aria-selected": pane === 'read', onClick: () => setPane('read'), children: t('协作阅读', 'Read') }), _jsx("button", { role: "tab", "aria-selected": pane === 'paged', onClick: () => {
                                                setPickMode(false);
                                                setPane('paged');
                                                if (pdfPreview?.revision === doc.revision && pdfPreview.status !== 'loading')
                                                    return;
                                                if (!api.renderDocxPdf) {
                                                    setPdfPreview({ revision: doc.revision, status: 'unavailable' });
                                                    return;
                                                }
                                                setPdfPreview({ revision: doc.revision, status: 'loading' });
                                                void api.renderDocxPdf(id, doc.revision).then(async (res) => {
                                                    if (!res.available || !res.pdfBase64) {
                                                        setPdfPreview({ revision: doc.revision, status: 'unavailable' });
                                                        return;
                                                    }
                                                    const url = await base64ToBlobUrl(res.pdfBase64, 'application/pdf');
                                                    setPdfPreview(prev => {
                                                        if (prev?.url)
                                                            URL.revokeObjectURL(prev.url);
                                                        return { revision: doc.revision, status: 'ready', url, missingFonts: res.missingFonts };
                                                    });
                                                }, () => setPdfPreview({ revision: doc.revision, status: 'unavailable' }));
                                            }, children: t('分页预览', 'Pages') })] }) : doc.format === 'pptx' ? _jsxs(_Fragment, { children: [_jsx("button", { role: "tab", "aria-selected": pane === 'read', onClick: () => setPane('read'), children: t('协作编辑', 'Edit') }), _jsx("button", { role: "tab", "aria-selected": pane === 'paged', onClick: () => {
                                                setPickMode(false);
                                                setPane('paged');
                                                if (pptxPreview?.revision === doc.revision && pptxPreview.status !== 'loading')
                                                    return;
                                                if (!api.renderPptxPreview) {
                                                    setPptxPreview({ revision: doc.revision, status: 'unavailable' });
                                                    return;
                                                }
                                                setPptxPreview({ revision: doc.revision, status: 'loading' });
                                                setActiveSlideIdx(0);
                                                void api.renderPptxPreview(id, doc.revision).then(async (res) => {
                                                    if (!res.available) {
                                                        setPptxPreview({ revision: doc.revision, status: 'unavailable' });
                                                        return;
                                                    }
                                                    if (res.mode === 'images' && res.slides && res.slides.length > 0) {
                                                        const slides = await Promise.all(res.slides.map(async (s) => ({
                                                            page: s.page,
                                                            url: await base64ToBlobUrl(s.pngBase64, 'image/png'),
                                                            width: s.width,
                                                            height: s.height,
                                                        })));
                                                        setPptxPreview(prev => {
                                                            prev?.slides?.forEach(s => URL.revokeObjectURL(s.url));
                                                            if (prev?.pdfUrl)
                                                                URL.revokeObjectURL(prev.pdfUrl);
                                                            return { revision: doc.revision, status: 'ready', mode: 'images', slides, missingFonts: res.missingFonts };
                                                        });
                                                        return;
                                                    }
                                                    if (res.pdfBase64) {
                                                        const pdfUrl = await base64ToBlobUrl(res.pdfBase64, 'application/pdf');
                                                        setPptxPreview(prev => {
                                                            prev?.slides?.forEach(s => URL.revokeObjectURL(s.url));
                                                            if (prev?.pdfUrl)
                                                                URL.revokeObjectURL(prev.pdfUrl);
                                                            return { revision: doc.revision, status: 'ready', mode: 'pdf', pdfUrl, missingFonts: res.missingFonts };
                                                        });
                                                        return;
                                                    }
                                                    setPptxPreview({ revision: doc.revision, status: 'unavailable' });
                                                }, () => setPptxPreview({ revision: doc.revision, status: 'unavailable' }));
                                            }, children: t('幻灯片预览', 'Slides') })] }) : _jsxs(_Fragment, { children: [hasInteractive && _jsx("button", { role: "tab", "aria-selected": pane === 'interactive', onClick: () => setPane('interactive'), children: t('交互预览', 'Interactive') }), _jsx("button", { role: "tab", "aria-selected": pane === 'read', onClick: () => setPane('read'), children: t('阅读', 'Read') }), _jsx("button", { role: "tab", "aria-selected": pane === 'source', onClick: () => { setPickMode(false); setPane('source'); }, children: t('源码', 'Source') })] }) }), (pane === 'read' || pane === 'interactive') && (_jsxs("button", { type: "button", className: "ms-doc-pick-toggle", "aria-pressed": pickMode, "data-active": pickMode ? 'true' : undefined, title: pickMode
                                    ? t('拾取已开启：悬停查看虚边框，单击添加到对话（再次点击或 Esc 退出）', 'Pick is on: hover for dashed bounds, click to quote (click again or Esc to exit)')
                                    : t('开启后悬停显示虚边框，单击即可将任意区块/表格行列/图片添加到对话（Esc 退出）', 'Hover to inspect dashed bounds and click to quote blocks, table rows/cols, or images (Esc to exit)'), onClick: () => setPickMode(prev => !prev), children: [_jsx("span", { className: "ms-doc-pick-mark", "aria-hidden": "true" }), t('拾取区块', 'Pick block')] })), (draft.undo.length > 0 || draft.redo.length > 0) && _jsxs(_Fragment, { children: [_jsx("span", { className: "ms-doc-tip-wrap", "data-tip": draft.undo.length ? t('撤销上一次修改', 'Undo last change') : t('暂无可撤销的修改', 'Nothing to undo'), children: _jsx("button", { type: "button", disabled: busy || !draft.undo.length, title: t('撤销', 'Undo'), "aria-label": t('撤销', 'Undo'), onClick: () => void restore('undo'), children: "\u21B6" }) }), _jsx("span", { className: "ms-doc-tip-wrap", "data-tip": draft.redo.length ? t('重做已撤销的修改', 'Redo change') : t('暂无可重做的修改', 'Nothing to redo'), children: _jsx("button", { type: "button", disabled: busy || !draft.redo.length, title: t('重做', 'Redo'), "aria-label": t('重做', 'Redo'), onClick: () => void restore('redo'), children: "\u21B7" }) })] }), doc.format !== 'docx' && doc.format !== 'pptx' && (_jsxs("button", { className: "ms-doc-open", disabled: busy, onClick: () => void openBrowser(), title: t('在浏览器中打开这一页', 'Open this page in a browser'), children: [_jsx("span", { "aria-hidden": "true", children: "\u2197" }), _jsx("span", { className: "ms-doc-open-label", children: t('在浏览器打开', 'Open in browser') })] })), _jsxs("button", { className: "ms-doc-history", disabled: busy, onClick: () => void run(() => loadVersions()), title: t('版本历史', 'Version history'), children: ["v", doc.revision] }), _jsx("select", { className: "ms-doc-zoom", "aria-label": t('缩放', 'Zoom'), value: view.zoom, onChange: e => setView({ ...view, zoom: Number(e.target.value) }), children: [80, 90, 100, 110, 125, 150].map(n => _jsxs("option", { value: n, children: [n, "%"] }, n)) }), _jsx("button", { className: "ms-doc-export", disabled: busy, onClick: () => void run(async (current) => download(await api.exportDoc(id, current.revision))), children: t('导出', 'Export') }), _jsx("button", { className: "ms-doc-switch", onClick: () => chatFor(id).focus(), children: t('对话', 'Chat') })] })] }), draft.error && _jsxs("div", { className: "ms-doc-note ms-doc-error", role: "alert", children: [draft.error === 'stale' ? t('原文已变化，请先下载副本', 'Conflict. Download your copy first.') : t('保存失败', 'Save failed'), _jsx("button", { onClick: () => void run(async () => { }), children: t('重试', 'Retry') }), _jsx("button", { onClick: () => void saveCopy().catch(fail), children: t('下载副本', 'Download copy') }), _jsx("button", { onClick: () => {
                            if (window.confirm(t('舍弃未保存的改动并重新加载？', 'Discard local changes and reload?'))) {
                                void api.readDoc(id).then(latest => {
                                    draft.undo.length = draft.redo.length = 0;
                                    draft.reset(latest);
                                    clear();
                                    discard();
                                }, fail);
                            }
                        }, children: t('重新加载', 'Reload') })] }), notice && _jsxs("div", { className: "ms-doc-note", role: "status", children: [notice, _jsx("button", { "aria-label": t('关闭', 'Dismiss'), onClick: () => setNotice(''), children: "\u00D7" })] }), pending !== undefined && _jsxs("div", { className: "ms-doc-note ms-doc-pending", role: "status", "data-pending": "", children: [_jsxs("div", { className: "ms-doc-pending-bar", children: [_jsx("span", { className: "ms-doc-pending-note", children: pending.note }), _jsxs("div", { className: "ms-doc-pending-btns", children: [pending.take !== undefined && _jsx("button", { className: "ms-doc-accept", onClick: pending.take, children: t('写入正文', 'Write into the document') }), _jsx("button", { onClick: () => { void navigator.clipboard?.writeText(pending.text).catch(fail); }, children: t('复制', 'Copy') }), _jsx("button", { "aria-label": t('关闭', 'Dismiss'), onClick: () => setPending(undefined), children: "\u00D7" })] })] }), _jsxs("details", { className: "ms-doc-pending-preview", children: [_jsxs("summary", { children: [t('查看待写入内容预览', 'Preview content'), "\uFF08", Array.from(pending.text).slice(0, 42).join(''), pending.text.length > 42 ? '…' : '', "\uFF09"] }), _jsx("pre", { className: "ms-doc-source", "data-pending-text": "", children: pending.text })] })] }), undoAt === doc.revision && !draft.dirty && _jsxs("div", { className: "ms-doc-note", role: "status", children: [t('已写入正文', 'Written into the document'), " ", _jsx("button", { onClick: () => void restore('undo'), children: t('撤销', 'Undo') })] }), layoutIssues.length > 0 && _jsxs("div", { className: "ms-doc-note ms-doc-layout-warn", role: "alert", children: [_jsxs("span", { children: [t(`检测到 ${layoutIssues.length} 处排版异常：`, `${layoutIssues.length} layout issue(s) detected: `), layoutIssues[0].message] }), api.mirror && work.sessionId && (_jsx("button", { type: "button", className: "ms-doc-accept", onClick: () => {
                            const detail = layoutIssues.map((it, i) => `${i + 1}. ${it.message}`).join('\n');
                            setLayoutIssues([]);
                            void api.mirror?.prompt(work.sessionId, `【渲染后布局探针检测到排版异常】请修复以下问题并确保不跑版、不改动非调整区：\n${detail}`, docId()).catch(fail);
                        }, children: t('让助手修复', 'Ask assistant to fix') })), draft.undo.length > 0 && _jsx("button", { type: "button", onClick: () => { setLayoutIssues([]); void restore('undo'); }, children: t('撤销本次修改', 'Undo') }), _jsx("button", { type: "button", "aria-label": t('忽略', 'Dismiss'), onClick: () => setLayoutIssues([]), children: "\u00D7" })] }), runtimeError && _jsxs("div", { className: "ms-doc-note ms-doc-layout-warn", role: "alert", "data-runtime-error": "", children: [_jsxs("span", { children: [t('检测到交互脚本运行异常：', 'Interactive script runtime error: '), runtimeError] }), api.mirror && work.sessionId && (_jsx("button", { type: "button", className: "ms-doc-accept", onClick: () => {
                            const detail = runtimeError;
                            setRuntimeError('');
                            void api.mirror?.prompt(work.sessionId, `【交互预览检测到脚本运行异常】请定位并修复以下运行时错误，并保持页面原有交互功能：\n${detail}`, docId()).catch(fail);
                        }, children: t('让助手修复', 'Ask assistant to fix') })), draft.undo.length > 0 && _jsx("button", { type: "button", onClick: () => { setRuntimeError(''); void restore('undo'); }, children: t('撤销本次修改', 'Undo') }), _jsx("button", { type: "button", "aria-label": t('忽略', 'Dismiss'), onClick: () => setRuntimeError(''), children: "\u00D7" })] }), _jsxs("div", { className: "ms-doc-body", children: [_jsxs("div", { className: "ms-doc-chat", children: [_jsxs("div", { className: "ms-doc-chat-head", children: [_jsxs("div", { className: "ms-doc-chat-brand", children: [_jsx("span", { className: "ms-doc-chat-dot", "aria-hidden": "true" }), _jsx("span", { className: "ms-doc-chat-title", children: t('写作助手', 'Writing Assistant') })] }), _jsxs("div", { className: "ms-doc-chat-head-right", children: [_jsx("span", { className: "ms-doc-chat-scope", "data-active": (ranges.length + images.length) > 0 ? 'true' : 'false', title: t('对话会自动附带当前文档上下文，无需手动复制粘贴', 'Document context is attached automatically on each turn'), children: ranges.length > 0
                                                    ? t(`已引用 ${ranges.length} 段${images.length ? ` · ${images.length} 图` : ''}`, `${ranges.length} quoted${images.length ? ` · ${images.length} img` : ''}`)
                                                    : images.length > 0
                                                        ? t(`已引用 ${images.length} 图 · 可替换`, `${images.length} image · editable`)
                                                        : t('全文上下文 · 选中可引用', 'Full doc context · select to quote') }), api.createSession && (_jsx("button", { type: "button", className: "ms-doc-chat-reset", disabled: busy, title: t('清空对话历史并开启新对话（当前文档内容会完整保留）', 'Clear chat history and start a new conversation (keeps the document)'), onClick: () => void resetSession(), children: t('清空上下文', 'Clear context') }))] })] }), _jsxs("div", { ref: chatStage, className: "ms-doc-chat-stage", children: [renderChat
                                        ? renderChat({ workId: id, sessionId: work.sessionId ?? '', zh })
                                        : _jsx("p", { className: "ms-doc-chat-note", children: t('当前宿主没有会话界面，仍可手写、保存和导出。', 'Chat is unavailable. Editing and export still work.') }), _jsx(SentQuotesOverlay, { stageRef: chatStage, records: sentQuotes, zh: zh, onLocate: item => {
                                            setPane('read');
                                            const key = item.kind === 'text' ? item.rangeId : item.refId;
                                            requestAnimationFrame(() => reader.current?.reveal(key));
                                        } }), hasRefs && _jsxs("div", { className: "ms-doc-refs", "data-docked": refsDock !== undefined ? 'composer' : 'flow', style: refsDock !== undefined ? { bottom: `${refsDock.bottom}px`, left: `${refsDock.left}px`, right: `${refsDock.right}px` } : undefined, "aria-label": t('已引用的文档片段', 'Quoted passages'), children: [_jsxs("div", { className: "ms-doc-refs-head", children: [_jsx("span", { children: t(`已附 ${ranges.length + images.length} 处引用（下条消息自动携带）`, `${ranges.length + images.length} attached for next message`) }), _jsx("button", { type: "button", className: "ms-doc-refs-clear", onClick: clearAllRefs, children: t('清空', 'Clear') })] }), _jsxs("div", { className: "ms-doc-refs-list", children: [ranges.map((item, index) => {
                                                        const kind = inferAnchorKind(item, anchorKinds.current.get(item.rangeId));
                                                        const meta = quoteKindMeta(kind, zh);
                                                        const badge = kind === 'text' ? `#${index + 1}` : `${meta.icon} ${meta.label}`;
                                                        return _jsxs("div", { className: "ms-doc-chip", title: item.quote, children: [_jsxs("button", { type: "button", onClick: () => {
                                                                        if (item.interactive?.selector && hasInteractive) {
                                                                            setPane('interactive');
                                                                            requestAnimationFrame(() => interactiveReader.current?.reveal(item.interactive.selector));
                                                                        }
                                                                        else {
                                                                            setPane('read');
                                                                            requestAnimationFrame(() => reader.current?.reveal(item.rangeId));
                                                                        }
                                                                    }, children: [_jsx("span", { className: "ms-doc-chip-idx", children: badge }), _jsx("span", { className: "ms-doc-chip-text", children: Array.from(item.quote.replace(/\s+/g, ' ').trim()).slice(0, 36).join('') })] }), _jsx("button", { type: "button", className: "ms-doc-chip-del", "aria-label": t('移除引用', 'Remove reference'), onClick: () => void removeRef(item.rangeId), children: "\u00D7" })] }, item.rangeId);
                                                    }), images.map(image => _jsxs("div", { className: "ms-doc-chip", children: [_jsxs("button", { type: "button", onClick: () => { setPane('read'); requestAnimationFrame(() => reader.current?.reveal(image.refId)); }, children: [_jsx("span", { className: "ms-doc-chip-idx", children: t(`🖼 图片 ${image.ordinal}`, `🖼 Img ${image.ordinal}`) }), _jsx("span", { className: "ms-doc-chip-text", children: image.alt || t('图片目标', 'Image target') })] }), _jsx("button", { type: "button", className: "ms-doc-chip-del", "aria-label": t('移除引用', 'Remove reference'), onClick: () => void removeRef(image.refId), children: "\u00D7" })] }, image.refId))] })] })] }), patch && _jsxs("div", { className: "ms-doc-actions ms-doc-patch-bar", children: [_jsx("span", { children: stale ? t('原文已变化', 'Original changed') : t('建议待确认', 'Review suggestion') }), stale && _jsx("button", { onClick: () => {
                                            const p = patch.proposal;
                                            const value = 'mode' in p
                                                ? (p.mode === 'regenerate'
                                                    ? p.html
                                                    : p.mode === 'replace'
                                                        ? p.edits.map(e => e.replace ?? e.html ?? e.text ?? e.cells?.join(' | ') ?? e.imageSrc ?? '').join('\n')
                                                        : '')
                                                : p.kind === 'document'
                                                    ? p.html
                                                    : p.kind === 'blocks'
                                                        ? p.blocks.map(b => b.html).join('\n')
                                                        : p.edits.map(e => e.replacementText).join('\n');
                                            void navigator.clipboard?.writeText(value).catch(fail);
                                        }, children: t('复制建议', 'Copy') }), _jsx("button", { disabled: busy, onClick: discard, children: t('放弃', 'Discard') }), _jsx("button", { disabled: busy || !!stale || proposed?.length === 0, className: "ms-doc-accept", onClick: () => void adopt(patch), children: t('采用', 'Apply') })] })] }), _jsx("div", { role: "separator", tabIndex: 0, "aria-orientation": "vertical", "aria-valuenow": view.split, "aria-valuemin": 28, "aria-valuemax": 46, className: "ms-doc-split", "aria-label": t('调整对话宽度', 'Resize chat'), onDoubleClick: () => resize(36), onPointerDown: e => e.currentTarget.setPointerCapture(e.pointerId), onPointerMove: e => {
                            if (!e.currentTarget.hasPointerCapture(e.pointerId))
                                return;
                            const box = e.currentTarget.parentElement.getBoundingClientRect();
                            if (box.width <= 0)
                                return;
                            const next = Math.max(28, Math.min(46, Math.round(100 * (e.clientX - box.left) / box.width)));
                            dragSplitRef.current = next;
                            docRootRef.current?.style.setProperty('--doc-split', `${next}%`);
                        }, onPointerUp: () => {
                            if (dragSplitRef.current !== undefined) {
                                const committedSplit = dragSplitRef.current;
                                dragSplitRef.current = undefined;
                                resize(committedSplit);
                            }
                        }, onLostPointerCapture: () => {
                            if (dragSplitRef.current !== undefined) {
                                const committedSplit = dragSplitRef.current;
                                dragSplitRef.current = undefined;
                                resize(committedSplit);
                            }
                        }, onKeyDown: e => {
                            if (e.key === 'ArrowLeft')
                                resize(view.split - 1);
                            if (e.key === 'ArrowRight')
                                resize(view.split + 1);
                            if (e.key === 'Enter')
                                resize(36);
                        } }), _jsxs("div", { className: "ms-doc-side", children: [patch && _jsxs("aside", { className: "ms-doc-preview", children: [_jsx("strong", { children: t('建议 · 尚未写入', 'Suggestion · Not applied') }), 'mode' in patch.proposal
                                        ? (patch.proposal.mode === 'regenerate'
                                            ? _jsx("p", { children: proposed?.length ? proposed.map(plainTextOf).join('\n') : t('建议内容无效', 'Invalid proposal') })
                                            : patch.proposal.mode === 'replace'
                                                ? patch.proposal.edits.map((edit, idx) => _jsx("p", { children: edit.replace ?? edit.html ?? edit.text ?? edit.cells?.join(' | ') ?? edit.imageSrc ?? '' }, idx))
                                                : null)
                                        : patch.proposal.kind === 'document'
                                            ? _jsx("p", { children: proposed?.length ? proposed.map(plainTextOf).join('\n') : t('建议内容无效', 'Invalid proposal') })
                                            : patch.proposal.kind === 'blocks'
                                                ? patch.proposal.blocks.map(item => _jsx("p", { children: item.html }, item.blockId))
                                                : patch.proposal.edits.map(edit => {
                                                    const a = refs?.ranges.find(r => r.rangeId === edit.rangeId);
                                                    return _jsxs("p", { children: [_jsxs("button", { onClick: () => { setPane('read'); requestAnimationFrame(() => reader.current?.reveal(edit.rangeId)); }, children: ["#", doc.blocks.findIndex(b => b.id === a?.blockId) + 1, " \u00B7 v", edit.baseRevision] }), " ", t('原文', 'Original'), " ", _jsx("del", { children: a?.quote }), ' → ', t('建议', 'Proposed'), " ", _jsx("ins", { children: edit.replacementText || t('删除', 'Delete') })] }, edit.rangeId);
                                                })] }), pane === 'source' && doc.format !== 'docx' && doc.format !== 'pptx' && _jsx(Source, { doc: doc, title: work.title, zh: zh }), pane === 'paged' && doc.format === 'pptx' && (_jsxs("div", { ref: pptxPreviewPaneRef, className: "ms-doc-paper-pane ms-pptx-preview", tabIndex: 0, style: { display: 'flex', flexDirection: 'column', gap: 10, padding: 14, outline: 'none', overflow: 'hidden' }, onKeyDown: e => {
                                    const count = pptxPreview?.slides?.length ?? 0;
                                    if (count <= 1)
                                        return;
                                    if (e.key === 'ArrowLeft') {
                                        e.preventDefault();
                                        setActiveSlideIdx(i => Math.max(0, i - 1));
                                    }
                                    if (e.key === 'ArrowRight') {
                                        e.preventDefault();
                                        setActiveSlideIdx(i => Math.min(count - 1, i + 1));
                                    }
                                }, children: [pptxPreview?.missingFonts && pptxPreview.missingFonts.length > 0 && (_jsx("div", { className: "ms-doc-note", role: "status", children: t(`以下字体未安装已自动替换：${pptxPreview.missingFonts.join('、')}（导出 .pptx 原字体设置不变）`, `Missing fonts substituted: ${pptxPreview.missingFonts.join(', ')} (original .pptx fonts preserved on export)`) })), pptxPreview?.status === 'loading' && _jsx("p", { role: "status", children: t('正在通过宿主引擎渲染幻灯片预览…', 'Rendering slide preview…') }), pptxPreview?.status === 'unavailable' && (_jsx("div", { className: "ms-doc-note", role: "status", children: t('当前环境未启用幻灯片渲染引擎（officeKit），请使用「协作编辑」或直接导出 .pptx 查看真实排版。', 'Slide preview is unavailable without officeKit. Continue editing or export .pptx.') })), pptxPreview?.status === 'ready' && pptxPreview.mode === 'images' && pptxPreview.slides && pptxPreview.slides.length > 0 && (() => {
                                        const list = pptxPreview.slides;
                                        const safeIdx = Math.min(activeSlideIdx, list.length - 1);
                                        const currentSlide = list[safeIdx];
                                        return (_jsxs(_Fragment, { children: [_jsx("div", { style: { flex: 1, minHeight: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--dsw-alias-bg-layer-2, #f1f5f9)', borderRadius: 10, padding: 12 }, children: _jsx("img", { src: currentSlide.url, alt: t(`第 ${currentSlide.page} 页幻灯片`, `Slide ${currentSlide.page}`), style: { maxWidth: '100%', maxHeight: '100%', objectFit: 'contain', borderRadius: 6, boxShadow: '0 8px 28px rgba(15,23,42,.18)', background: '#fff' } }) }), _jsxs("div", { style: { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, fontSize: 13 }, children: [_jsx("button", { type: "button", disabled: safeIdx <= 0, onClick: () => setActiveSlideIdx(i => Math.max(0, i - 1)), children: t('上一页', 'Prev') }), _jsx("span", { role: "status", children: t(`第 ${safeIdx + 1} / ${list.length} 页`, `Slide ${safeIdx + 1} / ${list.length}`) }), _jsx("button", { type: "button", disabled: safeIdx >= list.length - 1, onClick: () => setActiveSlideIdx(i => Math.min(list.length - 1, i + 1)), children: t('下一页', 'Next') })] }), _jsx("div", { style: { display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 4 }, children: list.map((s, idx) => (_jsx("button", { type: "button", "aria-current": idx === safeIdx ? 'true' : undefined, onClick: () => setActiveSlideIdx(idx), style: {
                                                            flex: 'none', padding: 2, borderRadius: 6, background: '#fff',
                                                            border: idx === safeIdx ? '2px solid #d24726' : '1px solid var(--ms-line, #e2e8f0)',
                                                            cursor: 'pointer',
                                                        }, children: _jsx("img", { src: s.url, alt: `${s.page}`, loading: "lazy", decoding: "async", style: { display: 'block', width: 96, height: 54, objectFit: 'cover', borderRadius: 4 } }) }, s.page))) })] }));
                                    })(), pptxPreview?.status === 'ready' && pptxPreview.mode === 'pdf' && pptxPreview.pdfUrl && (_jsx("iframe", { title: t('PPT 分页预览', 'PPT PDF preview'), src: pptxPreview.pdfUrl, style: { flex: 1, width: '100%', border: 0, borderRadius: 8 } }))] })), pane === 'paged' && doc.format === 'docx' && (_jsxs("div", { className: "ms-doc-paper-pane", style: { display: 'flex', flexDirection: 'column', gap: 8, padding: 12 }, children: [pdfPreview?.missingFonts && pdfPreview.missingFonts.length > 0 && (_jsx("div", { className: "ms-doc-note", role: "status", children: t(`以下字体未安装已自动替换：${pdfPreview.missingFonts.join('、')}（导出 .docx 原字体设置不变）`, `Missing fonts substituted: ${pdfPreview.missingFonts.join(', ')} (original .docx fonts preserved on export)`) })), pdfPreview?.status === 'loading' && _jsx("p", { role: "status", children: t('正在通过宿主引擎渲染分页预览…', 'Rendering paginated preview…') }), pdfPreview?.status === 'unavailable' && (_jsx("div", { className: "ms-doc-note", role: "status", children: t('当前环境未启用分页渲染引擎（officeKit），请使用「协作阅读」进行编辑或直接导出 .docx 查看真实分页。', 'Paginated PDF preview is unavailable without officeKit. Continue editing in Read view or export .docx.') })), pdfPreview?.status === 'ready' && pdfPreview.url && (_jsx("iframe", { title: t('Word 分页预览', 'Word paginated preview'), src: pdfPreview.url, style: { flex: 1, width: '100%', border: 0, borderRadius: 8 } }))] })), doc.rawHtml !== undefined && (_jsx("div", { className: "ms-doc-paper-pane", style: { display: pane === 'interactive' ? 'flex' : 'none' }, children: _jsx(DocInteractivePreview, { ref: interactiveReader, html: doc.rawHtml, title: work.title, zh: zh, zoom: view.zoom, revision: doc.revision, pickMode: pane === 'interactive' ? pickMode : false, onPickModeChange: setPickMode, onRuntimeError: setRuntimeError, onAppend: append }) })), _jsx("div", { className: "ms-doc-paper-pane", style: { display: pane === 'read' ? 'flex' : 'none' }, children: _jsx(DocReader, { ref: reader, api: api, doc: doc, title: work.title, zh: zh, zoom: view.zoom, pickMode: pane === 'read' ? pickMode : false, onPickModeChange: setPickMode, onLayoutIssue: updateLayoutIssues, ranges: refs?.ranges ?? ranges, images: refs?.images ?? images, onAppend: append, onManualEdit: doc.rawHtml === undefined ? editSelectionText : undefined }) })] })] }), _jsxs("dialog", { className: "ms-doc-dialog", ref: history, "aria-label": t('版本历史', 'History'), children: [_jsx("strong", { children: t('版本历史', 'History') }), _jsxs("div", { className: "ms-doc-versions", children: [versions.map(v => _jsxs("button", { "aria-pressed": v.revision === snapshot?.revision, onClick: () => void api.getDocVersion(id, v.revision).then(setSnapshot, fail), children: ["v", v.revision, " \u00B7 ", v.author, _jsx("br", {}), new Date(v.updatedAt).toLocaleString()] }, v.revision)), versions.length >= 20 && versions.at(-1).revision > 1 &&
                                _jsx("button", { onClick: () => void loadVersions(versions.at(-1).revision).catch(fail), children: t('更早', 'Earlier') })] }), snapshot && _jsx(HistoryPaper, { api: api, doc: snapshot }), _jsxs("div", { className: "ms-doc-actions", children: [_jsx("span", { role: "status", children: notice }), _jsx("button", { onClick: () => history.current?.close(), children: t('关闭', 'Close') }), _jsx("button", { className: "ms-doc-accept", disabled: busy || !snapshot || snapshot.revision === doc.revision, onClick: () => void restore('history'), children: t('恢复为新版本', 'Restore as new version') })] })] })] });
}
function Source({ doc, title, zh }) {
    if (doc.format === 'markdown') {
        return _jsx("pre", { className: "ms-doc-source", children: bodiesToMarkdown(doc.blocks, key => `../assets/${key}.webp`) });
    }
    if (doc.rawHtml !== undefined) {
        return _jsx("pre", { className: "ms-doc-source", children: doc.rawHtml });
    }
    try {
        const html = renderDocument(doc, title, key => `blob:managed/${key}.webp`);
        return _jsx("pre", { className: "ms-doc-source", children: html.replaceAll('<img src="blob:managed/', '<img src="../assets/') });
    }
    catch {
        return _jsx("p", { role: "alert", children: zh ? '当前内容超限或无效，请缩小后重试' : 'Content is too large or invalid.' });
    }
}
function HistoryPaper({ doc, api }) {
    const [images, setImages] = useState(new Map());
    useEffect(() => {
        let alive = true;
        const ids = new Set(doc.blocks.flatMap(b => b.kind === 'image' ? [b.assetId] : []));
        void Promise.all([...ids].map(async (id) => [id, await api.getDocThumbnail(doc.workId, id).catch(() => '')]))
            .then(entries => { if (alive)
            setImages(new Map(entries)); });
        return () => { alive = false; };
    }, [api, doc]);
    const html = doc.blocks.map(b => renderBody(b, id => images.get(id) ?? '')).join('');
    return _jsx("div", { className: "ms-doc-reading", dangerouslySetInnerHTML: { __html: html } });
}
//# sourceMappingURL=doc-canvas.js.map