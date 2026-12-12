import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/**
 * The reading face of a document: the same page the export writes, drawn in a
 * real browser document inside a scriptless iframe.
 *
 * The sandbox keeps the document inert (`allow-scripts` is never granted),
 * while `allow-same-origin` lets this shell read the user's text selection so
 * any passage — inside headings, cards, callouts, tables, or custom HTML — can
 * be quoted directly into the conversation.
 */
import React, { useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { docId } from '../shared/doc.js';
import { renderDocument } from '../shared/doc-sanitize.js';
import { captureRanges, findHighlight, paperRange, selectRange } from './doc-selection.js';
const READER_EXTRA_CSS = `
::highlight(doc-ref){background:color-mix(in srgb,var(--doc-accent,#2563eb) 26%,transparent)}
img{cursor:zoom-in;transition:outline-color .15s ease}
img[data-asset]{cursor:pointer}
img[data-attached]{outline:2px solid #d09c2e;outline-offset:3px}
img[data-picked]{outline:2px solid var(--doc-accent,#2563eb);outline-offset:3px}
.doc-empty-hint{margin:2.4em 0;padding:1.8em 1.6em;border-radius:16px;border:1.5px dashed var(--doc-line);background:var(--doc-wash);text-align:center;color:var(--doc-ink-faint);font-size:.95em;line-height:1.75}
.doc-empty-hint strong{display:block;margin-bottom:.35em;color:var(--doc-ink-soft);font-size:1.05em}
`;
/** Render the whole standalone page, with stored images inlined. */
export async function documentHtml(api, doc, title, options) {
    const urls = new Map();
    for (const block of doc.blocks) {
        if (block.kind !== 'image')
            continue;
        urls.set(block.assetId, await api.getDocThumbnail(doc.workId, block.assetId).catch(() => ''));
    }
    return renderDocument(doc, title, id => urls.get(id) ?? '', options);
}
/**
 * Open the page in a browser tab, the way an editor's “Open in browser” does.
 * The blob URL is kept alive long enough for the new tab to load it.
 */
export function openDocument(html) {
    const url = URL.createObjectURL(new Blob([html], { type: 'text/html;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
/** Parse the host colour tokens; unknown values fall back to the OS scheme. */
function hostTheme() {
    const read = (input) => {
        const value = input.trim();
        if (value.length === 0)
            return undefined;
        if (value.startsWith('#')) {
            const hex = value.slice(1);
            const full = hex.length === 3 ? [...hex].map(char => char + char).join('') : hex;
            if (full.length < 6)
                return undefined;
            const channels = [0, 2, 4].map(at => Number.parseInt(full.slice(at, at + 2), 16));
            if (channels.some(Number.isNaN))
                return undefined;
            return (channels[0] * 0.299 + channels[1] * 0.587 + channels[2] * 0.114) / 255;
        }
        const rgb = /rgba?\(([^)]+)\)/.exec(value);
        if (rgb === null)
            return undefined;
        const channels = (rgb[1] ?? '').split(/[\s,/]+/).slice(0, 3).map(Number);
        if (channels.length < 3 || channels.some(Number.isNaN))
            return undefined;
        return (channels[0] * 0.299 + channels[1] * 0.587 + channels[2] * 0.114) / 255;
    };
    try {
        const root = getComputedStyle(document.documentElement);
        const token = read(root.getPropertyValue('--dsw-alias-bg-base'));
        const page = read(getComputedStyle(document.body).backgroundColor);
        const luminance = token ?? page;
        if (luminance !== undefined)
            return luminance < 0.5 ? 'dark' : 'light';
    }
    catch { /* A host without computed styles still gets a readable page. */ }
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches === true ? 'dark' : 'light';
}
function isBlankDoc(doc) {
    return doc.blocks.every(block => block.kind === 'paragraph' && block.leaf.runs.every(run => 'break' in run ? false : run.text.trim().length === 0));
}
/**
 * Pin the page to the studio's theme, inject reader-only highlight styles, and
 * send external links to a new tab so a click never replaces the document.
 */
function prepareReaderHtml(html, doc, zh) {
    const theme = hostTheme();
    let out = html
        .replace('<html ', `<html data-doc-theme="${theme}" `)
        .replace('</style>', `${READER_EXTRA_CSS}</style>`)
        .replace(/<a ([^>]*href="(?:https?:|mailto:))/gi, '<a target="_blank" rel="noopener noreferrer" $1');
    if (isBlankDoc(doc)) {
        const hint = zh
            ? '<div class="doc-empty-hint"><strong>准备开始创作</strong>在左侧向写作助手描述你想生成的文档，AI 会自动排版出色彩丰富、层次清晰的 HTML 页面。<br>生成后，选中页面中任意文字即可「添加到对话」继续局部修改。</div>'
            : '<div class="doc-empty-hint"><strong>Ready to create</strong>Describe the document you want in the chat panel. Select any text in the rendered page to quote it into the conversation.</div>';
        out = out.replace('<div class="doc-content">', `<div class="doc-content">${hint}`);
    }
    return out;
}
export const DocReader = React.forwardRef(function DocReader({ api, doc, title, zh, zoom = 100, ranges = [], images = [], onAppend }, ref) {
    const t = (cn, en) => zh ? cn : en;
    const [state, setState] = useState('loading');
    const [bar, setBar] = useState();
    const [pickedImage, setPickedImage] = useState();
    const [lightbox, setLightbox] = useState();
    const [notice, setNotice] = useState('');
    const containerRef = useRef(null);
    const frameRef = useRef(null);
    const bookmarkRef = useRef();
    const docRef = useRef(doc);
    const rangesRef = useRef(ranges);
    const imagesRef = useRef(images);
    const onAppendRef = useRef(onAppend);
    const pickedImageRef = useRef();
    const quotingRef = useRef(false);
    docRef.current = doc;
    rangesRef.current = ranges;
    imagesRef.current = images;
    onAppendRef.current = onAppend;
    pickedImageRef.current = pickedImage;
    const frameDoc = () => {
        try {
            return frameRef.current?.contentDocument ?? undefined;
        }
        catch {
            return undefined;
        }
    };
    const contentRoot = () => frameDoc()?.querySelector('.doc-content') ?? undefined;
    const syncHighlights = useCallback(() => {
        const idoc = frameDoc();
        const root = contentRoot();
        if (!idoc || !root)
            return;
        const attachedAssets = new Set(imagesRef.current.map(item => item.assetId));
        const attachedBlocks = new Set(imagesRef.current.map(item => item.blockId));
        for (const img of Array.from(root.querySelectorAll('img'))) {
            const assetId = img.dataset.asset ?? '';
            const blockId = img.closest('[data-block]')?.dataset.block ?? '';
            const key = assetId || `${blockId}:${img.getAttribute('src') ?? ''}`;
            const isAttached = (assetId && attachedAssets.has(assetId)) || (!assetId && blockId && attachedBlocks.has(blockId));
            if (isAttached)
                img.dataset.attached = '';
            else
                delete img.dataset.attached;
            if (pickedImage?.key === key)
                img.dataset.picked = '';
            else
                delete img.dataset.picked;
        }
        const win = idoc.defaultView;
        const registry = win?.CSS?.highlights;
        const HighlightCtor = win?.Highlight ?? globalThis.Highlight;
        if (!registry || !HighlightCtor)
            return;
        const found = rangesRef.current
            .map(anchor => findHighlight(root, docRef.current.blocks, anchor))
            .filter((r) => r !== undefined);
        if (found.length > 0)
            registry.set('doc-ref', new HighlightCtor(...found));
        else
            registry.delete('doc-ref');
    }, [pickedImage]);
    useImperativeHandle(ref, () => ({
        reveal(id) {
            const root = contentRoot();
            if (!root)
                return;
            const anchor = rangesRef.current.find(item => item.rangeId === id);
            if (anchor) {
                const range = findHighlight(root, docRef.current.blocks, anchor);
                if (range) {
                    selectRange(range);
                    const target = range.startContainer.nodeType === 1
                        ? range.startContainer
                        : range.startContainer.parentElement;
                    target?.scrollIntoView({ block: 'center', behavior: 'smooth' });
                }
                return;
            }
            const image = imagesRef.current.find(item => item.refId === id);
            if (image) {
                const img = root.querySelector(`img[data-asset="${CSS.escape(image.assetId)}"]`)
                    ?? root.querySelector(`[data-block="${CSS.escape(image.blockId)}"] img`);
                img?.scrollIntoView({ block: 'center', behavior: 'smooth' });
            }
        },
    }));
    useEffect(() => {
        let alive = true;
        setState('loading');
        setBar(undefined);
        setPickedImage(undefined);
        void documentHtml(api, doc, title, { annotate: true }).then(html => { if (alive)
            setState(prepareReaderHtml(html, doc, zh)); }, () => { if (alive)
            setState('error'); });
        return () => { alive = false; };
    }, [api, doc, title, zh]);
    const measureBar = useCallback((rect) => {
        const container = containerRef.current;
        const frame = frameRef.current;
        if (!container || !frame)
            return;
        const cBox = container.getBoundingClientRect();
        const fBox = frame.getBoundingClientRect();
        if (rect.width === 0 && rect.height === 0) {
            setBar(undefined);
            return;
        }
        const rawTop = fBox.top - cBox.top + rect.top - 42;
        const top = Math.max(8, Math.min(cBox.height - 44, rawTop < 8 ? fBox.top - cBox.top + rect.bottom + 8 : rawTop));
        const rawLeft = fBox.left - cBox.left + rect.left + rect.width / 2 - 58;
        const left = Math.max(8, Math.min(Math.max(8, cBox.width - 136), rawLeft));
        setBar({ top, left });
    }, []);
    const updateSelection = useCallback(() => {
        const root = contentRoot();
        if (!root) {
            setBar(undefined);
            return;
        }
        const range = paperRange(root);
        if (range && !range.collapsed && range.toString().trim().length > 0) {
            bookmarkRef.current = range.cloneRange();
            setPickedImage(undefined);
            const rect = range.getBoundingClientRect();
            const box = (rect.width === 0 && rect.height === 0 ? range.getClientRects()[0] : undefined) ?? rect;
            measureBar(box);
            return;
        }
        bookmarkRef.current = undefined;
        if (!pickedImageRef.current)
            setBar(undefined);
    }, [measureBar]);
    const quoteCurrent = useCallback(async () => {
        if (quotingRef.current)
            return;
        quotingRef.current = true;
        const append = onAppendRef.current;
        const root = contentRoot();
        if (!append || !root) {
            quotingRef.current = false;
            return;
        }
        setNotice('');
        try {
            const picked = pickedImageRef.current;
            if (picked) {
                const block = docRef.current.blocks.find(b => b.id === picked.blockId);
                if (!block)
                    return;
                if (imagesRef.current.some(item => item.blockId === block.id)) {
                    throw new Error(t('该图片已引用', 'Image already attached'));
                }
                if (imagesRef.current.length >= 4) {
                    throw new Error(t('最多引用 4 张图', 'Limit: four images'));
                }
                const ordinal = [1, 2, 3, 4].find(n => !imagesRef.current.some(item => item.ordinal === n));
                if (block.kind === 'image' && picked.assetId) {
                    const asset = await api.getDocAsset(docRef.current.workId, block.assetId);
                    setPickedImage(undefined);
                    setBar(undefined);
                    append([], [{ ...asset, ordinal, refId: docId(), blockId: block.id, baseRevision: block.revision }]);
                    return;
                }
                if (block.kind === 'html') {
                    const mimeMatch = /^data:(image\/(?:png|jpeg|webp));base64,/i.exec(picked.src);
                    const mime = (mimeMatch?.[1]?.toLowerCase() ?? 'image/png');
                    const refId = docId();
                    const imageRef = {
                        refId,
                        ordinal,
                        blockId: block.id,
                        baseRevision: block.revision,
                        assetId: block.id,
                        sha256: '0'.repeat(64),
                        mime,
                        width: Math.max(1, Math.round(picked.width)),
                        height: Math.max(1, Math.round(picked.height)),
                        alt: picked.alt,
                    };
                    const inlineUrls = picked.src ? new Map([[refId, picked.src]]) : undefined;
                    setPickedImage(undefined);
                    setBar(undefined);
                    append([], [imageRef], inlineUrls);
                    return;
                }
                return;
            }
            const range = paperRange(root) ?? bookmarkRef.current;
            if (!range || range.collapsed)
                throw new Error(t('请先选中文字或图片', 'Select text or an image first'));
            const selected = captureRanges(root, docRef.current.blocks, range, rangesRef.current, zh);
            if (!selected.length)
                throw new Error(t('请先选中正文中的文字', 'Select text inside the document'));
            frameDoc()?.getSelection()?.removeAllRanges();
            bookmarkRef.current = undefined;
            setBar(undefined);
            append(selected, []);
        }
        catch (error) {
            setNotice(error instanceof Error ? error.message : String(error));
        }
        finally {
            quotingRef.current = false;
        }
    }, [api, zh]);
    const bindFrame = useCallback(() => {
        const idoc = frameDoc();
        if (!idoc)
            return;
        idoc.documentElement.style.zoom = zoom === 100 ? '' : `${zoom}%`;
        syncHighlights();
    }, [syncHighlights, zoom]);
    useEffect(() => {
        const idoc = frameDoc();
        if (!idoc)
            return;
        idoc.documentElement.style.zoom = zoom === 100 ? '' : `${zoom}%`;
    }, [zoom, state]);
    useEffect(() => {
        syncHighlights();
    }, [ranges, images, pickedImage, state, syncHighlights]);
    useEffect(() => {
        if (!lightbox)
            return;
        const onKey = (event) => {
            if (event.key === 'Escape')
                setLightbox(undefined);
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [lightbox]);
    useEffect(() => {
        if (state === 'loading' || state === 'error')
            return;
        let cleanup;
        const attach = () => {
            cleanup?.();
            const idoc = frameDoc();
            if (!idoc)
                return;
            bindFrame();
            const onPointerUp = () => updateSelection();
            const onSelectionChange = () => updateSelection();
            const onKeyDown = (event) => {
                if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
                    event.preventDefault();
                    void quoteCurrent();
                }
                else if (event.key === 'Escape') {
                    setBar(undefined);
                    setPickedImage(undefined);
                    setLightbox(undefined);
                }
            };
            const onDblClick = (event) => {
                const target = event.target;
                if (target && target.nodeType === 1 && target.matches('img')) {
                    const img = target;
                    const src = img.currentSrc || img.getAttribute('src') || '';
                    if (src) {
                        event.preventDefault();
                        idoc.getSelection()?.removeAllRanges();
                        setBar(undefined);
                        setLightbox({ src, alt: img.getAttribute('alt') ?? '', actual: false });
                    }
                }
            };
            const onClick = (event) => {
                const target = event.target;
                if (target && target.nodeType === 1 && target.matches('img')) {
                    const img = target;
                    const blockEl = img.closest('[data-block]');
                    const blockId = blockEl?.dataset.block;
                    if (blockId) {
                        const assetId = img.dataset.asset;
                        const src = img.currentSrc || img.getAttribute('src') || '';
                        idoc.getSelection()?.removeAllRanges();
                        bookmarkRef.current = undefined;
                        setPickedImage({
                            key: assetId || `${blockId}:${img.getAttribute('src') ?? ''}`,
                            blockId,
                            assetId,
                            src,
                            alt: img.getAttribute('alt') ?? '',
                            width: img.naturalWidth || img.width || 1,
                            height: img.naturalHeight || img.height || 1,
                        });
                        measureBar(img.getBoundingClientRect());
                        return;
                    }
                }
                setPickedImage(undefined);
            };
            const onScroll = () => {
                if (bookmarkRef.current)
                    measureBar(bookmarkRef.current.getBoundingClientRect());
                else
                    setBar(undefined);
            };
            idoc.addEventListener('mouseup', onPointerUp);
            idoc.addEventListener('keyup', onPointerUp);
            idoc.addEventListener('selectionchange', onSelectionChange);
            idoc.addEventListener('keydown', onKeyDown);
            idoc.addEventListener('click', onClick);
            idoc.addEventListener('dblclick', onDblClick);
            idoc.defaultView?.addEventListener('scroll', onScroll, { passive: true });
            cleanup = () => {
                idoc.removeEventListener('mouseup', onPointerUp);
                idoc.removeEventListener('keyup', onPointerUp);
                idoc.removeEventListener('selectionchange', onSelectionChange);
                idoc.removeEventListener('keydown', onKeyDown);
                idoc.removeEventListener('click', onClick);
                idoc.removeEventListener('dblclick', onDblClick);
                idoc.defaultView?.removeEventListener('scroll', onScroll);
            };
        };
        const frame = frameRef.current;
        frame?.addEventListener('load', attach);
        attach();
        return () => {
            frame?.removeEventListener('load', attach);
            cleanup?.();
        };
    }, [state, bindFrame, updateSelection, quoteCurrent, measureBar]);
    if (state === 'loading') {
        return (_jsx("div", { className: "ms-doc-reader", "data-reader": "loading", "aria-busy": "true", children: _jsxs("div", { className: "ms-doc-reader-skeleton", "aria-hidden": "true", children: [_jsx("span", {}), _jsx("span", {}), _jsx("span", {}), _jsx("span", {}), _jsx("span", {})] }) }));
    }
    if (state === 'error') {
        return (_jsx("div", { className: "ms-doc-reader", "data-reader": "error", role: "alert", children: _jsx("p", { children: zh ? '当前内容超限或无效，无法渲染阅读视图。' : 'This document is too large or invalid to render.' }) }));
    }
    return (_jsxs("div", { className: "ms-doc-reader", "data-reader": "ready", ref: containerRef, children: [notice && _jsxs("div", { className: "ms-doc-reader-note", role: "status", children: [_jsx("span", { children: notice }), _jsx("button", { type: "button", "aria-label": t('关闭', 'Dismiss'), onClick: () => setNotice(''), children: "\u00D7" })] }), _jsx("iframe", { ref: frameRef, className: "ms-doc-reader-frame", title: zh ? `阅读视图 · ${title}` : `Reading view · ${title}`, srcDoc: state, sandbox: "allow-same-origin allow-popups allow-popups-to-escape-sandbox", referrerPolicy: "no-referrer" }), bar && onAppend && _jsx("div", { className: "ms-doc-reader-bar", role: "group", "aria-label": t('选区操作', 'Selection'), style: bar, children: _jsx("button", { type: "button", onMouseDown: e => { e.preventDefault(); e.stopPropagation(); void quoteCurrent(); }, onClick: e => { if (e.detail === 0)
                        void quoteCurrent(); }, children: t('添加到对话', 'Add to chat') }) }), lightbox && _jsxs("div", { className: "ms-doc-lightbox", role: "dialog", "aria-modal": "true", "aria-label": t('图片预览', 'Image preview'), onClick: () => setLightbox(undefined), children: [_jsxs("div", { className: "ms-doc-lightbox-tools", onClick: e => e.stopPropagation(), children: [_jsx("button", { type: "button", onClick: () => setLightbox(prev => prev && { ...prev, actual: !prev.actual }), children: lightbox.actual ? t('适应窗口', 'Fit') : t('原始尺寸', '100%') }), _jsx("button", { type: "button", "aria-label": t('关闭', 'Close'), onClick: () => setLightbox(undefined), children: "\u00D7" })] }), _jsx("div", { className: "ms-doc-lightbox-stage", onClick: e => e.stopPropagation(), children: _jsx("img", { src: lightbox.src, alt: lightbox.alt, "data-actual": lightbox.actual ? 'true' : 'false', onDoubleClick: () => setLightbox(prev => prev && { ...prev, actual: !prev.actual }) }) }), _jsxs("div", { className: "ms-doc-lightbox-foot", onClick: e => e.stopPropagation(), children: [lightbox.alt && _jsx("span", { className: "ms-doc-lightbox-alt", children: lightbox.alt }), _jsx("span", { className: "ms-doc-lightbox-hint", children: t('双击切换缩放 · 点击空白或按 Esc 关闭', 'Double-click to zoom · Click outside or press Esc to close') })] })] })] }));
});
//# sourceMappingURL=doc-reader.js.map