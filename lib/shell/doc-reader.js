import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/**
 * The reading face of a document: the same page the export writes, drawn in a
 * real browser document instead of in the editor.
 *
 * A styled `<div>` inherits the studio's chrome; an iframe does not. That is
 * the point. The page gets its own width, its own scroll, its own typography
 * and its own light/dark reading theme, so what is on screen is what the
 * reader receives when the file is opened in a browser. The sandbox keeps the
 * document inert: images and links work, scripts do not.
 */
import { useEffect, useState } from 'react';
import { renderDocument } from '../shared/doc-sanitize.js';
/** Render the whole standalone page, with stored images inlined. */
export async function documentHtml(api, doc, title) {
    const urls = new Map();
    for (const block of doc.blocks) {
        if (block.kind !== 'image')
            continue;
        urls.set(block.assetId, await api.getDocThumbnail(doc.workId, block.assetId).catch(() => ''));
    }
    return renderDocument(doc, title, id => urls.get(id) ?? '');
}
/**
 * Open the page in a browser tab, the way an editor's “Open in browser” does.
 * The blob URL is kept alive long enough for the new tab to load it.
 */
export function openDocument(html) {
    const url = URL.createObjectURL(new Blob([html], { type: 'text/html;charset=utf-8' }));
    // An anchor click is not a popup: it opens from the same user gesture, and
    // `noopener` keeps the new tab from holding a handle on the studio.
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
/**
 * Pin the page to the studio's theme so the reading face does not flip, and
 * send links to a new tab so a click never replaces the document being read.
 */
function themeHtml(html) {
    const theme = hostTheme();
    return html
        .replace('<html ', `<html data-doc-theme="${theme}" `)
        .replaceAll('<a ', '<a target="_blank" rel="noopener noreferrer" ');
}
export function DocReader({ api, doc, title, zh }) {
    const [state, setState] = useState('loading');
    useEffect(() => {
        let alive = true;
        setState('loading');
        void documentHtml(api, doc, title).then(html => { if (alive)
            setState(themeHtml(html)); }, () => { if (alive)
            setState('error'); });
        return () => { alive = false; };
    }, [api, doc, title]);
    if (state === 'loading') {
        return (_jsx("div", { className: "ms-doc-reader", "data-reader": "loading", "aria-busy": "true", children: _jsxs("div", { className: "ms-doc-reader-skeleton", "aria-hidden": "true", children: [_jsx("span", {}), _jsx("span", {}), _jsx("span", {}), _jsx("span", {}), _jsx("span", {})] }) }));
    }
    if (state === 'error') {
        return (_jsx("div", { className: "ms-doc-reader", "data-reader": "error", role: "alert", children: _jsx("p", { children: zh ? '当前内容超限或无效，无法渲染阅读视图。' : 'This document is too large or invalid to render.' }) }));
    }
    return (_jsx("div", { className: "ms-doc-reader", "data-reader": "ready", children: _jsx("iframe", { className: "ms-doc-reader-frame", title: zh ? `阅读视图 · ${title}` : `Reading view · ${title}`, srcDoc: state, sandbox: "allow-popups allow-popups-to-escape-sandbox", referrerPolicy: "no-referrer" }) }));
}
//# sourceMappingURL=doc-reader.js.map