import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/**
 * WeChat Official Account Article Studio (`news`).
 * - Reuses `DocCanvas` host native conversation slot (`renderChat`)
 * - Strict WeChat Draft Box-compatible inline-style HTML invariant
 * - 4 mobile-optimized reading typography templates
 * - Click / text-selection surgical quoting ("指哪改哪") + direct inline editing
 * - Live Advertising Law & editorial compliance scanner + one-click objective replacement
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ARTICLE_TEMPLATE_IDS, ARTICLE_TEMPLATES, articleTemplateFor, extractPlainTextFromHtml, sanitizeWechatHtml, workToWechatHtml, } from '../shared/article.js';
import { applyObjectiveReplacements, scanWxCompliance, WX_ARTICLE_EDITORIAL_PROMPT, } from '../shared/wx-compliance.js';
import { generateArticleDigest, isStackedDualCover, WX_DIGEST_API_MAX, WX_DIGEST_EDITOR_MAX, } from '../shared/wx-cover.js';
import { DEFAULT_WX_SKILL_STATE, extractArticleFromAssistantText, } from '../shared/wx-skill.js';
import { chatFor } from './doc-chat-bridge.js';
import { buildDomTableGrid, computeElementLocator, resolveElementByPath } from './doc-selection.js';
import { useWxLiveSync } from './use-wx-live-sync.js';
import { buildWxBlockQuote, buildWxTableQuote, classifyWxObject, cleanOuterHtml, findWxDirectObjectChain, findWxObjectChain, useWxQuotes, WxFloatingQuoteBar, wxHoverLabel, WxImageLightbox, WxQuoteDock, } from './wx-quote-kit.js';
export function WxArticleStudio({ api, work, zh, account, accountOutcome, skillState = DEFAULT_WX_SKILL_STATE, onToggleSkill, renderChat, beforeLeave, onWorkChange, onConvertToTietu, onOpenPush, }) {
    const initialTheme = work.articleThemeId || accountOutcome?.defaultArticleTheme || 'editorial-sage';
    const [title, setTitle] = useState(work.title);
    const [themeId, setThemeId] = useState(initialTheme in ARTICLE_TEMPLATES ? initialTheme : 'editorial-sage');
    const [html, setHtml] = useState(() => workToWechatHtml(work, initialTheme));
    const [digest, setDigest] = useState(() => {
        if (work.articleDigest && work.articleDigest.trim().length > 0)
            return work.articleDigest;
        return generateArticleDigest(work.title, workToWechatHtml(work, initialTheme));
    });
    const [generatingCover, setGeneratingCover] = useState(false);
    const [pickMode, setPickMode] = useState(false);
    const [barPos, setBarPos] = useState(undefined);
    const [pickedText, setPickedText] = useState(undefined);
    const [pickedTable, setPickedTable] = useState(undefined);
    const [pickedBlock, setPickedBlock] = useState(undefined);
    const [pickedImage, setPickedImage] = useState(undefined);
    const [hoverBox, setHoverBox] = useState(undefined);
    const [lightbox, setLightbox] = useState(undefined);
    const [saving, setSaving] = useState(false);
    const [savedAt, setSavedAt] = useState(undefined);
    const [syncNotice, setSyncNotice] = useState(undefined);
    const [showIssues, setShowIssues] = useState(false);
    const [showVersions, setShowVersions] = useState(false);
    const [versions, setVersions] = useState([]);
    const [restoringVersion, setRestoringVersion] = useState(undefined);
    const [versionError, setVersionError] = useState(undefined);
    const [readingMode, setReadingMode] = useState('web');
    const [coverRatio, setCoverRatio] = useState('2.35:1');
    const [fallbackInput, setFallbackInput] = useState('');
    const [fallbackFeed, setFallbackFeed] = useState([
        {
            role: 'assistant',
            text: '已接入公众号文章写作规范（导语 80–150 字、手机短段 40–110 字、严禁广告法极限词）。选中右侧文字、点击表格/图片或开启「拾取区块」即可精准引用改写，也可直接点击正文编辑。',
        },
    ]);
    const bodyRef = useRef(null);
    const bodyDirtyRef = useRef(false);
    const stageRef = useRef(null);
    const coverMediaRef = useRef(null);
    const titleWrapRef = useRef(null);
    const digestBoxRef = useRef(null);
    const chatStageRef = useRef(null);
    const saveTimer = useRef(undefined);
    const pendingRef = useRef(undefined);
    const { quotes, sentQuotes, notice: quoteNotice, clearNotice: clearQuoteNotice, addQuote, removeQuote, clearQuotes, buildPromptWithQuotes, lookupQuoteMeta, } = useWxQuotes({
        api,
        workId: work.id,
        sessionId: work.sessionId,
        mode: 'article',
        zh,
    });
    useEffect(() => {
        const nextTheme = work.articleThemeId || 'editorial-sage';
        setTitle(work.title);
        setThemeId(nextTheme in ARTICLE_TEMPLATES ? nextTheme : 'editorial-sage');
        const nextHtml = workToWechatHtml(work, nextTheme);
        setHtml(nextHtml);
        setDigest(work.articleDigest && work.articleDigest.trim().length > 0
            ? work.articleDigest
            : generateArticleDigest(work.title, nextHtml));
        setPickMode(false);
        setBarPos(undefined);
        setPickedText(undefined);
        setPickedTable(undefined);
        setPickedBlock(undefined);
        setPickedImage(undefined);
        setHoverBox(undefined);
        setLightbox(undefined);
        if (bodyRef.current && bodyRef.current.innerHTML !== nextHtml) {
            bodyRef.current.innerHTML = nextHtml;
        }
    }, [work.id]);
    useEffect(() => {
        if (bodyRef.current && bodyRef.current.innerHTML.trim().length === 0 && html.length > 0) {
            bodyRef.current.innerHTML = html;
        }
    }, [html]);
    // Live sync: when the AI updates this article via wx_patch_article_html OR
    // writes an article directly in chat, automatically reflect it on the right-hand canvas.
    useWxLiveSync({
        api,
        work,
        hasLocalPending: () => pendingRef.current !== undefined,
        onRemoteWork: latest => {
            const nextTheme = latest.articleThemeId || themeId;
            const validTheme = nextTheme in ARTICLE_TEMPLATES ? nextTheme : themeId;
            const nextHtml = workToWechatHtml(latest, validTheme);
            setTitle(latest.title);
            setThemeId(validTheme);
            setHtml(nextHtml);
            setDigest(latest.articleDigest && latest.articleDigest.trim().length > 0
                ? latest.articleDigest
                : generateArticleDigest(latest.title, nextHtml));
            if (bodyRef.current)
                bodyRef.current.innerHTML = nextHtml;
            onWorkChange(latest);
            setSyncNotice('已同步 AI 写入内容');
            setTimeout(() => setSyncNotice(undefined), 3500);
        },
        onAssistantFallbackText: async (text) => {
            // Only auto-sync plain chat replies when the canvas is still blank/starter placeholder,
            // OR when the assistant explicitly provided a fenced ```html article block.
            // Never clobber an existing real article with conversational summaries or option lists!
            const currentPlain = extractPlainTextFromHtml(bodyRef.current?.innerHTML ?? html).trim();
            const isStarterCanvas = currentPlain.length < 180
                || currentPlain.includes('在左侧对话中描述你的观点')
                || currentPlain.includes('在左侧向写作助手描述');
            const hasExplicitFencedHtml = /```html\s*\n[\s\S]{120,}?```/i.test(text);
            if (!isStarterCanvas && !hasExplicitFencedHtml)
                return;
            const parsed = extractArticleFromAssistantText(text, title, themeId);
            if (!parsed)
                return;
            const nextTitle = parsed.title || title;
            const nextDigest = parsed.digest || generateArticleDigest(nextTitle, parsed.html);
            setTitle(nextTitle);
            setHtml(parsed.html);
            setDigest(nextDigest);
            if (bodyRef.current)
                bodyRef.current.innerHTML = parsed.html;
            if (api.saveWxArticle) {
                const saved = await api.saveWxArticle(work.id, {
                    title: nextTitle,
                    articleHtml: parsed.html,
                    articleThemeId: themeId,
                    articleDigest: nextDigest,
                });
                const titleChanged = nextTitle !== title;
                if (api.generateWxCover && (!saved.coverCrop?.assetPath || (saved.coverCrop.assetPath.startsWith('cover-gen-') && titleChanged))) {
                    const withCover = await api.generateWxCover(work.id, nextDigest.slice(0, 36)).catch(() => saved);
                    onWorkChange(withCover);
                }
                else {
                    onWorkChange(saved);
                }
            }
            setSyncNotice('已自动将成稿同步到右侧视图');
            setTimeout(() => setSyncNotice(undefined), 3500);
        },
    });
    // Register leave guard to flush any pending debounced edits before switching pages/works.
    useEffect(() => {
        if (!beforeLeave)
            return;
        const flushPending = async () => {
            if (saveTimer.current) {
                clearTimeout(saveTimer.current);
                saveTimer.current = undefined;
            }
            const p = pendingRef.current;
            if (p) {
                pendingRef.current = undefined;
                await persist(p.title, p.html, p.theme, p.digest);
            }
            return true;
        };
        beforeLeave.current = flushPending;
        return () => {
            if (beforeLeave.current === flushPending)
                beforeLeave.current = undefined;
            if (saveTimer.current) {
                clearTimeout(saveTimer.current);
                saveTimer.current = undefined;
                const p = pendingRef.current;
                if (p) {
                    pendingRef.current = undefined;
                    void persist(p.title, p.html, p.theme, p.digest);
                }
            }
        };
    }, [beforeLeave, work.id]);
    async function toggleVersions() {
        const next = !showVersions;
        setShowVersions(next);
        setVersionError(undefined);
        if (next && api.listVersions) {
            try {
                setVersions(await api.listVersions(work.id));
            }
            catch {
                setVersions([]);
            }
        }
    }
    async function restoreArticleVersion(n) {
        if (!api.restoreVersion || restoringVersion !== undefined)
            return false;
        setRestoringVersion(n);
        setVersionError(undefined);
        // Cancel any pending debounced autosave so it cannot overwrite the restored snapshot.
        if (saveTimer.current) {
            clearTimeout(saveTimer.current);
            saveTimer.current = undefined;
        }
        pendingRef.current = undefined;
        bodyDirtyRef.current = false;
        try {
            const outcome = await api.restoreVersion(work.id, n);
            const restoredTheme = outcome.work.articleThemeId || themeId;
            const validTheme = restoredTheme in ARTICLE_TEMPLATES ? restoredTheme : themeId;
            const restoredHtml = workToWechatHtml(outcome.work, validTheme);
            const restoredDigest = outcome.work.articleDigest && outcome.work.articleDigest.trim().length > 0
                ? outcome.work.articleDigest
                : generateArticleDigest(outcome.work.title, restoredHtml);
            setTitle(outcome.work.title);
            setThemeId(validTheme);
            setHtml(restoredHtml);
            setDigest(restoredDigest);
            if (bodyRef.current)
                bodyRef.current.innerHTML = restoredHtml;
            onWorkChange(outcome.work);
            setSyncNotice(`已恢复到 v${n}`);
            setTimeout(() => setSyncNotice(undefined), 3500);
            if (api.listVersions) {
                try {
                    setVersions(await api.listVersions(work.id));
                }
                catch { /* ignore */ }
            }
            return true;
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            setVersionError(msg.includes('missing') ? `版本 v${n} 已不存在` : `恢复 v${n} 失败，请重试`);
            return false;
        }
        finally {
            setRestoringVersion(undefined);
        }
    }
    const template = articleTemplateFor(themeId);
    const plainText = useMemo(() => extractPlainTextFromHtml(html), [html]);
    const charCount = useMemo(() => [...plainText].length, [plainText]);
    const readMinutes = Math.max(1, Math.round(charCount / 420));
    const compliance = useMemo(() => scanWxCompliance({
        mode: 'article',
        title,
        html,
        ...(accountOutcome?.customForbiddenWords ? { customForbiddenWords: accountOutcome.customForbiddenWords } : {}),
    }), [title, html, accountOutcome?.customForbiddenWords]);
    function scheduleSave(nextTitle, nextHtml, nextTheme, nextDigest = digest) {
        pendingRef.current = { title: nextTitle, html: nextHtml, theme: nextTheme, digest: nextDigest };
        if (saveTimer.current)
            clearTimeout(saveTimer.current);
        saveTimer.current = setTimeout(() => {
            pendingRef.current = undefined;
            void persist(nextTitle, nextHtml, nextTheme, nextDigest);
        }, 350);
    }
    async function persist(nextTitle, nextHtml, nextTheme, nextDigest = digest) {
        if (!api.saveWxArticle)
            return;
        setSaving(true);
        try {
            const sanitized = sanitizeWechatHtml(nextHtml, nextTheme);
            const resolvedDigest = nextDigest.trim().length > 0
                ? nextDigest.trim()
                : generateArticleDigest(nextTitle, sanitized);
            const updated = await api.saveWxArticle(work.id, {
                title: nextTitle,
                articleHtml: sanitized,
                articleThemeId: nextTheme,
                articleDigest: resolvedDigest,
            });
            onWorkChange(updated);
            setSavedAt(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
        }
        finally {
            setSaving(false);
        }
    }
    async function handleGenerateCover() {
        if (!api.generateWxCover || generatingCover)
            return;
        setGeneratingCover(true);
        try {
            // Flush latest title/theme first so the generated cover reflects current edits.
            const rawHtml = bodyRef.current?.innerHTML ?? html;
            if (api.saveWxArticle) {
                await api.saveWxArticle(work.id, {
                    title,
                    articleHtml: sanitizeWechatHtml(rawHtml, themeId),
                    articleThemeId: themeId,
                    articleDigest: digest.trim(),
                });
            }
            const updated = await api.generateWxCover(work.id, digest.trim().slice(0, 36));
            onWorkChange(updated);
        }
        finally {
            setGeneratingCover(false);
        }
    }
    function handleGenerateDigest() {
        const rawHtml = bodyRef.current?.innerHTML ?? html;
        const generated = generateArticleDigest(title, rawHtml);
        setDigest(generated);
        void persist(title, rawHtml, themeId, generated);
    }
    function switchTemplate(next) {
        const raw = bodyRef.current?.innerHTML ?? html;
        const rethemed = sanitizeWechatHtml(raw, next);
        setThemeId(next);
        setHtml(rethemed);
        if (bodyRef.current)
            bodyRef.current.innerHTML = rethemed;
        void persist(title, rethemed, next);
    }
    const clearFloatingPick = useCallback(() => {
        setBarPos(undefined);
        setPickedText(undefined);
        setPickedTable(undefined);
        setPickedBlock(undefined);
        setPickedImage(undefined);
    }, []);
    const measureBarForRect = useCallback((rect) => {
        const stage = stageRef.current;
        if (!stage) {
            setBarPos({ top: 12, left: 220 });
            return;
        }
        const sBox = stage.getBoundingClientRect();
        const scrollTop = stage.scrollTop;
        const scrollLeft = stage.scrollLeft;
        if (rect.width === 0 && rect.height === 0) {
            setBarPos({ top: Math.max(12, scrollTop + 24), left: Math.max(160, Math.round(stage.clientWidth / 2)) });
            return;
        }
        const relTop = rect.top - sBox.top + scrollTop;
        const relBottom = rect.bottom - sBox.top + scrollTop;
        const rawTop = relTop - 48;
        const candidateTop = rawTop < scrollTop + 8 ? relBottom + 8 : rawTop;
        const minVisibleTop = scrollTop + 8;
        const maxVisibleTop = scrollTop + Math.max(80, stage.clientHeight - 52);
        const top = Math.max(minVisibleTop, Math.min(maxVisibleTop, candidateTop));
        const half = Math.min(180, Math.max(60, stage.clientWidth / 2));
        const center = rect.left - sBox.left + scrollLeft + rect.width / 2;
        const left = Math.max(half, Math.min(Math.max(half, stage.clientWidth - half), center));
        setBarPos({ top: Math.round(top), left: Math.round(left) });
    }, []);
    // Sync [data-picked] and [data-attached] visual highlights inside article body & cover.
    useEffect(() => {
        const root = bodyRef.current;
        const coverEl = coverMediaRef.current;
        if (coverEl) {
            const coverImg = coverEl.querySelector('img');
            const coverPicked = Boolean(pickedImage?.isCover);
            const coverAttached = quotes.some(q => q.image?.isCover);
            if (coverImg) {
                if (coverPicked)
                    coverImg.dataset.picked = '';
                else
                    delete coverImg.dataset.picked;
                if (coverAttached)
                    coverImg.dataset.attached = '';
                else
                    delete coverImg.dataset.attached;
            }
        }
        if (!root)
            return;
        for (const el of Array.from(root.querySelectorAll('[data-picked]'))) {
            delete el.dataset.picked;
        }
        for (const el of Array.from(root.querySelectorAll('[data-attached]'))) {
            delete el.dataset.attached;
        }
        for (const q of quotes) {
            if (q.domPath && q.domPath.length > 0) {
                const resolved = resolveElementByPath(root, q.domPath);
                if (resolved)
                    resolved.dataset.attached = '';
            }
        }
        if (pickedImage && !pickedImage.isCover && root.contains(pickedImage.element)) {
            pickedImage.element.dataset.picked = '';
        }
        if (pickedBlock && root.contains(pickedBlock.element)) {
            pickedBlock.element.dataset.picked = '';
        }
        if (pickedTable && root.contains(pickedTable.table)) {
            const grid = buildDomTableGrid(pickedTable.table);
            if (pickedTable.scope === 'table') {
                pickedTable.table.dataset.picked = '';
            }
            else if (pickedTable.scope === 'row') {
                const tr = grid.rows[pickedTable.rowIndex];
                if (tr)
                    tr.dataset.picked = '';
            }
            else if (pickedTable.scope === 'col') {
                for (const cell of grid.cellsInCol(pickedTable.colIndex))
                    cell.dataset.picked = '';
            }
            else {
                const cell = grid.grid[pickedTable.rowIndex]?.[pickedTable.colIndex]?.cell;
                if (cell)
                    cell.dataset.picked = '';
            }
        }
    }, [quotes, pickedImage, pickedBlock, pickedTable, html]);
    const commitFloatingQuote = useCallback(async () => {
        const root = bodyRef.current;
        if (pickedImage) {
            const isCover = pickedImage.isCover === true;
            const domPath = !isCover && root && root.contains(pickedImage.element)
                ? computeElementLocator(root, pickedImage.element).path
                : undefined;
            const rawHtml = !isCover ? cleanOuterHtml(pickedImage.element) : undefined;
            const ok = await addQuote({
                kind: 'image',
                quote: pickedImage.alt || (isCover ? (zh ? '文章封面图' : 'Article cover') : (zh ? '正文图片' : 'Article image')),
                ...(rawHtml ? { html: rawHtml } : {}),
                ...(domPath ? { domPath } : {}),
                image: {
                    ordinal: 1,
                    alt: pickedImage.alt,
                    ...(pickedImage.src ? { src: pickedImage.src } : {}),
                    ...(isCover ? { isCover: true } : {}),
                },
                field: isCover ? 'cover' : 'body',
            }, pickedImage.src);
            if (ok) {
                clearFloatingPick();
                if (pickMode)
                    setPickMode(false);
            }
            return;
        }
        if (pickedTable && root && root.contains(pickedTable.table)) {
            const built = buildWxTableQuote(root, pickedTable, zh);
            if (built) {
                const ok = await addQuote(built);
                if (ok) {
                    clearFloatingPick();
                    if (pickMode)
                        setPickMode(false);
                }
            }
            return;
        }
        if (pickedBlock && (pickedBlock.fieldOverride || (root && root.contains(pickedBlock.element)))) {
            const built = buildWxBlockQuote(root ?? pickedBlock.element, pickedBlock, zh);
            if (built) {
                const ok = await addQuote(built);
                if (ok) {
                    clearFloatingPick();
                    if (pickMode)
                        setPickMode(false);
                }
            }
            return;
        }
        if (pickedText) {
            const ok = await addQuote({
                kind: 'text',
                quote: pickedText,
                field: 'body',
            });
            if (ok) {
                globalThis.window?.getSelection?.()?.removeAllRanges();
                clearFloatingPick();
            }
        }
    }, [addQuote, clearFloatingPick, pickMode, pickedBlock, pickedImage, pickedTable, pickedText, zh]);
    // Global keyboard shortcuts: Esc clears pick/lightbox/floating bar; Ctrl/Cmd+Enter adds active selection.
    useEffect(() => {
        const onKeyDown = (event) => {
            if (event.key === 'Escape') {
                if (lightbox) {
                    setLightbox(undefined);
                    return;
                }
                if (showVersions) {
                    setShowVersions(false);
                    return;
                }
                if (showIssues) {
                    setShowIssues(false);
                    return;
                }
                if (barPos)
                    clearFloatingPick();
                if (pickMode) {
                    setPickMode(false);
                    setHoverBox(undefined);
                }
            }
            else if ((event.ctrlKey || event.metaKey) && event.key === 'Enter' && barPos) {
                event.preventDefault();
                void commitFloatingQuote();
            }
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [barPos, clearFloatingPick, commitFloatingQuote, lightbox, pickMode, showIssues, showVersions]);
    function handleBodyInput() {
        bodyDirtyRef.current = true;
        clearFloatingPick();
        const raw = bodyRef.current?.innerHTML ?? '';
        setHtml(raw);
        scheduleSave(title, raw, themeId);
    }
    function handleBodyBlur() {
        // Only re-sanitize & persist when the user actually edited the body;
        // otherwise clicking outside (e.g. clicking a quote button) must NOT rewrite innerHTML and detach picked DOM nodes.
        if (!bodyDirtyRef.current)
            return;
        bodyDirtyRef.current = false;
        const raw = bodyRef.current?.innerHTML ?? html;
        const sanitized = sanitizeWechatHtml(raw, themeId);
        setHtml(sanitized);
        if (bodyRef.current && bodyRef.current.innerHTML !== sanitized) {
            bodyRef.current.innerHTML = sanitized;
        }
        void persist(title, sanitized, themeId);
    }
    function handleSelectionQuote() {
        if (pickMode)
            return;
        const root = bodyRef.current;
        const sel = globalThis.window?.getSelection?.();
        if (!root || !sel || sel.rangeCount === 0)
            return;
        const range = sel.getRangeAt(0);
        if (!root.contains(range.commonAncestorContainer))
            return;
        const selectedText = sel.toString().trim();
        if (selectedText.length > 0) {
            setPickedImage(undefined);
            setPickedTable(undefined);
            setPickedBlock(undefined);
            setPickedText(selectedText.slice(0, 600));
            measureBarForRect(range.getBoundingClientRect());
        }
        else if (pickedText) {
            setPickedText(undefined);
            setBarPos(undefined);
        }
    }
    function handleBodyClick(event) {
        const root = bodyRef.current;
        if (!root)
            return;
        const target = event.target;
        if (!target || !root.contains(target))
            return;
        if (pickMode) {
            event.preventDefault();
            event.stopPropagation();
        }
        const sel = globalThis.window?.getSelection?.();
        const hasTextSelection = Boolean(!pickMode && sel && !sel.isCollapsed && sel.toString().trim().length > 0);
        if (hasTextSelection)
            return;
        // 1. Clicked an inline image
        const clickedImg = target.matches('img')
            ? target
            : (pickMode ? target.closest('figure')?.querySelector('img') ?? null : null);
        if (clickedImg && root.contains(clickedImg)) {
            setPickedText(undefined);
            setPickedTable(undefined);
            setPickedBlock(undefined);
            setPickedImage({
                element: clickedImg,
                src: clickedImg.currentSrc || clickedImg.getAttribute('src') || '',
                alt: clickedImg.getAttribute('alt') || '',
            });
            measureBarForRect(clickedImg.getBoundingClientRect());
            return;
        }
        // 2. Clicked a table cell -> 4-scope selector (Cell / Row / Col / Table)
        const cell = target.closest('td,th');
        const table = cell?.closest('table');
        if (cell && table && root.contains(table)) {
            const grid = buildDomTableGrid(table);
            const entry = grid.findCell(cell);
            if (entry) {
                setPickedText(undefined);
                setPickedImage(undefined);
                setPickedBlock(undefined);
                setPickedTable({
                    table,
                    rowIndex: entry.originRow,
                    colIndex: entry.originCol,
                    rowCount: grid.rows.length,
                    colCount: grid.colCount,
                    scope: 'table',
                });
                const rect = table.getBoundingClientRect();
                measureBarForRect(rect.width === 0 && rect.height === 0 ? cell.getBoundingClientRect() : rect);
                return;
            }
        }
        // 3. In pickMode: pick any block (paragraph, heading, list, callout, code, card, section);
        //    outside pickMode: clicking a rich object block (blockquote, pre, figure, styled section card) also offers quoting!
        const chain = pickMode
            ? findWxObjectChain(target, root)
            : findWxDirectObjectChain(target, root);
        if (chain.length > 0) {
            const [element, ...parents] = chain;
            setPickedText(undefined);
            setPickedImage(undefined);
            setPickedTable(undefined);
            setPickedBlock({
                element: element,
                kind: classifyWxObject(element),
                parents,
                history: [],
            });
            measureBarForRect(element.getBoundingClientRect());
            return;
        }
        // Otherwise dismiss stale floating bar when clicking plain text in normal editing mode
        if (!pickMode) {
            clearFloatingPick();
        }
    }
    function handleBodyDblClick(event) {
        const target = event.target;
        if (target && target.matches('img')) {
            const img = target;
            const src = img.currentSrc || img.getAttribute('src') || '';
            if (src) {
                event.preventDefault();
                clearFloatingPick();
                setLightbox({ src, alt: img.getAttribute('alt') || '', actual: false });
            }
        }
    }
    function handleBodyMouseMove(event) {
        if (!pickMode) {
            if (hoverBox)
                setHoverBox(undefined);
            return;
        }
        const root = bodyRef.current;
        const stage = stageRef.current;
        const target = event.target;
        if (!root || !stage || !target || !root.contains(target)) {
            if (hoverBox)
                setHoverBox(undefined);
            return;
        }
        let hit;
        if (target.matches('img'))
            hit = target;
        else {
            const cell = target.closest('td,th');
            if (cell && root.contains(cell))
                hit = cell;
            else
                hit = findWxObjectChain(target, root)[0];
        }
        if (!hit) {
            if (hoverBox)
                setHoverBox(undefined);
            return;
        }
        const sBox = stage.getBoundingClientRect();
        const rect = hit.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) {
            if (hoverBox)
                setHoverBox(undefined);
            return;
        }
        const next = {
            top: Math.round(rect.top - sBox.top + stage.scrollTop),
            left: Math.round(rect.left - sBox.left + stage.scrollLeft),
            width: Math.round(rect.width),
            height: Math.round(rect.height),
            label: wxHoverLabel(hit, zh),
        };
        setHoverBox(prev => (prev && prev.top === next.top && prev.left === next.left && prev.width === next.width && prev.height === next.height && prev.label === next.label
            ? prev
            : next));
    }
    function handleSheetPickHover(boxEl, label) {
        if (!pickMode || !boxEl || !stageRef.current)
            return;
        const stage = stageRef.current;
        const sBox = stage.getBoundingClientRect();
        const rect = boxEl.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0)
            return;
        const next = {
            top: Math.round(rect.top - sBox.top + stage.scrollTop),
            left: Math.round(rect.left - sBox.left + stage.scrollLeft),
            width: Math.round(rect.width),
            height: Math.round(rect.height),
            label,
        };
        setHoverBox(prev => (prev && prev.top === next.top && prev.left === next.left && prev.width === next.width && prev.height === next.height && prev.label === next.label
            ? prev
            : next));
    }
    function handlePickMetaBlock(field, el, text, event) {
        if (!pickMode || !el)
            return;
        const clean = text.trim();
        if (!clean)
            return;
        event.preventDefault();
        event.stopPropagation();
        setPickedText(undefined);
        setPickedImage(undefined);
        setPickedTable(undefined);
        setPickedBlock({
            element: el,
            kind: 'block',
            parents: [],
            history: [],
            fieldOverride: field,
            textOverride: clean,
        });
        measureBarForRect(el.getBoundingClientRect());
    }
    function handleCoverImageClick(event) {
        const img = event.currentTarget;
        const src = img.currentSrc || img.getAttribute('src') || '';
        if (!src)
            return;
        event.stopPropagation();
        setPickedText(undefined);
        setPickedTable(undefined);
        setPickedBlock(undefined);
        setPickedImage({
            element: img,
            src,
            alt: title || '公众号文章封面图',
            isCover: true,
        });
        measureBarForRect(img.getBoundingClientRect());
    }
    const locateQuoteTarget = useCallback((meta, fallbackText) => {
        if (meta?.image?.isCover) {
            const el = coverMediaRef.current;
            if (el) {
                el.scrollIntoView?.({ block: 'center', behavior: 'smooth' });
                el.dataset.wxFlash = 'true';
                setTimeout(() => { delete el.dataset.wxFlash; }, 1400);
            }
            return;
        }
        if (meta?.field === 'title' && titleWrapRef.current) {
            const el = titleWrapRef.current;
            el.scrollIntoView?.({ block: 'center', behavior: 'smooth' });
            el.dataset.wxFlash = 'true';
            setTimeout(() => { delete el.dataset.wxFlash; }, 1400);
            return;
        }
        if (meta?.field === 'digest' && digestBoxRef.current) {
            const el = digestBoxRef.current;
            el.scrollIntoView?.({ block: 'center', behavior: 'smooth' });
            el.dataset.wxFlash = 'true';
            setTimeout(() => { delete el.dataset.wxFlash; }, 1400);
            return;
        }
        const root = bodyRef.current;
        if (!root)
            return;
        let target;
        if (meta?.domPath && meta.domPath.length > 0) {
            target = resolveElementByPath(root, meta.domPath);
        }
        const needle = (meta?.quote || fallbackText || '').trim().slice(0, 32);
        if (!target && needle) {
            const candidates = Array.from(root.querySelectorAll('p,h2,h3,blockquote,li,td,th,pre,section,figure'));
            target = candidates.find(el => (el.textContent ?? '').includes(needle));
        }
        if (target) {
            target.scrollIntoView?.({ block: 'center', behavior: 'smooth' });
            target.dataset.wxFlash = 'true';
            setTimeout(() => { delete target.dataset.wxFlash; }, 1400);
        }
    }, []);
    const locateSentQuote = useCallback((item) => {
        const id = item.kind === 'text' ? item.rangeId : item.refId;
        const meta = lookupQuoteMeta(id);
        locateQuoteTarget(meta, item.kind === 'text' ? item.quote : item.alt);
    }, [locateQuoteTarget, lookupQuoteMeta]);
    function handleObjectiveFix() {
        const raw = bodyRef.current?.innerHTML ?? html;
        const baseHtml = sanitizeWechatHtml(raw, themeId);
        const fixedTitle = applyObjectiveReplacements(title, compliance.issues);
        const fixedDigest = applyObjectiveReplacements(digest, compliance.issues);
        const fixedHtml = sanitizeWechatHtml(applyObjectiveReplacements(raw, compliance.issues), themeId);
        const changed = fixedTitle !== title || fixedDigest !== digest || fixedHtml !== baseHtml;
        if (changed) {
            setTitle(fixedTitle);
            setDigest(fixedDigest);
            setHtml(fixedHtml);
            if (bodyRef.current)
                bodyRef.current.innerHTML = fixedHtml;
            void persist(fixedTitle, fixedHtml, themeId, fixedDigest);
            const replacedCount = compliance.issues.filter(i => i.word && i.suggestion).length;
            setSyncNotice(replacedCount > 0 ? `已客观化替换 ${replacedCount} 处极限词` : '已客观化替换违规表述');
            setTimeout(() => setSyncNotice(undefined), 3500);
        }
        return changed;
    }
    function handleQuickDeExtreme() {
        if (handleObjectiveFix())
            return;
        const customWords = compliance.issues
            .filter(i => i.word && !i.suggestion)
            .map(i => `「${i.word}」`);
        const instruction = customWords.length > 0
            ? `请将标题、摘要和正文中的禁用词（${customWords.join('、')}）及其他广告法极限词替换为客观自然的表达，并直接更新到右侧文章视图`
            : '请全面排查标题、摘要和正文中的广告法极限词、夸大承诺及绝对化表述（如「最、第一、顶级、唯一、绝对、100%、秒杀、颠覆」等），全部改写为客观自然的表达并直接更新到右侧文章视图';
        sendQuickPrompt(instruction);
    }
    function handleCoverUpload(event) {
        const file = event.target.files?.[0];
        if (!file || !api.saveWxCover)
            return;
        const reader = new FileReader();
        reader.onload = () => {
            const dataUrl = typeof reader.result === 'string' ? reader.result : '';
            const base64 = dataUrl.includes(',') ? dataUrl.split(',')[1] ?? '' : '';
            if (!base64)
                return;
            const mime = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
            void api.saveWxCover(work.id, file.name, mime, base64).then(onWorkChange).catch(() => undefined);
        };
        reader.readAsDataURL(file);
    }
    function sendQuickPrompt(instruction) {
        const { message, usedStaged } = buildPromptWithQuotes(instruction);
        const bridge = chatFor(work.id);
        if (bridge.append(message)) {
            bridge.focus();
            return;
        }
        setFallbackFeed(prev => [
            ...prev,
            { role: 'user', text: message },
            { role: 'assistant', text: `已收到指令（遵循公众号规范与广告法合规约束）：${instruction}` },
        ]);
        if (usedStaged)
            void clearQuotes();
    }
    const hasDraft = Boolean(work.receipt?.draftId);
    const syncLabel = syncNotice
        ? syncNotice
        : saving
            ? '保存中…'
            : hasDraft
                ? (work.dirtySinceSync ? '有未推修改' : '已同步草稿箱')
                : (savedAt ? `已保存 ${savedAt}` : '已保存');
    const syncTone = syncNotice ? 'ok' : hasDraft ? (work.dirtySinceSync ? 'warn' : 'ok') : 'muted';
    return (_jsx("div", { style: { display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }, "data-wx-studio": "article", children: _jsxs("div", { className: "dsh-wx-split", children: [_jsxs("aside", { className: "dsh-wx-chat-col", children: [_jsxs("div", { className: "dsh-wx-chat-head", children: [_jsxs("span", { className: "dsh-wx-chat-title", children: [_jsx("span", { className: "dsh-wx-chat-dot", "aria-hidden": "true" }), "\u5199\u4F5C\u52A9\u624B"] }), _jsx("span", { className: "dsh-wx-chat-scope", "data-active": quotes.length > 0 ? 'true' : 'false', title: "\u9009\u4E2D\u6587\u5B57\u3001\u70B9\u51FB\u8868\u683C/\u56FE\u7247\u6216\u5F00\u542F\u62FE\u53D6\u533A\u5757\u53EF\u7CBE\u51C6\u5F15\u7528\u5230\u5BF9\u8BDD", children: quotes.length > 0
                                        ? `已引用 ${quotes.length} 处`
                                        : (work.sources?.length ? `${work.sources.length} 份素材` : '选中可引用') })] }), _jsxs("div", { className: "dsh-wx-skill-bar", "data-wx-skill-bar": "", children: [_jsxs("label", { className: "dsh-wx-skill-toggle", "data-enabled": skillState.enabled ? 'true' : 'false', title: `${skillState.name}（wechat-mp-writer v${skillState.version}）：${skillState.description}`, children: [_jsx("input", { type: "checkbox", "data-action": "toggle-wx-skill", checked: skillState.enabled, onChange: e => onToggleSkill?.(e.target.checked) }), _jsx("span", { children: skillState.name })] }), _jsx("span", { className: "dsh-wx-skill-ver", children: skillState.enabled ? `自动调用 · v${skillState.version}` : `已关闭 · v${skillState.version}` })] }), quoteNotice ? (_jsxs("div", { className: "dsh-wx-quote-chip", "data-wx-quote-notice": "", children: [_jsx("span", { children: quoteNotice }), _jsx("button", { type: "button", "aria-label": "\u5173\u95ED\u63D0\u793A", onClick: clearQuoteNotice, children: "\u2715" })] })) : null, _jsxs("div", { ref: chatStageRef, className: "dsh-wx-chat-slot", children: [renderChat && work.sessionId ? (renderChat({ workId: work.id, sessionId: work.sessionId, zh })) : (_jsxs("div", { style: { padding: 12, display: 'flex', flexDirection: 'column', gap: 8, flex: 1 }, children: [fallbackFeed.map((m, idx) => (_jsx("div", { style: {
                                                padding: '8px 10px',
                                                borderRadius: 9,
                                                fontSize: 12.5,
                                                lineHeight: 1.55,
                                                background: m.role === 'user' ? '#e1f3ea' : '#fff',
                                                border: m.role === 'user' ? 'none' : '1px solid #dce5e0',
                                                alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start',
                                            }, children: m.text }, idx))), _jsxs("div", { style: { marginTop: 'auto', display: 'flex', gap: 6 }, children: [_jsx("input", { type: "text", value: fallbackInput, placeholder: "\u8F93\u5165\u4FEE\u6539\u8981\u6C42\u6216\u9009\u4E2D\u53F3\u4FA7\u6587\u5B57/\u533A\u5757\u5F15\u7528\u2026", style: { flex: 1, border: '1px solid #dce5e0', borderRadius: 8, padding: '6px 9px', fontSize: 12.5 }, onChange: e => setFallbackInput(e.target.value), onKeyDown: e => {
                                                        if (e.key === 'Enter' && fallbackInput.trim()) {
                                                            sendQuickPrompt(fallbackInput.trim());
                                                            setFallbackInput('');
                                                        }
                                                    } }), _jsx("button", { type: "button", className: "dsh-wx-btn primary", onClick: () => {
                                                        if (!fallbackInput.trim())
                                                            return;
                                                        sendQuickPrompt(fallbackInput.trim());
                                                        setFallbackInput('');
                                                    }, children: "\u53D1\u9001" })] })] })), _jsx(WxQuoteDock, { stageRef: chatStageRef, quotes: quotes, sentQuotes: sentQuotes, zh: zh, onLocateStaged: item => locateQuoteTarget(item), onLocateSent: locateSentQuote, onRemove: id => { void removeQuote(id); }, onClear: () => { void clearQuotes(); } })] }), _jsxs("div", { className: "dsh-wx-quick-pills", title: WX_ARTICLE_EDITORIAL_PROMPT, children: [_jsx("button", { type: "button", className: "dsh-wx-quick-pill", "data-action": "wx-quick-de-extreme", onClick: handleQuickDeExtreme, children: "\u53BB\u6781\u9650\u8BCD" }), _jsx("button", { type: "button", className: "dsh-wx-quick-pill", onClick: () => sendQuickPrompt('将导语精炼到 80–150 字，明确说明这篇文章解决什么问题'), children: "\u7CBE\u70BC\u5BFC\u8BED" }), _jsx("button", { type: "button", className: "dsh-wx-quick-pill", onClick: () => sendQuickPrompt('将过长段落拆分为 40–110 字短段，适配手机阅读'), children: "\u4F18\u5316\u624B\u673A\u65AD\u884C" })] })] }), _jsxs("section", { className: "dsh-wx-canvas-col", children: [_jsxs("div", { className: "dsh-wx-canvas-bar", children: [_jsxs("div", { className: "dsh-wx-bar-group", children: [_jsxs("div", { className: "dsh-wx-seg", role: "group", "aria-label": "\u9605\u8BFB\u89C6\u56FE\u5207\u6362", children: [_jsx("button", { type: "button", "data-reading-mode": "web", "aria-pressed": readingMode === 'web', onClick: () => setReadingMode('web'), children: "\u7F51\u9875" }), _jsx("button", { type: "button", "data-reading-mode": "mobile", "aria-pressed": readingMode === 'mobile', onClick: () => setReadingMode('mobile'), children: "\u624B\u673A" })] }), _jsxs("button", { type: "button", className: "dsh-wx-pick-toggle", "data-action": "toggle-wx-pick-mode", "aria-pressed": pickMode, "data-active": pickMode ? 'true' : undefined, title: pickMode
                                                ? '拾取已开启：悬停查看虚边框，单击将任意区块/表格行列/图片添加到对话（再次点击或 Esc 退出）'
                                                : '开启后悬停显示虚边框，单击即可将任意区块/表格行列/图片添加到对话（Esc 退出）', onClick: () => {
                                                setPickMode(prev => {
                                                    const next = !prev;
                                                    if (!next) {
                                                        setHoverBox(undefined);
                                                        clearFloatingPick();
                                                    }
                                                    return next;
                                                });
                                            }, children: [_jsx("span", { className: "dsh-wx-pick-mark", "aria-hidden": "true" }), "\u62FE\u53D6\u533A\u5757"] }), _jsx("span", { className: "dsh-wx-bar-sep", "aria-hidden": "true" }), _jsx("div", { className: "dsh-wx-swatches", role: "group", "aria-label": "\u6392\u7248\u6A21\u7248", children: ARTICLE_TEMPLATE_IDS.map(id => {
                                                const spec = ARTICLE_TEMPLATES[id];
                                                const active = themeId === id;
                                                return (_jsxs("button", { type: "button", className: "dsh-wx-swatch-btn", "data-article-template": id, "aria-pressed": active, title: `${spec.name} · ${spec.tagline}`, onClick: () => switchTemplate(id), children: [_jsx("span", { className: "dsh-wx-swatch-dot", style: { background: spec.accentColor }, "aria-hidden": "true" }), active ? _jsx("span", { className: "dsh-wx-swatch-label", children: spec.name }) : null] }, id));
                                            }) })] }), _jsxs("div", { className: "dsh-wx-bar-group", children: [_jsx("span", { className: "dsh-wx-quiet-meta", title: charCount > 0 ? `正文 ${charCount} 字，约读 ${readMinutes} 分钟` : '空白草稿，可在左侧对话向 AI 提出写作要求', children: charCount > 0 ? `${charCount} 字 · ${readMinutes} 分钟` : '空白草稿' }), _jsxs("span", { className: "dsh-wx-sync-dot-label", "data-tone": syncTone, "data-wx-sync-badge": "", children: [_jsx("i", { "aria-hidden": "true" }), syncLabel] }), compliance.errorCount > 0 ? (_jsxs("button", { type: "button", className: "dsh-wx-status-btn danger", "data-compliance-badge": "error", title: "\u70B9\u51FB\u4E00\u952E\u5C06\u5E7F\u544A\u6CD5\u6781\u9650\u8BCD\u66FF\u6362\u4E3A\u5BA2\u89C2\u8868\u8FBE", onClick: handleObjectiveFix, children: [compliance.errorCount, " \u5904\u6781\u9650\u8BCD \u00B7 \u4FEE\u590D"] })) : (_jsxs("button", { type: "button", className: "dsh-wx-status-btn ok", "data-compliance-badge": "ok", "aria-expanded": showIssues, title: "\u67E5\u770B\u5E7F\u544A\u6CD5\u4E0E\u5BFC\u8BED\u957F\u5EA6\u4F53\u68C0\u8BE6\u60C5", onClick: () => { setShowIssues(v => !v); setShowVersions(false); }, children: [_jsx("i", { "aria-hidden": "true" }), "\u5408\u89C4", compliance.warnCount > 0 ? ` (${compliance.warnCount})` : ''] })), _jsx("span", { className: "dsh-wx-bar-sep", "aria-hidden": "true" }), _jsx("button", { type: "button", className: "dsh-wx-ghost-btn", "data-action": "toggle-wx-versions", "aria-expanded": showVersions, onClick: () => { setShowIssues(false); void toggleVersions(); }, children: "\u5386\u53F2" }), _jsx("button", { type: "button", className: "dsh-wx-ghost-btn", "data-action": "convert-to-tietu", onClick: onConvertToTietu, children: "\u8F6C\u8D34\u56FE" }), _jsx("button", { type: "button", className: "dsh-wx-btn push", "data-action": "open-wx-push", onClick: onOpenPush, children: hasDraft ? '更新草稿箱' : '推草稿箱' })] }), showVersions ? (_jsxs("div", { className: "dsh-wx-popover", role: "dialog", "aria-label": "\u7248\u672C\u5386\u53F2", children: [_jsxs("div", { className: "dsh-wx-popover-head", children: [_jsxs("span", { children: ["\u7248\u672C\u5386\u53F2", versions.length > 0 ? `（最近 ${Math.min(versions.length, 15)} 版）` : ''] }), _jsx("button", { type: "button", "aria-label": "\u5173\u95ED\u7248\u672C\u5386\u53F2", onClick: () => setShowVersions(false), children: "\u2715" })] }), versionError ? (_jsx("p", { className: "dsh-wx-popover-empty", role: "alert", style: { color: '#a63d2f', paddingBottom: 4 }, children: versionError })) : null, versions.length === 0 ? (_jsx("p", { className: "dsh-wx-popover-empty", "data-wx-version-strip": "", children: "\u6682\u65E0\u5386\u53F2\u5FEB\u7167\uFF0C\u7F16\u8F91\u6216 AI \u6539\u7A3F\u540E\u81EA\u52A8\u8BB0\u5F55\u3002" })) : (_jsx("div", { className: "dsh-wx-version-list", "data-wx-version-strip": "", children: versions.slice(0, 15).map(v => {
                                                const timeText = v.createdAt
                                                    ? new Date(v.createdAt).toLocaleString('zh-CN', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' })
                                                    : '';
                                                const busy = restoringVersion === v.n;
                                                return (_jsxs("div", { className: "dsh-wx-version-row", children: [_jsxs("div", { className: "dsh-wx-version-meta", children: [_jsxs("span", { className: "dsh-wx-version-num", children: ["v", v.n] }), _jsxs("span", { className: "dsh-wx-version-info", title: v.title || '', children: [v.chars, " \u5B57", timeText ? ` · ${timeText}` : ''] })] }), _jsx("button", { type: "button", className: "dsh-wx-version-restore", disabled: restoringVersion !== undefined, onClick: () => {
                                                                void restoreArticleVersion(v.n).then(ok => {
                                                                    if (ok)
                                                                        setShowVersions(false);
                                                                });
                                                            }, children: busy ? '恢复中…' : '恢复' })] }, v.n));
                                            }) }))] })) : null, showIssues ? (_jsxs("div", { className: "dsh-wx-popover", "data-wx-compliance-popover": "", role: "dialog", "aria-label": "\u6587\u7AE0\u4F53\u68C0\u8BE6\u60C5", children: [_jsxs("div", { className: "dsh-wx-popover-head", children: [_jsx("span", { children: "\u6587\u7AE0\u5408\u89C4\u4E0E\u9605\u8BFB\u4F53\u68C0" }), _jsx("button", { type: "button", "aria-label": "\u5173\u95ED\u4F53\u68C0\u8BE6\u60C5", onClick: () => setShowIssues(false), children: "\u2715" })] }), _jsxs("div", { className: "dsh-wx-popover-body", children: [_jsxs("div", { className: "dsh-wx-metric-line", children: [_jsx("span", { children: "\u5E7F\u544A\u6CD5\u6781\u9650\u8BCD" }), _jsx("strong", { style: { color: compliance.errorCount > 0 ? '#a63d2f' : '#058a43' }, children: compliance.errorCount > 0 ? `${compliance.errorCount} 处待修复` : '全部通过 ✓' })] }), compliance.leadChars !== undefined ? (_jsxs("div", { className: "dsh-wx-metric-line", children: [_jsx("span", { children: "\u5BFC\u8BED\u5B57\u6570\uFF08\u5EFA\u8BAE 80\u2013150 \u5B57\uFF09" }), _jsxs("strong", { style: { color: compliance.leadOk ? '#11654f' : '#8a4b12' }, children: [compliance.leadChars, " \u5B57 ", compliance.leadOk ? '✓' : ''] })] })) : null, compliance.issues.length > 0 ? (_jsx("div", { className: "dsh-wx-issue-list", children: compliance.issues.map(issue => (_jsxs("div", { className: issue.severity === 'error' ? 'err' : 'warn', children: ["\u2022 ", issue.message] }, issue.id))) })) : (_jsx("p", { className: "dsh-wx-popover-empty", style: { padding: '6px 0 0' }, children: "\u672A\u53D1\u73B0\u8FDD\u89C4\u8BCD\u6216\u6BB5\u843D\u8FC7\u957F\u95EE\u9898\u3002" }))] })] })) : null] }), _jsxs("div", { ref: stageRef, className: "dsh-wx-article-stage", "data-stage-mode": readingMode, "data-pick-mode": pickMode ? 'true' : 'false', onMouseLeave: () => setHoverBox(undefined), children: [hoverBox && pickMode ? (_jsx("div", { className: "dsh-wx-pick-overlay", style: {
                                        top: hoverBox.top,
                                        left: hoverBox.left,
                                        width: hoverBox.width,
                                        height: hoverBox.height,
                                    }, "aria-hidden": "true", children: _jsx("span", { className: "dsh-wx-pick-tag", children: hoverBox.label }) })) : null, barPos ? (_jsx(WxFloatingQuoteBar, { pos: barPos, zh: zh, pickedTable: pickedTable, pickedBlock: pickedBlock, pickedImage: pickedImage, onAdd: () => { void commitFloatingQuote(); }, onTableScopeChange: scope => {
                                        setPickedTable(prev => (prev ? { ...prev, scope } : prev));
                                    }, onPickParent: () => {
                                        setPickedBlock(prev => {
                                            if (!prev || prev.parents.length === 0)
                                                return prev;
                                            const [next, ...rest] = prev.parents;
                                            if (!next)
                                                return prev;
                                            measureBarForRect(next.getBoundingClientRect());
                                            return {
                                                element: next,
                                                kind: classifyWxObject(next),
                                                parents: rest,
                                                history: [prev.element, ...prev.history],
                                            };
                                        });
                                    }, onPickInner: () => {
                                        setPickedBlock(prev => {
                                            if (!prev || prev.history.length === 0)
                                                return prev;
                                            const [inner, ...rest] = prev.history;
                                            if (!inner)
                                                return prev;
                                            measureBarForRect(inner.getBoundingClientRect());
                                            return {
                                                element: inner,
                                                kind: classifyWxObject(inner),
                                                parents: [prev.element, ...prev.parents],
                                                history: rest,
                                            };
                                        });
                                    } })) : null, _jsxs("article", { className: `dsh-wx-article-sheet ${readingMode === 'mobile' ? 'is-mobile' : 'is-web'}`, "data-view-mode": readingMode, "data-template-id": themeId, style: { background: template.canvasBg }, children: [readingMode === 'mobile' ? (_jsxs("div", { className: "dsh-wx-mobile-chrome", "aria-hidden": "true", children: [_jsx("span", { children: "9:41" }), _jsx("span", { className: "dsh-wx-mobile-pill" }), _jsx("span", { children: "\u516C\u4F17\u53F7\u9884\u89C8" })] })) : null, (() => {
                                            const hasCover = Boolean(work.coverCrop?.dataUrl);
                                            const stackedCover = isStackedDualCover(work.coverCrop);
                                            const hasContent = charCount > 0 || title.trim().length > 0;
                                            const mediaModeClass = !hasCover
                                                ? 'is-empty'
                                                : coverRatio === '1:1'
                                                    ? 'is-square'
                                                    : coverRatio === 'composite'
                                                        ? 'is-composite'
                                                        : 'is-wide';
                                            const nextCoverRatio = () => {
                                                if (coverRatio === '2.35:1')
                                                    return '1:1';
                                                if (coverRatio === '1:1')
                                                    return stackedCover ? 'composite' : '2.35:1';
                                                return '2.35:1';
                                            };
                                            const ratioLabel = coverRatio === '2.35:1'
                                                ? '横图 2.35:1'
                                                : coverRatio === '1:1'
                                                    ? '方图 1:1'
                                                    : '拼接原图';
                                            return (_jsxs(_Fragment, { children: [_jsx("div", { ref: coverMediaRef, className: `dsh-wx-cover-media ${mediaModeClass}`, "data-has-cover-image": hasCover ? 'true' : 'false', "data-stacked-cover": stackedCover ? 'true' : 'false', onMouseMove: () => handleSheetPickHover(coverMediaRef.current, '文章封面'), children: hasCover ? (_jsx("img", { className: "dsh-wx-cover-img", src: work.coverCrop.dataUrl, alt: title || '公众号文章双图拼接封面', title: "\u70B9\u51FB\u5C01\u9762\u56FE\u53EF\u6DFB\u52A0\u5230\u5BF9\u8BDD\u4FEE\u6539", style: { cursor: 'pointer' }, onClick: handleCoverImageClick })) : (_jsxs("div", { className: "dsh-wx-cover-empty", "data-wx-cover-empty": "true", children: [_jsx("span", { className: "dsh-wx-cover-empty-title", children: "\u5C01\u9762\u56FE\u6682\u4E3A\u7A7A\u767D" }), _jsx("span", { className: "dsh-wx-cover-empty-sub", children: "\u6587\u7AE0\u751F\u6210\u5185\u5BB9\u540E\u5C06\u6309\u5185\u7F6E\u6280\u80FD\u81EA\u52A8\u751F\u6210\u300C\u4E0A 2.35:1 \u6A2A\u56FE + \u4E0B 1:1 \u65B9\u56FE\u300D\u53CC\u56FE\u62FC\u63A5\u5C01\u9762\uFF0C\u65B9\u4FBF\u540C\u65F6\u8BBE\u7F6E\u6D88\u606F\u5217\u8868\u4E0E\u8F6C\u53D1\u5361\u7247\u5C01\u9762" })] })) }), _jsxs("div", { className: "dsh-wx-cover-bar", children: [_jsx("div", { className: "dsh-wx-cover-actions", children: hasCover ? (_jsxs(_Fragment, { children: [_jsx("button", { type: "button", className: "dsh-wx-cover-btn", "data-cover-ratio-toggle": "", title: "\u5207\u6362\u9884\u89C8\uFF1A\u6D88\u606F\u5217\u8868\u6A2A\u56FE 2.35:1 / \u8F6C\u53D1\u5361\u7247\u65B9\u56FE 1:1 / \u62FC\u63A5\u539F\u56FE", onClick: () => setCoverRatio(nextCoverRatio()), children: ratioLabel }), _jsxs("span", { className: "dsh-wx-cover-status", "data-cover-crops-ready": "true", children: ["\u2713 ", readingMode === 'mobile'
                                                                                    ? '双图就绪'
                                                                                    : (stackedCover ? '上 2.35:1 + 下 1:1 双图已就绪' : '横图 + 方图已就绪')] })] })) : (_jsx("span", { className: "dsh-wx-cover-hint", children: "\u652F\u6301\u4E0A 2.35:1 + \u4E0B 1:1 \u53CC\u56FE\u62FC\u63A5\u5C01\u9762" })) }), _jsxs("div", { className: "dsh-wx-cover-actions", children: [hasCover && work.coverCrop?.dataUrl ? (_jsx("a", { className: "dsh-wx-cover-btn", href: work.coverCrop.dataUrl, download: work.coverCrop.filename || 'wechat-cover-composite.png', title: "\u4E0B\u8F7D 900\u00D71283 \u53CC\u56FE\u62FC\u63A5\u539F\u56FE\uFF0C\u65B9\u4FBF\u5728\u516C\u4F17\u53F7\u540E\u53F0\u76F4\u63A5\u88C1\u5207\u4E24\u4E2A\u5C01\u9762\u4F4D", children: "\u4E0B\u8F7D\u539F\u56FE" })) : null, api.generateWxCover ? (_jsx("button", { type: "button", className: "dsh-wx-cover-btn primary", "data-action": "generate-wx-cover", disabled: generatingCover || !hasContent, title: !hasContent ? '请先通过左侧对话生成或输入文章内容，再生成封面图' : '按文章内容生成上 2.35:1 + 下 1:1 双图拼接封面', onClick: () => { void handleGenerateCover(); }, children: generatingCover ? '生成中…' : hasCover ? '✨ 重新生成' : '✨ 生成封面' })) : null, _jsxs("label", { className: "dsh-wx-cover-btn", children: [hasCover ? '更换' : '上传封面', _jsx("input", { type: "file", accept: "image/jpeg,image/png", style: { display: 'none' }, onChange: handleCoverUpload })] })] })] })] }));
                                        })(), _jsx("div", { ref: titleWrapRef, className: "dsh-wx-title-wrap", "data-picked": pickedBlock?.fieldOverride === 'title' ? '' : undefined, "data-attached": quotes.some(q => q.field === 'title') ? '' : undefined, onMouseMove: () => handleSheetPickHover(titleWrapRef.current, '文章标题'), onClick: e => handlePickMetaBlock('title', titleWrapRef.current, title, e), children: _jsx("input", { className: "dsh-wx-article-title-input", "aria-label": "\u6587\u7AE0\u6807\u9898", placeholder: "\u8BF7\u8F93\u5165\u6587\u7AE0\u6807\u9898\uFF08\u226464 \u5B57\uFF09", maxLength: 64, readOnly: pickMode, value: title, onChange: e => {
                                                    setTitle(e.target.value);
                                                    scheduleSave(e.target.value, bodyRef.current?.innerHTML ?? html, themeId);
                                                } }) }), _jsxs("div", { className: "dsh-wx-article-meta", children: [_jsxs("span", { children: ["\u539F\u521B \u00B7 ", accountOutcome?.draftAuthor || account?.label || '未绑定账号'] }), _jsx("span", { children: template.name }), _jsx("span", { children: readingMode === 'web' ? '网页阅读版' : '手机阅读版' })] }), _jsxs("div", { ref: digestBoxRef, className: "dsh-wx-digest-box", "data-wx-digest-box": "", "data-picked": pickedBlock?.fieldOverride === 'digest' ? '' : undefined, "data-attached": quotes.some(q => q.field === 'digest') ? '' : undefined, onMouseMove: () => handleSheetPickHover(digestBoxRef.current, '文章摘要'), onClick: e => handlePickMetaBlock('digest', digestBoxRef.current, digest, e), children: [_jsxs("div", { className: "dsh-wx-digest-head", children: [_jsxs("span", { children: ["\uD83D\uDCDD ", readingMode === 'mobile' ? '文章摘要' : '文章摘要（推草稿箱自动填入）'] }), _jsxs("div", { className: "dsh-wx-digest-tools", children: [_jsxs("span", { className: `dsh-wx-digest-count ${[...digest].length > WX_DIGEST_API_MAX ? 'warn' : ''}`, children: [[...digest].length, "/", WX_DIGEST_EDITOR_MAX] }), _jsx("button", { type: "button", className: "dsh-wx-digest-gen", "data-action": "generate-wx-digest", onClick: handleGenerateDigest, children: "\u2728 \u751F\u6210\u6458\u8981" })] })] }), _jsx("textarea", { className: "dsh-wx-digest-input", "aria-label": "\u6587\u7AE0\u6458\u8981", rows: 2, maxLength: WX_DIGEST_EDITOR_MAX, readOnly: pickMode, placeholder: "\u81EA\u52A8\u6839\u636E\u5BFC\u8BED\u4E0E\u6B63\u6587\u751F\u6210\uFF0C\u4E0D\u8D85\u8FC7 200 \u5B57\u2026", value: digest, onChange: e => {
                                                        const next = [...e.target.value].slice(0, WX_DIGEST_EDITOR_MAX).join('');
                                                        setDigest(next);
                                                        scheduleSave(title, bodyRef.current?.innerHTML ?? html, themeId, next);
                                                    } }), [...digest].length > WX_DIGEST_API_MAX ? (_jsxs("div", { className: "dsh-wx-digest-hint", children: ["\u63D0\u793A\uFF1A\u5FAE\u4FE1\u8349\u7A3F\u7BB1\u63A5\u53E3\u9650\u5236\u6458\u8981\u4E0D\u8D85\u8FC7 ", WX_DIGEST_API_MAX, " \u5B57\uFF0C\u5F53\u524D\u5DF2\u4FDD\u5B58\u5B8C\u6574\u6458\u8981\uFF0C\u63A8\u9001\u65F6\u4F1A\u81EA\u52A8\u7CBE\u7B80\u81F3 ", WX_DIGEST_API_MAX, " \u5B57\u4EE5\u5185\u3002"] })) : null] }), _jsx("div", { ref: bodyRef, className: "dsh-wx-article-body", "data-wx-article-editor": "", "data-placeholder": "\u5728\u5DE6\u4FA7\u5BF9\u8BDD\u6846\u5411 AI \u63D0\u51FA\u5199\u4F5C\u8981\u6C42\u5373\u53EF\u81EA\u52A8\u751F\u6210\u6587\u7AE0\uFF0C\u6216\u76F4\u63A5\u5728\u8FD9\u91CC\u8F93\u5165\u6B63\u6587\u2026", contentEditable: !pickMode, suppressContentEditableWarning: true, role: "textbox", "aria-multiline": "true", "aria-label": "\u516C\u4F17\u53F7\u6587\u7AE0 HTML \u6B63\u6587", onInput: handleBodyInput, onBlur: handleBodyBlur, onMouseUp: handleSelectionQuote, onClick: handleBodyClick, onDoubleClick: handleBodyDblClick, onMouseMove: handleBodyMouseMove })] })] }), lightbox ? (_jsx(WxImageLightbox, { image: lightbox, zh: zh, onToggleActual: () => setLightbox(prev => (prev ? { ...prev, actual: !prev.actual } : prev)), onClose: () => setLightbox(undefined) })) : null] })] }) }));
}
//# sourceMappingURL=wx-article-studio.js.map