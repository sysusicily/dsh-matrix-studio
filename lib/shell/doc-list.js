import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { DOC_BYTES, docId, fits } from '../shared/doc.js';
import { validDocTitle, WORK_TITLE_MAX } from '../shared/work.js';
import { Glyph } from './glyphs.js';
import { useDocActivities } from './session-activity.js';
const ACTIVITY_LABEL = {
    running: 'docActivityRunning',
    waiting: 'docActivityWaiting',
};
const formatLabels = {
    html: 'docHtml', markdown: 'docMarkdown', docx: 'docWord', pptx: 'docPpt',
};
function uniqueTitle(base, works) {
    const titles = new Set(works.map(work => work.title));
    if (!titles.has(base))
        return base;
    const chars = Array.from(new Intl.Segmenter().segment(base), part => part.segment);
    for (let n = 2;; n++) {
        const suffix = ` (${n})`;
        const title = chars.slice(0, WORK_TITLE_MAX - suffix.length).join('') + suffix;
        if (!titles.has(title))
            return title;
    }
}
export function NewDocDialog({ t, api, works, onCancel, onCreated }) {
    const dialog = useRef(null);
    const [title, setTitle] = useState('');
    const [formats, setFormats] = useState();
    const [selectedFormat, setSelectedFormat] = useState('html');
    const [retry, setRetry] = useState(0);
    const [busy, setBusy] = useState(false);
    const [failed, setFailed] = useState(false);
    const sending = useRef(false);
    const composing = useRef(false);
    const attempt = useRef(undefined);
    const valid = validDocTitle(title);
    const enabled = formats?.some(item => item.id === selectedFormat && item.available);
    useLayoutEffect(() => {
        const node = dialog.current;
        node.showModal();
        node.querySelector('input')?.focus();
        return () => node.close();
    }, []);
    useEffect(() => {
        let cancelled = false;
        void api.listDocFormats().then(items => {
            if (!cancelled)
                setFormats(items);
        }, () => { if (!cancelled)
            setFormats([]); });
        return () => { cancelled = true; };
    }, [api, retry]);
    async function submit(event) {
        event.preventDefault();
        if (sending.current || composing.current || !enabled || !valid)
            return;
        sending.current = true;
        setBusy(true);
        setFailed(false);
        try {
            const name = uniqueTitle(title.trim() || t('docUntitled'), works);
            // A lost response must not create another conversation or document on retry.
            if (attempt.current?.title !== name || attempt.current.format !== selectedFormat) {
                const sessionId = await api.createSession?.().catch(() => undefined);
                attempt.current = { title: name, format: selectedFormat, opId: docId(), sessionId };
            }
            const { opId, sessionId } = attempt.current;
            const { work, document } = await api.createDocWork(opId, selectedFormat, name, sessionId);
            onCreated({ ...work, updatedAt: document.updatedAt });
        }
        catch {
            sending.current = false;
            setFailed(true);
            setBusy(false);
        }
    }
    return (_jsx("dialog", { className: "ms-new-doc", ref: dialog, "aria-label": t('docNew'), onCancel: event => { event.preventDefault(); if (!sending.current)
            onCancel(); }, onKeyDown: event => {
            if (event.key === 'Enter' && (composing.current || event.nativeEvent.isComposing || event.keyCode === 229))
                event.preventDefault();
            if (event.key === 'Escape' && !event.nativeEvent.isComposing && !sending.current) {
                event.preventDefault();
                onCancel();
            }
        }, children: _jsxs("form", { onSubmit: submit, children: [_jsx("h2", { children: t('docNew') }), _jsxs("label", { children: [t('docTitle'), _jsx("input", { value: title, disabled: busy, "aria-invalid": !valid, placeholder: t('docUntitled'), onChange: event => { setTitle(event.target.value); setFailed(false); }, onCompositionStart: () => { composing.current = true; }, onCompositionEnd: () => { composing.current = false; } })] }), !valid && _jsx("p", { role: "alert", children: t('docInvalidTitle') }), _jsxs("fieldset", { children: [_jsx("legend", { children: t('docFormat') }), _jsx("div", { className: "ms-doc-formats", children: formats?.map(item => {
                                const active = item.id === selectedFormat && item.available;
                                const hintKey = item.available
                                    ? (item.id === 'markdown' ? 'docMarkdownHint' : item.id === 'docx' ? 'docWordHint' : item.id === 'pptx' ? 'docPptHint' : 'docHtmlHint')
                                    : (item.disabledReasonKey || 'docFormatFailed');
                                return (_jsxs("label", { "data-format": item.id, "data-active": active, children: [_jsx("input", { type: "radio", name: "doc-format", checked: active, disabled: !item.available || busy, onChange: () => { if (item.available)
                                                setSelectedFormat(item.id); } }), _jsxs("span", { children: [t(formatLabels[item.id]), active && ' ✓', _jsx("small", { children: t(hintKey) })] })] }, item.id));
                            }) })] }), formats === undefined ? _jsx("p", { role: "status", children: t('loading') }) : !enabled && (_jsxs("p", { role: "alert", children: [t('docFormatFailed'), _jsx("button", { type: "button", onClick: () => { setFormats(undefined); setRetry(n => n + 1); }, children: t('docReload') })] })), failed && _jsx("p", { role: "alert", children: t('docCreateFailed') }), _jsxs("footer", { children: [_jsx("button", { type: "button", onClick: onCancel, disabled: busy, children: t('cancelEdit') }), _jsx("button", { type: "submit", className: "dsh-matrix-studio-primary", disabled: busy || !valid || !enabled, children: t(busy ? 'docCreating' : (selectedFormat === 'markdown' ? 'docCreateMarkdown' : selectedFormat === 'docx' ? 'docCreateWord' : selectedFormat === 'pptx' ? 'docCreatePpt' : 'docCreate')) })] })] }) }));
}
function clipTitle(value) {
    const clean = value.replace(/\p{Cc}/gu, '').trim();
    const chars = Array.from(new Intl.Segmenter().segment(clean), part => part.segment);
    return chars.slice(0, WORK_TITLE_MAX).join('');
}
function fileTitle(name) {
    return clipTitle(name.replace(/\.[^.]+$/, ''));
}
function httpUrl(value) {
    try {
        const url = new URL(value.trim());
        if ((url.protocol !== 'http:' && url.protocol !== 'https:') || url.username || url.password)
            return;
        return url.toString();
    }
    catch {
        return;
    }
}
const DOCX_MAX_BYTES = 20 * 1024 * 1024;
function openFailure(error, kind = 'html') {
    const message = error instanceof Error ? error.message : '';
    if (message.includes('doc-requires-officekit'))
        return 'docOpenDocRequiresKit';
    if (message.includes('ppt-requires-officekit'))
        return 'docOpenPptRequiresKit';
    if (message.includes('too-large')) {
        return kind === 'docx' ? 'docOpenWordTooLarge' : kind === 'pptx' ? 'docOpenPptTooLarge' : 'docOpenTooLarge';
    }
    if (message.includes('network'))
        return 'docOpenNetwork';
    if (message.includes('empty'))
        return kind === 'markdown' ? 'docOpenMarkdownEmpty' : 'docOpenEmpty';
    if (message.includes('invalid')) {
        return kind === 'markdown' ? 'docOpenNotMarkdown' : kind === 'docx' ? 'docOpenNotDocx' : kind === 'pptx' ? 'docOpenNotPptx' : 'docOpenNotHtml';
    }
    return 'docOpenFailed';
}
async function fileToBase64(file) {
    const buf = new Uint8Array(await file.arrayBuffer());
    let binary = '';
    const chunk = 0x8000;
    for (let i = 0; i < buf.length; i += chunk) {
        binary += String.fromCharCode(...buf.subarray(i, i + chunk));
    }
    return btoa(binary);
}
export function OpenDocDialog({ t, api, works, onCancel, onOpened }) {
    const dialog = useRef(null);
    const picker = useRef(null);
    const [mode, setMode] = useState('file');
    const [file, setFile] = useState();
    const [over, setOver] = useState(false);
    const [link, setLink] = useState('');
    const [busy, setBusy] = useState(false);
    const [failed, setFailed] = useState();
    const sending = useRef(false);
    const composing = useRef(false);
    const attempt = useRef(undefined);
    const url = httpUrl(link);
    const ready = mode === 'link' ? url !== undefined : file !== undefined;
    useLayoutEffect(() => {
        const node = dialog.current;
        node.showModal();
        return () => node.close();
    }, []);
    function chooseFile(next) {
        setFailed(undefined);
        if (next === undefined) {
            setFile(undefined);
            return;
        }
        const lower = next.name.toLowerCase();
        if (mode === 'pptx' || lower.endsWith('.pptx') || lower.endsWith('.ppt')) {
            if (!lower.endsWith('.pptx') && !lower.endsWith('.ppt')) {
                setFile(undefined);
                setFailed('docOpenNotPptx');
                return;
            }
            if (next.size > DOCX_MAX_BYTES) {
                setFile(undefined);
                setFailed('docOpenPptTooLarge');
                return;
            }
            if (mode !== 'pptx')
                setMode('pptx');
            setFile(next);
            return;
        }
        if (mode === 'docx' || lower.endsWith('.docx') || lower.endsWith('.doc')) {
            if (!lower.endsWith('.docx') && !lower.endsWith('.doc')) {
                setFile(undefined);
                setFailed('docOpenNotDocx');
                return;
            }
            if (next.size > DOCX_MAX_BYTES) {
                setFile(undefined);
                setFailed('docOpenWordTooLarge');
                return;
            }
            if (mode !== 'docx')
                setMode('docx');
            setFile(next);
            return;
        }
        if (mode === 'markdown' || lower.endsWith('.md') || lower.endsWith('.markdown')) {
            if (!lower.endsWith('.md') && !lower.endsWith('.markdown')) {
                setFile(undefined);
                setFailed('docOpenNotMarkdown');
                return;
            }
            if (next.size > DOC_BYTES) {
                setFile(undefined);
                setFailed('docOpenTooLarge');
                return;
            }
            if (mode !== 'markdown')
                setMode('markdown');
            setFile(next);
            return;
        }
        if (!lower.endsWith('.html') && !lower.endsWith('.htm')) {
            setFile(undefined);
            setFailed('docOpenNotHtml');
            return;
        }
        if (next.size > DOC_BYTES) {
            setFile(undefined);
            setFailed('docOpenTooLarge');
            return;
        }
        setFile(next);
    }
    async function submit(event) {
        event.preventDefault();
        if (sending.current || composing.current || !ready)
            return;
        sending.current = true;
        setBusy(true);
        setFailed(undefined);
        try {
            if (mode === 'pptx') {
                const chosen = file;
                if (chosen === undefined || !api.importPptxWork) {
                    sending.current = false;
                    setBusy(false);
                    return;
                }
                const ext = chosen.name.toLowerCase().endsWith('.ppt') ? '.ppt' : '.pptx';
                const base64 = await fileToBase64(chosen);
                const baseTitle = fileTitle(chosen.name);
                const sourceKey = `pptx:${chosen.name}:${chosen.size}:${chosen.lastModified}`;
                const name = uniqueTitle(clipTitle(baseTitle) || t('docUntitled'), works);
                if (attempt.current?.key !== sourceKey || attempt.current.title !== name) {
                    const sessionId = await api.createSession?.().catch(() => undefined);
                    attempt.current = { key: sourceKey, title: name, opId: docId(), sessionId };
                }
                const { opId, sessionId } = attempt.current;
                const { work, document } = await api.importPptxWork(opId, name, base64, ext, sessionId);
                onOpened({ ...work, updatedAt: document.updatedAt });
                return;
            }
            if (mode === 'docx') {
                const chosen = file;
                if (chosen === undefined || !api.importDocxWork) {
                    sending.current = false;
                    setBusy(false);
                    return;
                }
                const ext = chosen.name.toLowerCase().endsWith('.doc') ? '.doc' : '.docx';
                const base64 = await fileToBase64(chosen);
                const baseTitle = fileTitle(chosen.name);
                const sourceKey = `docx:${chosen.name}:${chosen.size}:${chosen.lastModified}`;
                const name = uniqueTitle(clipTitle(baseTitle) || t('docUntitled'), works);
                if (attempt.current?.key !== sourceKey || attempt.current.title !== name) {
                    const sessionId = await api.createSession?.().catch(() => undefined);
                    attempt.current = { key: sourceKey, title: name, opId: docId(), sessionId };
                }
                const { opId, sessionId } = attempt.current;
                const { work, document } = await api.importDocxWork(opId, name, base64, ext, sessionId);
                onOpened({ ...work, updatedAt: document.updatedAt });
                return;
            }
            if (mode === 'markdown') {
                const chosen = file;
                if (chosen === undefined || !api.importMarkdownWork) {
                    sending.current = false;
                    setBusy(false);
                    return;
                }
                const markdown = await chosen.text();
                if (!fits(markdown, DOC_BYTES))
                    throw Error('too-large');
                const baseTitle = fileTitle(chosen.name);
                const sourceKey = `md:${chosen.name}:${chosen.size}:${chosen.lastModified}`;
                const name = uniqueTitle(clipTitle(baseTitle) || t('docUntitled'), works);
                if (attempt.current?.key !== sourceKey || attempt.current.title !== name) {
                    const sessionId = await api.createSession?.().catch(() => undefined);
                    attempt.current = { key: sourceKey, title: name, opId: docId(), sessionId };
                }
                const { opId, sessionId } = attempt.current;
                const { work, document } = await api.importMarkdownWork(opId, name, markdown, sessionId);
                onOpened({ ...work, updatedAt: document.updatedAt });
                return;
            }
            let html;
            let baseTitle;
            let sourceKey;
            if (mode === 'file') {
                const chosen = file;
                if (chosen === undefined) {
                    sending.current = false;
                    setBusy(false);
                    return;
                }
                html = await chosen.text();
                if (!fits(html, DOC_BYTES))
                    throw Error('too-large');
                baseTitle = fileTitle(chosen.name);
                sourceKey = `file:${chosen.name}:${chosen.size}:${chosen.lastModified}`;
            }
            else {
                if (url === undefined) {
                    sending.current = false;
                    setBusy(false);
                    return;
                }
                const fetched = await api.fetchDocHtml(url);
                html = fetched.html;
                baseTitle = fetched.title;
                sourceKey = `link:${url}`;
            }
            const name = uniqueTitle(clipTitle(baseTitle) || t('docUntitled'), works);
            if (attempt.current?.key !== sourceKey || attempt.current.title !== name) {
                const sessionId = await api.createSession?.().catch(() => undefined);
                attempt.current = { key: sourceKey, title: name, opId: docId(), sessionId };
            }
            const { opId, sessionId } = attempt.current;
            const { work, document } = await api.importDocWork(opId, name, html, sessionId);
            onOpened({ ...work, updatedAt: document.updatedAt });
        }
        catch (error) {
            sending.current = false;
            setFailed(openFailure(error, mode === 'markdown' ? 'markdown' : mode === 'docx' ? 'docx' : mode === 'pptx' ? 'pptx' : 'html'));
            setBusy(false);
        }
    }
    return (_jsx("dialog", { className: "ms-new-doc", ref: dialog, "aria-label": t('docOpen'), onCancel: event => { event.preventDefault(); if (!sending.current)
            onCancel(); }, onKeyDown: event => {
            if (event.key === 'Enter' && (composing.current || event.nativeEvent.isComposing || event.keyCode === 229))
                event.preventDefault();
            if (event.key === 'Escape' && !event.nativeEvent.isComposing && !sending.current) {
                event.preventDefault();
                onCancel();
            }
        }, children: _jsxs("form", { onSubmit: submit, children: [_jsx("h2", { children: t('docOpen') }), _jsxs("fieldset", { children: [_jsx("legend", { children: t('docOpenSource') }), _jsxs("div", { className: "ms-doc-formats", children: [_jsxs("label", { "data-format": "html-file", "data-active": mode === 'file', children: [_jsx("input", { type: "radio", name: "open-source", checked: mode === 'file', disabled: busy, onChange: () => setMode('file') }), _jsxs("span", { children: [t('docOpenFile'), mode === 'file' && ' ✓', _jsx("small", { children: t('docOpenFileHint') })] })] }), _jsxs("label", { "data-format": "markdown", "data-active": mode === 'markdown', children: [_jsx("input", { type: "radio", name: "open-source", checked: mode === 'markdown', disabled: busy, onChange: () => { setMode('markdown'); setFile(undefined); setFailed(undefined); } }), _jsxs("span", { children: [t('docOpenMarkdown'), mode === 'markdown' && ' ✓', _jsx("small", { children: t('docOpenMarkdownHint') })] })] }), _jsxs("label", { "data-format": "html-link", "data-active": mode === 'link', children: [_jsx("input", { type: "radio", name: "open-source", checked: mode === 'link', disabled: busy, onChange: () => setMode('link') }), _jsxs("span", { children: [t('docOpenLink'), mode === 'link' && ' ✓', _jsx("small", { children: t('docOpenLinkHint') })] })] }), _jsxs("label", { "data-format": "docx", "data-active": mode === 'docx', children: [_jsx("input", { type: "radio", name: "open-source", checked: mode === 'docx', disabled: busy, onChange: () => { setMode('docx'); setFile(undefined); setFailed(undefined); } }), _jsxs("span", { children: [t('docOpenWord'), mode === 'docx' && ' ✓', _jsx("small", { children: t('docOpenWordHint') })] })] }), _jsxs("label", { "data-format": "pptx", "data-active": mode === 'pptx', children: [_jsx("input", { type: "radio", name: "open-source", checked: mode === 'pptx', disabled: busy, onChange: () => { setMode('pptx'); setFile(undefined); setFailed(undefined); } }), _jsxs("span", { children: [t('docOpenPpt'), mode === 'pptx' && ' ✓', _jsx("small", { children: t('docOpenPptHint') })] })] })] })] }), mode !== 'link' ? (_jsxs("div", { className: "ms-open-file-slot", onDragEnter: event => { event.preventDefault(); if (!busy)
                        setOver(true); }, onDragOver: event => { event.preventDefault(); if (!busy)
                        setOver(true); }, onDragLeave: event => { if (!event.currentTarget.contains(event.relatedTarget))
                        setOver(false); }, onDrop: (event) => {
                        event.preventDefault();
                        setOver(false);
                        if (!busy)
                            chooseFile(event.dataTransfer.files[0]);
                    }, children: [_jsx("input", { hidden: true, type: "file", accept: mode === 'markdown'
                                ? '.md,.markdown,text/markdown,text/plain'
                                : mode === 'docx'
                                    ? '.docx,.doc,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/msword'
                                    : mode === 'pptx'
                                        ? '.pptx,.ppt,application/vnd.openxmlformats-officedocument.presentationml.presentation,application/vnd.ms-powerpoint'
                                        : '.html,.htm,text/html', ref: picker, "aria-label": t(mode === 'markdown' ? 'docOpenMarkdownChoose' : mode === 'docx' ? 'docOpenWordChoose' : mode === 'pptx' ? 'docOpenPptChoose' : 'docOpenChoose'), onChange: event => { chooseFile(event.target.files?.[0]); event.target.value = ''; } }), _jsxs("button", { type: "button", className: "ms-open-file", "data-chosen": file ? 'true' : 'false', "data-over": over ? 'true' : 'false', disabled: busy, onClick: () => picker.current?.click(), children: [_jsx("span", { className: "ms-open-file-mark", "aria-hidden": "true", children: _jsx(Glyph, { name: "file", size: 18 }) }), _jsxs("span", { className: "ms-open-file-copy", children: [_jsx("strong", { title: file?.name, children: file?.name ?? t(mode === 'markdown' ? 'docOpenMarkdownChoose' : mode === 'docx' ? 'docOpenWordChoose' : mode === 'pptx' ? 'docOpenPptChoose' : 'docOpenChoose') }), _jsx("small", { children: file ? t(mode === 'markdown' ? 'docMarkdown' : mode === 'docx' ? 'docWord' : mode === 'pptx' ? 'docPpt' : 'docHtml') : t('docOpenDrop') })] }), file ? _jsx("span", { className: "ms-open-file-action", children: t('docOpenReplace') }) : null] })] })) : (_jsxs("label", { children: [t('docOpenLink'), _jsx("input", { value: link, disabled: busy, placeholder: t('docOpenLinkPlaceholder'), inputMode: "url", onChange: event => { setLink(event.target.value); setFailed(undefined); }, onCompositionStart: () => { composing.current = true; }, onCompositionEnd: () => { composing.current = false; } })] })), failed !== undefined && _jsx("p", { role: "alert", children: t(failed) }), _jsxs("footer", { children: [_jsx("button", { type: "button", onClick: onCancel, disabled: busy, children: t('cancelEdit') }), _jsx("button", { type: "submit", className: "dsh-matrix-studio-primary", disabled: busy || !ready, children: t(busy ? 'docOpening' : 'docOpenAction') })] })] }) }));
}
export function DocList({ t, works, controls, canvas, loading, failed, notice, selectedId, statusSource, mirror, onOpen, onCopy, onReload }) {
    const [query, setQuery] = useState('');
    const [sort, setSort] = useState('recent');
    const [menu, setMenu] = useState();
    const [copying, setCopying] = useState(false);
    const list = useRef(null);
    const selected = useRef(null);
    const scroll = useRef(0);
    const wasOpen = useRef(canvas);
    useLayoutEffect(() => {
        if (wasOpen.current && !canvas && list.current) {
            list.current.scrollTop = scroll.current;
            selected.current?.focus({ preventScroll: true });
        }
        wasOpen.current = canvas;
    }, [canvas]);
    const activityOf = useDocActivities(canvas ? [] : works.flatMap(work => work.sessionId ? [work.sessionId] : []), canvas ? undefined : statusSource, canvas ? undefined : mirror);
    if (canvas)
        return null;
    const locale = t('channelDoc') === '写文档' ? 'zh-CN' : 'en';
    const date = new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short' });
    const rows = works.filter(work => work.title.toLowerCase().includes(query.trim().toLowerCase()))
        .sort((a, b) => {
        if (sort === 'title')
            return a.title.localeCompare(b.title, locale);
        const delta = (Date.parse(a.updatedAt ?? '') || 0) - (Date.parse(b.updatedAt ?? '') || 0);
        return sort === 'recent' ? -delta : delta;
    });
    const runningCount = works.reduce((n, work) => n + (activityOf(work.sessionId) === 'running' ? 1 : 0), 0);
    return (_jsxs("section", { className: "dsh-matrix-studio-page ms-doc-list", "data-page": "create", children: [_jsx("style", { children: styles }), notice && _jsx("p", { role: "alert", children: notice }), loading ? _jsx("p", { role: "status", children: t('loading') }) : _jsxs(_Fragment, { children: [failed && _jsxs("div", { role: "alert", children: [t('docLoadFailed'), " ", _jsx("button", { onClick: onReload, children: t('docReload') })] }), works.length === 0 ? !failed && (_jsxs("div", { className: "dsh-matrix-studio-empty", children: [_jsx("span", { className: "dsh-matrix-studio-empty-mark", "aria-hidden": "true", children: _jsx(Glyph, { name: "file", size: 20 }) }), _jsx("p", { className: "dsh-matrix-studio-muted", children: t('docEmpty') })] })) : _jsxs(_Fragment, { children: [_jsxs("div", { className: "ms-doc-filters", children: [_jsx("h2", { children: t('docList') }), runningCount > 0 && (_jsxs("span", { className: "ms-doc-running-count", role: "status", "data-activity": "running", children: [_jsx("i", { "aria-hidden": "true" }), t('docActivityRunningCount').replace('{count}', String(runningCount))] })), _jsx("input", { type: "search", "aria-label": t('docSearch'), placeholder: t('docSearch'), value: query, onChange: e => setQuery(e.target.value) }), _jsxs("select", { "aria-label": t('docSort'), value: sort, onChange: e => setSort(e.target.value), children: [_jsx("option", { value: "recent", children: t('docRecent') }), _jsx("option", { value: "oldest", children: t('docOldest') }), _jsx("option", { value: "title", children: t('docTitle') })] })] }), rows.length === 0 && _jsxs("div", { children: [t('docNoResults'), " ", _jsx("button", { onClick: () => setQuery(''), children: t('docClear') })] }), _jsx("div", { className: "ms-doc-rows", ref: list, onScroll: e => { scroll.current = e.currentTarget.scrollTop; }, children: rows.map(work => {
                                    const activity = activityOf(work.sessionId);
                                    return (_jsx("div", { className: "ms-doc-row", "data-work-id": work.id, "data-activity": activity, children: controls.editingId === work.id ? (_jsxs("form", { onSubmit: e => {
                                                e.preventDefault();
                                                if (validDocTitle(controls.draftTitle))
                                                    controls.onSaveTitle();
                                            }, children: [_jsx("input", { autoFocus: true, "aria-label": t('docTitle'), value: controls.draftTitle, onKeyDown: e => { if (e.nativeEvent.isComposing && e.key === 'Enter')
                                                        e.preventDefault(); }, onChange: e => controls.onDraftTitle(e.target.value) }), !validDocTitle(controls.draftTitle) && _jsx("span", { role: "alert", children: t('docInvalidTitle') }), _jsx("button", { type: "submit", children: t('saveEdit') }), _jsx("button", { type: "button", onClick: controls.onCancelEdit, children: t('cancelEdit') })] })) : _jsxs(_Fragment, { children: [_jsxs("button", { className: "ms-doc-open", ref: selectedId === work.id ? selected : undefined, onClick: () => { setMenu(undefined); onOpen(work.id); }, children: [_jsx("strong", { children: work.title || t('docUntitled') }), _jsx("span", { "data-format": work.docFormat ?? 'html', children: work.docFormat === 'markdown' ? 'MD' : work.docFormat === 'docx' ? 'DOCX' : work.docFormat === 'pptx' ? 'PPTX' : 'HTML' }), activity === 'running' || activity === 'waiting' ? (_jsxs("span", { className: "ms-doc-status", "data-activity": activity, role: "status", "aria-live": "polite", children: [_jsx("i", { "aria-hidden": "true" }), t(ACTIVITY_LABEL[activity])] })) : _jsx("span", { className: "ms-doc-status", "aria-hidden": "true" }), _jsx("time", { dateTime: work.updatedAt, children: work.updatedAt ? date.format(new Date(work.updatedAt)) : '—' })] }), controls.confirmId === work.id ? _jsxs(_Fragment, { children: [_jsx("button", { className: "dsh-matrix-studio-danger", onClick: () => controls.onConfirmDelete(work.id), children: t('confirmDelete') }), _jsx("button", { onClick: controls.onCancelDelete, children: t('cancelEdit') })] }) : (_jsxs("div", { className: "ms-doc-more", onBlur: e => { if (!e.currentTarget.contains(e.relatedTarget))
                                                        setMenu(undefined); }, onKeyDown: e => { if (e.key === 'Escape')
                                                        setMenu(undefined); }, children: [_jsx("button", { "aria-expanded": menu === work.id, "aria-label": `${t('docMore')} · ${work.title}`, onClick: () => setMenu(menu === work.id ? undefined : work.id), children: "\u2022\u2022\u2022" }), menu === work.id && _jsxs("div", { children: [_jsx("button", { onClick: () => { setMenu(undefined); controls.onEdit(work); }, children: t('docRename') }), _jsx("button", { disabled: copying, onClick: () => {
                                                                        setMenu(undefined);
                                                                        setCopying(true);
                                                                        void onCopy(work.id).finally(() => setCopying(false));
                                                                    }, children: t('docCopy') }), _jsx("button", { onClick: () => { setMenu(undefined); controls.onAskDelete(work); }, children: t('deleteWork') })] })] }))] }) }, work.id));
                                }) })] })] })] }));
}
const styles = `
.ms-doc-filters h2,.ms-new-doc h2 { margin:0 auto 0 0; font-size:18px }
.ms-doc-filters,.ms-doc-row,.ms-doc-row form,.ms-new-doc footer { display:flex; align-items:center; gap:8px; flex-wrap:wrap }
.ms-doc-list input,.ms-doc-list select,.ms-new-doc input:not([type=radio]) {
  font:inherit; color:inherit; background:var(--dsw-alias-bg-base); border:1px solid var(--ms-line);
  border-radius:8px; min-width:0; padding:8px 10px; max-width:100%
}
.ms-doc-rows { overflow:auto; min-height:0; padding:3px 3px 80px; container-type:inline-size }
.ms-doc-row { border-bottom:1px solid var(--ms-line); padding:6px 0 }
.dsh-matrix-studio .ms-doc-open { flex:1; min-width:0; display:grid; grid-template-columns:minmax(0,1fr) auto auto auto; gap:16px; text-align:left; padding:12px }
.ms-doc-open strong { overflow:hidden; text-overflow:ellipsis; white-space:nowrap }
.ms-doc-open span,.ms-doc-open time,.ms-doc-formats small { font-size:12px; color:var(--dsw-alias-label-secondary) }
.ms-doc-open .ms-doc-status { display:inline-flex; align-items:center; gap:6px; white-space:nowrap }
.ms-doc-status > i,.ms-doc-running-count > i { width:7px; height:7px; border-radius:50%; flex:none; background:var(--dsw-alias-label-tertiary, #b0b6c2) }
.ms-doc-open .ms-doc-status[data-activity=running] { color:var(--dsw-alias-link, #4f46e5); font-weight:600 }
.ms-doc-status[data-activity=running] > i,.ms-doc-running-count > i { background:var(--dsw-alias-link, #4f46e5); animation:ms-doc-pulse 1.2s ease-in-out infinite }
.ms-doc-open .ms-doc-status[data-activity=waiting] { color:#b7791f; font-weight:600 }
.ms-doc-status[data-activity=waiting] > i { background:#d69e2e; animation:ms-doc-pulse 1.6s ease-in-out infinite }
.ms-doc-row[data-activity=running] { background:linear-gradient(90deg,color-mix(in srgb,var(--dsw-alias-link, #4f46e5) 7%,transparent),transparent 60%) }
.ms-doc-running-count { display:inline-flex; align-items:center; gap:6px; padding:3px 10px; border-radius:999px; font-size:12px; font-weight:600;
  color:var(--dsw-alias-link, #4f46e5); background:color-mix(in srgb,var(--dsw-alias-link, #4f46e5) 10%,transparent) }
@keyframes ms-doc-pulse { 0%,100% { opacity:1; transform:scale(1); box-shadow:0 0 0 0 color-mix(in srgb,currentColor 40%,transparent) } 50% { opacity:.45; transform:scale(.8); box-shadow:0 0 0 4px transparent } }
@media (prefers-reduced-motion:reduce) { .ms-doc-status > i,.ms-doc-running-count > i { animation:none } }
.ms-doc-more { position:relative }
.ms-doc-more > div { position:absolute; right:0; z-index:2; display:flex; white-space:nowrap; padding:4px; background:var(--dsw-alias-bg-base); border-radius:8px; box-shadow:var(--ms-shadow-1); border:1px solid var(--ms-line) }
@container (max-width:540px) {
  .dsh-matrix-studio .ms-doc-open { grid-template-columns:auto auto minmax(0,1fr); gap:6px }
  .ms-doc-open strong { grid-column:1/-1 }
}
.ms-new-doc { width:min(520px,100vw - 32px); max-height:calc(100dvh - 32px); padding:0; border-radius:16px;
  border:1px solid var(--ms-line); color:inherit; background:var(--dsw-alias-bg-base); box-shadow:var(--ms-shadow-1) }
.ms-new-doc::backdrop { background:rgb(0 0 0 / .35) }
.ms-new-doc form { display:grid; padding:22px 22px 0; gap:16px }
.ms-new-doc input:not([type=radio]) { display:block; width:100%; margin-top:6px }
.ms-new-doc input[type=file] { display:none }
.ms-open-file-slot { min-width:0 }
.dsh-matrix-studio button.ms-open-file {
  display:flex; align-items:center; justify-content:flex-start; gap:12px;
  width:100%; min-height:68px; padding:12px 14px; text-align:left;
  border:1px dashed var(--ms-card-line-strong, var(--ms-line)); border-radius:12px;
  background:var(--ms-surface, color-mix(in srgb, var(--dsw-alias-label-primary) 3%, transparent));
  font-weight:500;
}
.dsh-matrix-studio button.ms-open-file[data-chosen=true] {
  border-style:solid; background:var(--dsw-alias-bg-base);
}
.dsh-matrix-studio button.ms-open-file[data-over=true],
.dsh-matrix-studio button.ms-open-file:hover:not(:disabled) {
  border-color:var(--dsw-alias-link); border-style:solid; background:var(--ms-accent-soft);
}
.ms-open-file-mark {
  display:grid; place-items:center; flex:none; width:36px; height:36px; border-radius:10px;
  color:var(--dsw-alias-link); background:var(--ms-accent-soft);
}
.ms-open-file-copy { display:flex; flex-direction:column; gap:2px; min-width:0; flex:1 }
.ms-open-file-copy strong { overflow:hidden; text-overflow:ellipsis; white-space:nowrap; font-weight:620 }
.ms-open-file-copy small { font-size:12px; color:var(--dsw-alias-label-secondary) }
.ms-open-file-action { flex:none; color:var(--dsw-alias-link); font-size:13px; font-weight:620 }
.ms-new-doc fieldset { margin:0; padding:0; border:0; min-width:0 }
.ms-doc-formats { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:10px; margin-top:6px }
.ms-doc-formats label { display:flex; align-items:center; gap:8px; padding:12px 8px; border:1px solid var(--ms-line); border-radius:10px }
.ms-doc-formats label[data-active=true] { border-color:var(--dsw-alias-link); background:var(--ms-accent-soft) }
.ms-doc-formats small { display:block; margin-top:2px }
.ms-new-doc footer { position:sticky; bottom:0; background:var(--dsw-alias-bg-base); justify-content:flex-end; padding:12px 0 20px }
@media(max-width:399px) { .ms-doc-formats { grid-template-columns:1fr } }
`;
//# sourceMappingURL=doc-list.js.map