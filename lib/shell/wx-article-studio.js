import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/**
 * WeChat Official Account Article Studio (`news`).
 * - Reuses `DocCanvas` host native conversation slot (`renderChat`)
 * - Strict WeChat Draft Box-compatible inline-style HTML invariant
 * - 4 mobile-optimized reading typography templates
 * - Click / text-selection surgical quoting ("指哪改哪") + direct inline editing
 * - Live Advertising Law & editorial compliance scanner + one-click objective replacement
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { ARTICLE_TEMPLATE_IDS, ARTICLE_TEMPLATES, articleTemplateFor, extractPlainTextFromHtml, sanitizeWechatHtml, workToWechatHtml, } from '../shared/article.js';
import { applyObjectiveReplacements, scanWxCompliance, WX_ARTICLE_EDITORIAL_PROMPT, } from '../shared/wx-compliance.js';
import { chatFor } from './doc-chat-bridge.js';
export function WxArticleStudio({ api, work, zh, account, accountOutcome, renderChat, beforeLeave, onWorkChange, onConvertToTietu, onOpenPush, }) {
    const initialTheme = work.articleThemeId || accountOutcome?.defaultArticleTheme || 'editorial-sage';
    const [title, setTitle] = useState(work.title);
    const [themeId, setThemeId] = useState(initialTheme in ARTICLE_TEMPLATES ? initialTheme : 'editorial-sage');
    const [html, setHtml] = useState(() => workToWechatHtml(work, initialTheme));
    const [quote, setQuote] = useState(undefined);
    const [saving, setSaving] = useState(false);
    const [savedAt, setSavedAt] = useState(undefined);
    const [showIssues, setShowIssues] = useState(false);
    const [showVersions, setShowVersions] = useState(false);
    const [versions, setVersions] = useState([]);
    const [coverRatio, setCoverRatio] = useState('2.35:1');
    const [fallbackInput, setFallbackInput] = useState('');
    const [fallbackFeed, setFallbackFeed] = useState([
        {
            role: 'assistant',
            text: '已接入公众号文章写作规范（导语 80–150 字、手机短段 40–110 字、严禁广告法极限词）。选中右侧任意文字即可精准引用改写，也可直接双击正文编辑。',
        },
    ]);
    const bodyRef = useRef(null);
    const saveTimer = useRef(undefined);
    const pendingRef = useRef(undefined);
    useEffect(() => {
        const nextTheme = work.articleThemeId || 'editorial-sage';
        setTitle(work.title);
        setThemeId(nextTheme in ARTICLE_TEMPLATES ? nextTheme : 'editorial-sage');
        const nextHtml = workToWechatHtml(work, nextTheme);
        setHtml(nextHtml);
        if (bodyRef.current && bodyRef.current.innerHTML !== nextHtml) {
            bodyRef.current.innerHTML = nextHtml;
        }
    }, [work.id]);
    useEffect(() => {
        if (bodyRef.current && bodyRef.current.innerHTML.trim().length === 0 && html.length > 0) {
            bodyRef.current.innerHTML = html;
        }
    }, [html]);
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
                await persist(p.title, p.html, p.theme);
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
                    void persist(p.title, p.html, p.theme);
                }
            }
        };
    }, [beforeLeave, work.id]);
    async function toggleVersions() {
        const next = !showVersions;
        setShowVersions(next);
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
        if (!api.restoreVersion)
            return;
        const outcome = await api.restoreVersion(work.id, n);
        const restoredTheme = outcome.work.articleThemeId || themeId;
        const restoredHtml = workToWechatHtml(outcome.work, restoredTheme);
        setTitle(outcome.work.title);
        setThemeId(restoredTheme in ARTICLE_TEMPLATES ? restoredTheme : themeId);
        setHtml(restoredHtml);
        if (bodyRef.current)
            bodyRef.current.innerHTML = restoredHtml;
        onWorkChange(outcome.work);
        if (api.listVersions) {
            try {
                setVersions(await api.listVersions(work.id));
            }
            catch { /* ignore */ }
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
    function scheduleSave(nextTitle, nextHtml, nextTheme) {
        pendingRef.current = { title: nextTitle, html: nextHtml, theme: nextTheme };
        if (saveTimer.current)
            clearTimeout(saveTimer.current);
        saveTimer.current = setTimeout(() => {
            pendingRef.current = undefined;
            void persist(nextTitle, nextHtml, nextTheme);
        }, 350);
    }
    async function persist(nextTitle, nextHtml, nextTheme) {
        if (!api.saveWxArticle)
            return;
        setSaving(true);
        try {
            const sanitized = sanitizeWechatHtml(nextHtml, nextTheme);
            const updated = await api.saveWxArticle(work.id, {
                title: nextTitle,
                articleHtml: sanitized,
                articleThemeId: nextTheme,
            });
            onWorkChange(updated);
            setSavedAt(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
        }
        finally {
            setSaving(false);
        }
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
    function handleBodyInput() {
        const raw = bodyRef.current?.innerHTML ?? '';
        setHtml(raw);
        scheduleSave(title, raw, themeId);
    }
    function handleBodyBlur() {
        const raw = bodyRef.current?.innerHTML ?? html;
        const sanitized = sanitizeWechatHtml(raw, themeId);
        setHtml(sanitized);
        if (bodyRef.current)
            bodyRef.current.innerHTML = sanitized;
        void persist(title, sanitized, themeId);
    }
    function handleSelectionQuote() {
        const sel = globalThis.window?.getSelection?.();
        const selectedText = sel?.toString().trim() ?? '';
        if (selectedText.length > 0) {
            setQuote(selectedText.slice(0, 140));
        }
    }
    function handleObjectiveFix() {
        const fixedTitle = applyObjectiveReplacements(title, compliance.issues);
        const raw = bodyRef.current?.innerHTML ?? html;
        const fixedHtml = sanitizeWechatHtml(applyObjectiveReplacements(raw, compliance.issues), themeId);
        setTitle(fixedTitle);
        setHtml(fixedHtml);
        if (bodyRef.current)
            bodyRef.current.innerHTML = fixedHtml;
        void persist(fixedTitle, fixedHtml, themeId);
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
        const prefix = quote ? `【引用片段】「${quote}」\n` : '';
        const message = `${prefix}${instruction}`;
        const bridge = chatFor(work.id);
        if (bridge.append(message)) {
            bridge.focus();
            setQuote(undefined);
            return;
        }
        setFallbackFeed(prev => [
            ...prev,
            { role: 'user', text: message },
            { role: 'assistant', text: `已收到指令（遵循公众号规范与广告法合规约束）：${instruction}` },
        ]);
        setQuote(undefined);
    }
    const hasDraft = Boolean(work.receipt?.draftId);
    return (_jsxs("div", { style: { display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }, "data-wx-studio": "article", children: [_jsxs("div", { className: "dsh-wx-pipeline", children: [_jsxs("div", { className: "dsh-wx-pipe-steps", children: [_jsx("span", { className: "dsh-wx-pipe-step done", children: "\u2713 1. \u9009\u9898\u7D20\u6750" }), _jsx("span", { children: "\u2192" }), _jsx("span", { className: "dsh-wx-pipe-step done", children: "\u2713 2. \u5927\u7EB2\u7ED3\u6784" }), _jsx("span", { children: "\u2192" }), _jsx("span", { className: "dsh-wx-pipe-step done", children: "\u2713 3. HTML \u521D\u7A3F" }), _jsx("span", { children: "\u2192" }), _jsx("span", { className: "dsh-wx-pipe-step now", children: "\u25CF 4. \u6307\u54EA\u6539\u54EA\u7CBE\u4FEE" }), _jsx("span", { children: "\u2192" }), _jsx("span", { className: "dsh-wx-pipe-step", children: hasDraft ? '✓ 5. 更新草稿箱' : '5. 推草稿箱' })] }), _jsxs("div", { style: { display: 'flex', alignItems: 'center', gap: 8 }, children: [_jsx("span", { className: `dsh-wx-tag ${hasDraft ? (work.dirtySinceSync ? 'warn' : 'ok') : 'accent'}`, children: saving ? '保存中…' : hasDraft ? (work.dirtySinceSync ? '已关联草稿 · 有未推修改' : '已同步草稿箱 ✓') : (savedAt ? `已保存 ${savedAt}` : '微信兼容 HTML') }), _jsx("button", { type: "button", className: "dsh-wx-btn", "data-action": "convert-to-tietu", onClick: onConvertToTietu, children: "\u21C4 \u4E00\u952E\u8F6C\u4E3A\u8D34\u56FE" }), _jsxs("button", { type: "button", className: "dsh-wx-btn push", "data-action": "open-wx-push", onClick: onOpenPush, children: ["\uD83D\uDE80 ", hasDraft ? '更新草稿箱' : '推草稿箱'] })] })] }), _jsxs("div", { className: "dsh-wx-split", children: [_jsxs("aside", { className: "dsh-wx-chat-col", children: [_jsxs("div", { className: "dsh-wx-chat-head", children: [_jsx("span", { children: "\uD83E\uDD16 \u5BBF\u4E3B\u539F\u751F\u5BF9\u8BDD\uFF08\u590D\u7528\u5DE5\u4F5C\u53F0\uFF09" }), _jsxs("span", { style: { fontWeight: 400 }, children: [work.sources?.length ?? 0, " \u4EFD\u7D20\u6750"] })] }), quote ? (_jsxs("div", { className: "dsh-wx-quote-chip", "data-wx-quote": "", children: [_jsxs("span", { children: ["\u5DF2\u5F15\u7528\uFF1A\u300C", quote.slice(0, 32), quote.length > 32 ? '…' : '', "\u300D"] }), _jsxs("div", { style: { display: 'flex', gap: 6, alignItems: 'center' }, children: [_jsx("button", { type: "button", "data-action": "quote-to-chat", onClick: () => sendQuickPrompt('请帮我局部优化这段表达，保持其他段落不变'), children: "\u6DFB\u52A0\u5230\u5BF9\u8BDD" }), _jsx("button", { type: "button", "aria-label": "\u6E05\u9664\u5F15\u7528", onClick: () => setQuote(undefined), children: "\u2715" })] })] })) : null, _jsx("div", { className: "dsh-wx-chat-slot", children: renderChat && work.sessionId ? (renderChat({ workId: work.id, sessionId: work.sessionId, zh })) : (_jsxs("div", { style: { padding: 12, display: 'flex', flexDirection: 'column', gap: 8, flex: 1 }, children: [fallbackFeed.map((m, idx) => (_jsx("div", { style: {
                                                padding: '8px 10px',
                                                borderRadius: 9,
                                                fontSize: 12.5,
                                                lineHeight: 1.55,
                                                background: m.role === 'user' ? '#e1f3ea' : '#fff',
                                                border: m.role === 'user' ? 'none' : '1px solid #dce5e0',
                                                alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start',
                                            }, children: m.text }, idx))), _jsxs("div", { style: { marginTop: 'auto', display: 'flex', gap: 6 }, children: [_jsx("input", { type: "text", value: fallbackInput, placeholder: "\u8F93\u5165\u4FEE\u6539\u8981\u6C42\u6216\u9009\u4E2D\u53F3\u4FA7\u6587\u5B57\u5F15\u7528\u2026", style: { flex: 1, border: '1px solid #dce5e0', borderRadius: 8, padding: '6px 9px', fontSize: 12.5 }, onChange: e => setFallbackInput(e.target.value), onKeyDown: e => {
                                                        if (e.key === 'Enter' && fallbackInput.trim()) {
                                                            sendQuickPrompt(fallbackInput.trim());
                                                            setFallbackInput('');
                                                        }
                                                    } }), _jsx("button", { type: "button", className: "dsh-wx-btn primary", onClick: () => {
                                                        if (!fallbackInput.trim())
                                                            return;
                                                        sendQuickPrompt(fallbackInput.trim());
                                                        setFallbackInput('');
                                                    }, children: "\u53D1\u9001" })] })] })) }), _jsxs("div", { className: "dsh-wx-quick-pills", title: WX_ARTICLE_EDITORIAL_PROMPT, children: [_jsx("button", { type: "button", className: "dsh-wx-quick-pill", onClick: handleObjectiveFix, children: "\uD83D\uDEE1\uFE0F \u4E00\u952E\u53BB\u6781\u9650\u8BCD" }), _jsx("button", { type: "button", className: "dsh-wx-quick-pill", onClick: () => sendQuickPrompt('将导语精炼到 80–150 字，明确说明这篇文章解决什么问题'), children: "\u2728 \u7CBE\u70BC\u5BFC\u8BED" }), _jsx("button", { type: "button", className: "dsh-wx-quick-pill", onClick: () => sendQuickPrompt('将过长段落拆分为 40–110 字短段，适配手机阅读'), children: "\uD83D\uDCF1 \u4F18\u5316\u624B\u673A\u65AD\u884C" })] })] }), _jsxs("section", { className: "dsh-wx-canvas-col", children: [_jsxs("div", { className: "dsh-wx-canvas-bar", children: [_jsxs("div", { style: { display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }, children: [_jsx("span", { style: { color: '#586d68' }, children: "\u624B\u673A\u6392\u7248\u6A21\u7248\uFF1A" }), ARTICLE_TEMPLATE_IDS.map(id => (_jsx("button", { type: "button", className: "dsh-wx-theme-btn", "data-article-template": id, "aria-pressed": themeId === id, onClick: () => switchTemplate(id), children: ARTICLE_TEMPLATES[id].name }, id)))] }), _jsxs("div", { style: { display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }, children: [compliance.errorCount > 0 ? (_jsxs("button", { type: "button", className: "dsh-wx-tag danger", "data-compliance-badge": "error", style: { cursor: 'pointer' }, onClick: handleObjectiveFix, children: ["\u26A0\uFE0F ", compliance.errorCount, " \u5904\u5E7F\u544A\u6CD5\u6781\u9650\u8BCD \u00B7 \u70B9\u6B64\u5BA2\u89C2\u5316"] })) : (_jsxs("button", { type: "button", className: "dsh-wx-tag ok", "data-compliance-badge": "ok", style: { cursor: 'pointer' }, onClick: () => setShowIssues(v => !v), children: ["\u2713 \u5E7F\u544A\u6CD5\u4F53\u68C0\u901A\u8FC7", compliance.warnCount > 0 ? `（${compliance.warnCount} 建议）` : ''] })), compliance.leadChars !== undefined ? (_jsxs("span", { className: `dsh-wx-tag ${compliance.leadOk ? 'accent' : 'warn'}`, children: ["\u5BFC\u8BED ", compliance.leadChars, " \u5B57 ", compliance.leadOk ? '✓' : '(建议80–150)'] })) : null, _jsxs("span", { className: "dsh-wx-tag", children: [charCount, " \u5B57 \u00B7 \u7EA6\u8BFB ", readMinutes, " \u5206\u949F"] }), _jsx("button", { type: "button", className: "dsh-wx-btn", style: { padding: '3px 8px', fontSize: 11.5 }, "data-action": "toggle-wx-versions", onClick: () => { void toggleVersions(); }, children: "\uD83D\uDCDC \u7248\u672C\u5386\u53F2" })] })] }), showVersions ? (_jsx("div", { style: { padding: '10px 16px', background: '#fff', borderBottom: '1px solid #dce5e0', fontSize: 12.5 }, "data-wx-version-strip": "", children: versions.length === 0 ? (_jsx("span", { style: { color: '#586d68' }, children: "\u6682\u65E0\u5386\u53F2\u7248\u672C\u5FEB\u7167\uFF0C\u7F16\u8F91\u6216 AI \u6539\u7A3F\u540E\u81EA\u52A8\u8BB0\u5F55\u3002" })) : (_jsx("div", { style: { display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }, children: versions.slice(0, 8).map(v => (_jsxs("span", { className: "dsh-wx-tag", style: { gap: 6 }, children: [_jsxs("strong", { children: ["v", v.n] }), _jsxs("span", { children: [v.chars, " \u5B57"] }), _jsx("button", { type: "button", style: { border: 0, background: 'transparent', color: '#11654f', cursor: 'pointer', fontWeight: 600, padding: 0 }, onClick: () => { void restoreArticleVersion(v.n); }, children: "\u6062\u590D" })] }, v.n))) })) })) : null, showIssues && compliance.issues.length > 0 ? (_jsx("div", { style: { padding: '10px 16px', background: '#fff', borderBottom: '1px solid #dce5e0', fontSize: 12.5 }, children: compliance.issues.map(issue => (_jsxs("div", { style: { marginBottom: 4, color: issue.severity === 'error' ? '#a63d2f' : '#8a4b12' }, children: ["\u2022 ", issue.message] }, issue.id))) })) : null, _jsx("div", { className: "dsh-wx-article-stage", children: _jsxs("article", { className: "dsh-wx-phone", "data-template-id": themeId, style: { background: template.canvasBg }, children: [_jsxs("div", { className: "dsh-wx-cover", style: {
                                                minHeight: coverRatio === '1:1' ? 220 : 142,
                                                ...(work.coverCrop?.dataUrl ? { backgroundImage: `url(${work.coverCrop.dataUrl})` } : {}),
                                            }, children: [_jsx("div", { style: { position: 'absolute', top: 10, left: 10, display: 'flex', gap: 4 }, children: _jsxs("button", { type: "button", className: "dsh-wx-cover-upload", style: { position: 'static' }, onClick: () => setCoverRatio(r => (r === '2.35:1' ? '1:1' : '2.35:1')), children: ["\u5C01\u9762\u6BD4\u4F8B ", coverRatio] }) }), _jsxs("label", { className: "dsh-wx-cover-upload", children: ["\u66F4\u6362\u5C01\u9762", _jsx("input", { type: "file", accept: "image/jpeg,image/png", style: { display: 'none' }, onChange: handleCoverUpload })] }), _jsx("input", { className: "dsh-wx-article-title-input", "aria-label": "\u6587\u7AE0\u6807\u9898", placeholder: "\u8BF7\u8F93\u5165\u6587\u7AE0\u6807\u9898\uFF08\u226464 \u5B57\uFF09", maxLength: 64, value: title, onChange: e => {
                                                        setTitle(e.target.value);
                                                        scheduleSave(e.target.value, bodyRef.current?.innerHTML ?? html, themeId);
                                                    } })] }), _jsxs("div", { style: { padding: '12px 20px 0', fontSize: 12, color: '#7a8a85', display: 'flex', gap: 10 }, children: [_jsxs("span", { children: ["\u539F\u521B \u00B7 ", accountOutcome?.draftAuthor || account?.label || '未绑定账号'] }), _jsx("span", { children: template.name }), _jsx("span", { children: "\u5168\u7A0B\u5FAE\u4FE1\u517C\u5BB9 HTML" })] }), _jsx("div", { ref: bodyRef, className: "dsh-wx-article-body", "data-wx-article-editor": "", contentEditable: true, suppressContentEditableWarning: true, role: "textbox", "aria-multiline": "true", "aria-label": "\u516C\u4F17\u53F7\u6587\u7AE0 HTML \u6B63\u6587", onInput: handleBodyInput, onBlur: handleBodyBlur, onMouseUp: handleSelectionQuote })] }) })] })] })] }));
}
//# sourceMappingURL=wx-article-studio.js.map