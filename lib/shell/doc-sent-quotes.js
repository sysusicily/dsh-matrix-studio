import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/**
 * Cursor-style inline quote chips prepended inside each sent user message
 * bubble in the native chat transcript.
 *
 * When the user quotes passages or images from the reading view and sends a
 * prompt (e.g. "解释下"), the host injects the full protocol silently on
 * `agent/pre-step`. This module pairs that sent turn with its quoted items and
 * portals compact inline chips (`≡ 摘录… #1  ≡ 摘录… #2  解释下`) directly at
 * the start of that exact user message bubble.
 */
import { memo, useLayoutEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { DOC_CONTEXT_MARKER } from '../shared/doc.js';
import { asRecord } from './session-mirror.js';
import { studioStorage } from './view-state.js';
export function quoteKindMeta(kind, zh) {
    switch (kind) {
        case 'image': return { icon: '🖼', label: zh ? '图片' : 'Image' };
        case 'table': return { icon: '⊞', label: zh ? '表格' : 'Table' };
        case 'table-row': return { icon: '▤', label: zh ? '表格行' : 'Table row' };
        case 'table-col': return { icon: '▥', label: zh ? '表格列' : 'Table col' };
        case 'table-cell': return { icon: '▫', label: zh ? '单元格' : 'Cell' };
        case 'svg': return { icon: '◈', label: zh ? '图表' : 'Chart' };
        case 'card': return { icon: '▭', label: zh ? '卡片' : 'Card' };
        case 'grid': return { icon: '◫', label: zh ? '区块组' : 'Group' };
        case 'callout': return { icon: '❝', label: zh ? '提示块' : 'Callout' };
        case 'hero': return { icon: '✦', label: zh ? '封面' : 'Cover' };
        case 'code': return { icon: '</>', label: zh ? '代码' : 'Code' };
        case 'block': return { icon: '▢', label: zh ? '区块' : 'Block' };
        default: return { icon: '≡', label: zh ? '文字' : 'Text' };
    }
}
export function inferAnchorKind(anchor, explicit) {
    if (explicit && explicit !== 'image')
        return explicit;
    if (anchor.table) {
        if (anchor.table.scope === 'row')
            return 'table-row';
        if (anchor.table.scope === 'col')
            return 'table-col';
        if (anchor.table.scope === 'cell')
            return 'table-cell';
        return 'table';
    }
    if (anchor.html) {
        if (/^<table[\s>]/i.test(anchor.html))
            return 'table';
        if (/^<svg[\s>]/i.test(anchor.html))
            return 'svg';
        if (/^<pre[\s>]/i.test(anchor.html))
            return 'code';
        if (/class="[^"]*\bhero\b/i.test(anchor.html))
            return 'hero';
        if (/class="[^"]*\b(?:stats|grid-[234])\b/i.test(anchor.html))
            return 'grid';
        if (/class="[^"]*\b(?:stat|card|frame)\b/i.test(anchor.html))
            return 'card';
        if (/class="[^"]*\b(?:callout|summary-box|banner|pull-quote)\b|^<blockquote[\s>]/i.test(anchor.html))
            return 'callout';
        return 'block';
    }
    if (anchor.leafId === anchor.blockId && anchor.quote.includes(' | '))
        return 'table';
    return 'text';
}
const STORAGE_PREFIX = 'ms-doc-sent-quotes:';
const MAX_STORED_RECORDS = 100;
function legacySessionStorage() {
    try {
        const ss = globalThis.window?.sessionStorage ?? globalThis.sessionStorage;
        if (ss && typeof ss.getItem === 'function' && typeof ss.setItem === 'function')
            return ss;
    }
    catch { /* Unavailable in restricted contexts. */ }
    return undefined;
}
export function loadSentQuotes(sessionId) {
    if (!sessionId)
        return [];
    const key = `${STORAGE_PREFIX}${sessionId}`;
    try {
        const primary = studioStorage();
        let raw = primary.getItem(key);
        // Migrate legacy sessionStorage entries into persistent localStorage on first read.
        if (!raw) {
            const legacy = legacySessionStorage();
            const legacyRaw = legacy?.getItem(key);
            if (legacyRaw) {
                raw = legacyRaw;
                try {
                    primary.setItem(key, legacyRaw);
                }
                catch { /* Non-fatal. */ }
            }
        }
        if (!raw)
            return [];
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : [];
    }
    catch {
        return [];
    }
}
export function saveSentQuotes(sessionId, records) {
    if (!sessionId)
        return;
    const key = `${STORAGE_PREFIX}${sessionId}`;
    const payload = JSON.stringify(records.slice(-MAX_STORED_RECORDS));
    try {
        studioStorage().setItem(key, payload);
    }
    catch { /* Private browsing or unavailable storage is non-fatal. */ }
}
function contentText(content) {
    if (typeof content === 'string')
        return content;
    if (!Array.isArray(content))
        return '';
    return content
        .map(part => {
        const block = asRecord(part);
        return block?.type === 'text' && typeof block.text === 'string' ? block.text : '';
    })
        .join('');
}
/**
 * Reconstruct historical sent quote records from persisted session mirror events
 * (e.g. after a plugin restart or storage clear).
 */
export function recoverSentQuotesFromEntries(entries, sessionId) {
    const recovered = [];
    let currentPrompt;
    for (const entry of entries) {
        if (entry.type !== 'event')
            continue;
        const ev = entry.event;
        if (ev.sessionId !== undefined && ev.sessionId !== sessionId)
            continue;
        if (ev.type === 'turn/end') {
            currentPrompt = undefined;
            continue;
        }
        if (ev.type !== 'user/message')
            continue;
        const data = asRecord(ev.data);
        const message = asRecord(data?.message);
        const rawText = contentText(message?.content ?? data?.content ?? data?.text);
        if (!rawText)
            continue;
        const markerIdx = rawText.indexOf(DOC_CONTEXT_MARKER);
        if (markerIdx < 0) {
            const rawId = message?.id ?? data?.id ?? data?.messageId;
            const messageId = typeof rawId === 'string' && rawId.length > 0 ? rawId : undefined;
            const trimmed = rawText.trim();
            if (trimmed || messageId)
                currentPrompt = { messageId, messageText: trimmed };
            continue;
        }
        // Context message (either combined with user prompt or injected as a second user message)
        const beforeMarker = rawText.slice(0, markerIdx).trim();
        const rawId = message?.id ?? data?.id ?? data?.messageId;
        const fallbackId = typeof rawId === 'string' && rawId.length > 0 ? rawId : undefined;
        const promptMeta = beforeMarker
            ? { messageId: fallbackId, messageText: beforeMarker }
            : currentPrompt;
        const afterMarker = rawText.slice(markerIdx + DOC_CONTEXT_MARKER.length).trimStart();
        const firstLine = afterMarker.split(/\r?\n/, 1)[0]?.trim();
        if (!firstLine || !firstLine.startsWith('{'))
            continue;
        try {
            const payload = JSON.parse(firstLine);
            let ranges = Array.isArray(payload.ranges) ? payload.ranges : [];
            let images = Array.isArray(payload.images) ? payload.images : [];
            if (ranges.length === 0 && images.length === 0 && Array.isArray(payload.targets) && payload.targets.length > 0) {
                ranges = payload.targets
                    .filter(t => t.type !== 'image' && typeof t.quote === 'string' && t.quote.length > 0)
                    .map(t => ({
                    rangeId: `t-${t.target}`,
                    blockId: t.blockId ?? '',
                    leafId: t.blockId ?? '',
                    baseRevision: 1,
                    start: 0,
                    end: (t.quote ?? '').length,
                    quote: t.quote ?? '',
                    ...(t.table ? { table: t.table } : {}),
                }));
                images = payload.targets
                    .filter(t => t.type === 'image')
                    .map((t, idx) => ({
                    refId: `img-${t.target}`,
                    ordinal: idx + 1,
                    blockId: t.blockId ?? '',
                    baseRevision: 1,
                    assetId: t.assetId ?? '',
                    sha256: t.assetId ?? '',
                    mime: 'image/webp',
                    width: 0,
                    height: 0,
                    alt: t.alt ?? '',
                }));
            }
            if (ranges.length === 0 && images.length === 0)
                continue;
            const items = quoteItemsOf(ranges, images);
            if (items.length === 0)
                continue;
            recovered.push({
                id: typeof payload.requestId === 'string' && payload.requestId ? payload.requestId : `rec:${recovered.length}`,
                ...(promptMeta?.messageId ? { messageId: promptMeta.messageId } : {}),
                messageText: promptMeta?.messageText ?? '',
                items,
            });
        }
        catch { /* Ignore malformed historical context lines. */ }
    }
    return recovered;
}
function recordSignature(r) {
    const itemSig = r.items.map(it => it.kind === 'image' ? `img:${it.refId}` : `txt:${it.rangeId}`).join(',');
    return `${r.messageId ?? ''}|${normalize(r.messageText)}|${itemSig}`;
}
/** Merge recovered historical quote records into existing records without duplicates. */
export function mergeSentQuotes(existing, recovered) {
    if (recovered.length === 0)
        return [...existing];
    const byId = new Set(existing.map(r => r.id));
    const byMsgId = new Set(existing.map(r => r.messageId).filter((id) => Boolean(id)));
    const bySig = new Set(existing.map(recordSignature));
    const next = [...existing];
    let changed = false;
    for (const rec of recovered) {
        const sig = recordSignature(rec);
        if (byId.has(rec.id) || (rec.messageId && byMsgId.has(rec.messageId)) || bySig.has(sig))
            continue;
        byId.add(rec.id);
        if (rec.messageId)
            byMsgId.add(rec.messageId);
        bySig.add(sig);
        next.push(rec);
        changed = true;
    }
    return changed ? next : [...existing];
}
export function quoteItemsOf(ranges, images, anchorKinds) {
    return [
        ...ranges.map(item => ({
            kind: 'text',
            rangeId: item.rangeId,
            quote: item.quote,
            objectKind: inferAnchorKind(item, anchorKinds?.get(item.rangeId)),
        })),
        ...images.map(item => ({ kind: 'image', refId: item.refId, ordinal: item.ordinal, alt: item.alt })),
    ];
}
/** Extract message id and plain text from a `user/message` mirror entry, if present. */
export function extractUserMessageMeta(entries, fromIndex) {
    for (let i = fromIndex; i < entries.length; i++) {
        const event = entries[i]?.event;
        if (event?.type !== 'user/message')
            continue;
        const data = asRecord(event.data);
        const message = asRecord(data?.message);
        const rawId = message?.id ?? data?.id ?? data?.messageId;
        const messageId = typeof rawId === 'string' && rawId.length > 0 ? rawId : undefined;
        const content = message?.content ?? data?.content ?? data?.text;
        const rawText = contentText(content).trim();
        if (rawText.startsWith(DOC_CONTEXT_MARKER))
            continue;
        const markerIdx = rawText.indexOf(DOC_CONTEXT_MARKER);
        const text = markerIdx >= 0 ? rawText.slice(0, markerIdx).trim() : rawText;
        if (text || messageId)
            return { messageId, messageText: text };
    }
    return { messageText: '' };
}
function insideExcluded(el) {
    return el.closest('[contenteditable="true"], textarea, button, svg, .ms-doc-refs, .ms-doc-inline-quotes') !== null;
}
function normalize(text) {
    return text.replace(/\s+/g, ' ').trim();
}
/** Visible text of an element excluding any already-injected inline quote chips. */
function ownText(el) {
    let out = '';
    const walker = el.ownerDocument.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        const parent = node.parentElement;
        if (parent && parent.closest('.ms-doc-inline-quotes'))
            continue;
        out += node.nodeValue ?? '';
    }
    return normalize(out);
}
/** Descend into the innermost text-bearing block (`<p>` / `<div>` / `<span>`) so chips sit inline before the prompt. */
function innermostTextTarget(container, needle) {
    if (!needle)
        return container;
    const walker = container.ownerDocument.createTreeWalker(container, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        const parent = node.parentElement;
        if (!parent || parent.closest('.ms-doc-inline-quotes') || parent.closest('button, svg'))
            continue;
        if (!normalize(node.nodeValue ?? ''))
            continue;
        const block = parent.closest('p, div, span, li, pre, blockquote');
        if (block && container.contains(block) && ownText(block).includes(needle))
            return block;
        return parent;
    }
    return container;
}
/** Locate the exact inline text target inside the matching user message bubble. */
function findUserMessageTarget(native, record, occurrence) {
    const needle = normalize(record.messageText);
    // 1. Exact message ID match if the host stamps `data-message-id` / `data-id` / `id`.
    if (record.messageId) {
        const escaped = typeof CSS !== 'undefined' && typeof CSS.escape === 'function'
            ? CSS.escape(record.messageId)
            : record.messageId.replace(/["\\]/g, '\\$&');
        const byId = native.querySelector(`[data-message-id="${escaped}"], [data-id="${escaped}"], #${escaped}`);
        if (byId && !insideExcluded(byId))
            return innermostTextTarget(byId, needle);
    }
    const seen = new Set();
    const explicitMatches = [];
    // 2. Explicit user-role containers in the host chat DOM.
    const explicit = native.querySelectorAll('[data-role="user"], [data-message-role="user"], [data-sender="user"], [data-author="user"], '
        + '[class*="user-message" i], [class*="userMessage"], [class*="UserMessage"], [class*="message-user" i]');
    for (const el of Array.from(explicit)) {
        if (insideExcluded(el))
            continue;
        const text = ownText(el);
        if ((!needle || text.includes(needle)) && !seen.has(el)) {
            seen.add(el);
            explicitMatches.push(el);
        }
    }
    const pickedExplicit = !needle ? explicitMatches.at(-1) : explicitMatches[occurrence];
    if (pickedExplicit)
        return innermostTextTarget(pickedExplicit, needle);
    if (!needle)
        return undefined;
    // 3. Fallback: walk text nodes outside the composer and pick the tightest
    // element matching the sent user message text.
    const candidates = [];
    const walker = native.ownerDocument.createTreeWalker(native, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        const parent = node.parentElement;
        if (!parent || insideExcluded(parent))
            continue;
        if (!normalize(node.nodeValue ?? ''))
            continue;
        let el = parent;
        while (el && el !== native) {
            if (el.matches('p, div, span, article, li, section, blockquote, pre')) {
                if ((el.textContent?.length ?? 0) > needle.length + 240)
                    break;
                const text = ownText(el);
                if (text === needle || (text.includes(needle) && text.length <= needle.length + 60)) {
                    const hasTighterChild = Array.from(el.children).some(child => child.nodeType === 1
                        && !child.classList.contains('ms-doc-inline-quotes')
                        && ownText(child).includes(needle));
                    if (!hasTighterChild && !seen.has(el)) {
                        seen.add(el);
                        candidates.push(el);
                    }
                    break;
                }
                if (text.length > needle.length + 120)
                    break;
            }
            el = el.parentElement;
        }
    }
    return candidates[occurrence] ?? candidates.at(-1);
}
function clampLabel(text, max = 18) {
    const clean = text.replace(/\s+/g, ' ').trim();
    const chars = Array.from(clean);
    return chars.length <= max ? clean : `${chars.slice(0, max).join('')}…`;
}
function InlineQuoteChips({ record, zh, onLocate }) {
    return _jsx(_Fragment, { children: record.items.map((item, idx) => {
            if (item.kind === 'image') {
                const meta = quoteKindMeta('image', zh);
                return (_jsxs("button", { type: "button", className: "ms-doc-q-chip", "data-kind": "image", "data-sent-quote": record.id, title: item.alt || (zh ? `图片 ${item.ordinal}` : `Image ${item.ordinal}`), onClick: e => { e.stopPropagation(); onLocate?.(item); }, children: [_jsx("span", { className: "ms-doc-q-ico", "aria-hidden": "true", children: meta.icon }), _jsx("span", { className: "ms-doc-q-label", children: clampLabel(item.alt || `${meta.label}${item.ordinal}`, 14) }), _jsx("span", { className: "ms-doc-q-tag", children: zh ? `图片${item.ordinal}` : `Img${item.ordinal}` })] }, item.refId));
            }
            const kind = item.objectKind ?? 'text';
            const meta = quoteKindMeta(kind, zh);
            const tag = kind === 'text' ? `#${idx + 1}` : meta.label;
            return (_jsxs("button", { type: "button", className: "ms-doc-q-chip", "data-kind": kind, "data-sent-quote": record.id, title: kind === 'text' ? item.quote : `[${meta.label}] ${item.quote}`, onClick: e => { e.stopPropagation(); onLocate?.(item); }, children: [_jsx("span", { className: "ms-doc-q-ico", "aria-hidden": "true", children: meta.icon }), _jsx("span", { className: "ms-doc-q-label", children: clampLabel(item.quote) }), _jsx("span", { className: "ms-doc-q-tag", children: tag })] }, item.rangeId));
        }) });
}
/**
 * Portal Cursor-style inline quote chips directly into the start of each
 * matching user message bubble in the native chat transcript.
 */
export const SentQuotesOverlay = memo(function SentQuotesOverlay({ stageRef, records, zh, onLocate }) {
    const [mounts, setMounts] = useState(() => new Map());
    useLayoutEffect(() => {
        const stage = stageRef.current;
        if (!stage || records.length === 0) {
            setMounts(prev => (prev.size === 0 ? prev : new Map()));
            return;
        }
        const native = stage.querySelector('.ms-doc-chat-native') ?? stage;
        const hosts = new Map();
        const hostRefs = new Map();
        let disposed = false;
        let scheduledRaf;
        let scheduledTimer;
        let lastSyncAt = 0;
        const observe = () => {
            if (!disposed)
                mo?.observe(native, { childList: true, subtree: true });
        };
        const sync = () => {
            if (disposed)
                return;
            lastSyncAt = Date.now();
            // Fast path: if every quote host is still attached inside the chat container, skip DOM walking.
            if (records.every(r => {
                const h = hostRefs.get(r.id)?.deref() ?? hosts.get(r.id);
                return Boolean(h && h.isConnected && native.contains(h));
            })) {
                return;
            }
            mo?.disconnect();
            try {
                const next = new Map();
                const counts = new Map();
                const claimedTargets = new Set();
                for (const record of records) {
                    const key = record.messageId || normalize(record.messageText);
                    const occurrence = counts.get(key) ?? 0;
                    counts.set(key, occurrence + 1);
                    const target = findUserMessageTarget(native, record, occurrence);
                    if (!target || claimedTargets.has(target))
                        continue;
                    claimedTargets.add(target);
                    let host = hostRefs.get(record.id)?.deref() ?? hosts.get(record.id);
                    if (!host) {
                        host = document.createElement('span');
                        host.className = 'ms-doc-inline-quotes';
                        host.dataset.sentHost = record.id;
                        hosts.set(record.id, host);
                    }
                    hostRefs.set(record.id, new WeakRef(host));
                    if (host.parentElement !== target) {
                        target.insertBefore(host, target.firstChild);
                    }
                    next.set(record.id, host);
                }
                for (const [id, host] of hosts) {
                    if (!next.has(id)) {
                        host.remove();
                        hosts.delete(id);
                        hostRefs.delete(id);
                    }
                }
                setMounts(prev => {
                    if (prev.size === next.size && Array.from(next.entries()).every(([k, v]) => prev.get(k) === v))
                        return prev;
                    return next;
                });
            }
            finally {
                observe();
            }
        };
        const runInRaf = () => {
            if (disposed || scheduledRaf !== undefined)
                return;
            scheduledRaf = requestAnimationFrame(() => {
                scheduledRaf = undefined;
                sync();
            });
        };
        const scheduleSync = () => {
            if (disposed || scheduledRaf !== undefined || scheduledTimer !== undefined)
                return;
            const elapsed = Date.now() - lastSyncAt;
            if (elapsed >= 150) {
                runInRaf();
            }
            else {
                scheduledTimer = setTimeout(() => {
                    scheduledTimer = undefined;
                    runInRaf();
                }, 150 - elapsed);
            }
        };
        const isAssistantStreamingNode = (el) => {
            if (!el)
                return false;
            return el.closest('[data-role="assistant"], [data-message-role="assistant"], [class*="assistant-message" i], [class*="assistant_message" i]') !== null;
        };
        const mo = typeof MutationObserver === 'function'
            ? new MutationObserver(mutations => {
                const relevant = mutations.some(m => {
                    const node = m.target;
                    const el = node.nodeType === 1 ? node : node.parentElement;
                    if (!el)
                        return true;
                    if (el.closest('.ms-doc-inline-quotes') !== null)
                        return false;
                    if (isAssistantStreamingNode(el))
                        return false;
                    return true;
                });
                if (relevant)
                    scheduleSync();
            })
            : undefined;
        sync();
        runInRaf();
        observe();
        return () => {
            disposed = true;
            if (scheduledRaf !== undefined)
                cancelAnimationFrame(scheduledRaf);
            if (scheduledTimer !== undefined)
                clearTimeout(scheduledTimer);
            mo?.disconnect();
            for (const host of hosts.values())
                host.remove();
            hostRefs.clear();
        };
    }, [records, stageRef]);
    return _jsx(_Fragment, { children: records.map(record => {
            const host = mounts.get(record.id);
            return host ? createPortal(_jsx(InlineQuoteChips, { record: record, zh: zh, onLocate: onLocate }, record.id), host, record.id) : null;
        }) });
});
//# sourceMappingURL=doc-sent-quotes.js.map