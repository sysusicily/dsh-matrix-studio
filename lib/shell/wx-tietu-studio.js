import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/**
 * WeChat Official Account Tietu (Image-Post / `newspic`) Studio.
 * - Left: Reused host native conversation slot (`renderChat`) + focused card quote banner
 * - Right: 1:1 aligned with the official WeChat image-post editor:
 *     1) Horizontal 3:4 drag-sortable card strip + dashed `＋ 选择或拖拽图片到此处`
 *     2) Borderless title input (`请在这里输入标题`) + live `x/20` counter (warn >20, block >32)
 *     3) Strictly plain-text description (`填写描述信息，让大家了解更多内容`) + `#话题` chips + `x/1000`
 *     4) Bottom 4-row official settings card (`位置 / 赞赏 / 留言 / 链接`)
 * - Side-by-side live mini phone swipe preview + inline template card editor
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { defaultTietuSpec, extractHashtags, renderTietuCardHtml, sanitizeTietuPlainText, TIETU_LIMITS, TIETU_SKINS, TIETU_TEMPLATES, validateTietu, } from '../shared/tietu.js';
import { applyObjectiveReplacements, scanWxCompliance, WX_TIETU_EDITORIAL_PROMPT, } from '../shared/wx-compliance.js';
import { chatFor } from './doc-chat-bridge.js';
const SUGGESTED_TOPICS = ['#DeepSeek', '#矩阵工坊', '#AI写文档', '#效率工具', '#打工人必备'];
export function WxTietuStudio({ api, work, zh, accountOutcome, renderChat, beforeLeave, onWorkChange, onConvertToArticle, onOpenPush, }) {
    const [spec, setSpec] = useState(() => work.tietu ?? defaultTietuSpec(work.title));
    const [selectedIdx, setSelectedIdx] = useState(0);
    const [dragIdx, setDragIdx] = useState(undefined);
    const [assetUrls, setAssetUrls] = useState({});
    const [rendering, setRendering] = useState(false);
    const [saving, setSaving] = useState(false);
    const [fallbackInput, setFallbackInput] = useState('');
    const [fallbackFeed, setFallbackFeed] = useState([
        {
            role: 'assistant',
            text: '已进入贴图创作台（HTML/CSS 渲染 1080×1440 PNG + 本地图混排）。点击上方任意卡片即可聚焦精修，描述信息将自动净化为纯文本格式。',
        },
    ]);
    const fileInputRef = useRef(null);
    const saveTimer = useRef(undefined);
    const pendingSpecRef = useRef(undefined);
    useEffect(() => {
        setSpec(work.tietu ?? defaultTietuSpec(work.title));
        setSelectedIdx(0);
    }, [work.id]);
    // Flush any pending debounced edits when leaving Tietu Studio.
    useEffect(() => {
        if (!beforeLeave)
            return;
        const flushPending = async () => {
            if (saveTimer.current) {
                clearTimeout(saveTimer.current);
                saveTimer.current = undefined;
            }
            const p = pendingSpecRef.current;
            if (p && api.saveWxTietu) {
                pendingSpecRef.current = undefined;
                const cleanDesc = sanitizeTietuPlainText(p.description);
                const saved = await api.saveWxTietu(work.id, { ...p, description: cleanDesc, tags: extractHashtags(cleanDesc) });
                onWorkChange(saved);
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
                const p = pendingSpecRef.current;
                if (p && api.saveWxTietu) {
                    pendingSpecRef.current = undefined;
                    const cleanDesc = sanitizeTietuPlainText(p.description);
                    void api.saveWxTietu(work.id, { ...p, description: cleanDesc, tags: extractHashtags(cleanDesc) }).then(onWorkChange).catch(() => undefined);
                }
            }
        };
    }, [beforeLeave, work.id, api]);
    // Load local uploaded image data URLs for preview
    useEffect(() => {
        if (!api.readWxAsset)
            return;
        let cancel = false;
        for (const card of spec.cards) {
            if (card.source === 'upload' && card.assetPath && !assetUrls[card.assetPath]) {
                const path = card.assetPath;
                void api.readWxAsset(work.id, path).then(url => {
                    if (!cancel && url)
                        setAssetUrls(prev => ({ ...prev, [path]: url }));
                }).catch(() => undefined);
            }
        }
        return () => { cancel = true; };
    }, [api, work.id, spec.cards]);
    const safeIdx = Math.min(selectedIdx, Math.max(0, spec.cards.length - 1));
    const activeCard = spec.cards[safeIdx];
    const validation = useMemo(() => validateTietu(spec), [spec]);
    const compliance = useMemo(() => scanWxCompliance({
        mode: 'tietu',
        title: spec.shortTitle,
        plainText: spec.description,
        ...(accountOutcome?.customForbiddenWords ? { customForbiddenWords: accountOutcome.customForbiddenWords } : {}),
    }), [spec.shortTitle, spec.description, accountOutcome?.customForbiddenWords]);
    function scheduleSave(next, immediate = false) {
        setSpec(next);
        pendingSpecRef.current = next;
        if (saveTimer.current)
            clearTimeout(saveTimer.current);
        const run = async () => {
            pendingSpecRef.current = undefined;
            if (!api.saveWxTietu)
                return;
            setSaving(true);
            try {
                const cleaned = {
                    ...next,
                    description: sanitizeTietuPlainText(next.description),
                    tags: extractHashtags(sanitizeTietuPlainText(next.description)),
                };
                const saved = await api.saveWxTietu(work.id, cleaned);
                onWorkChange(saved);
            }
            finally {
                setSaving(false);
            }
        };
        if (immediate)
            void run();
        else
            saveTimer.current = setTimeout(() => { void run(); }, 320);
    }
    function sendTietuPrompt(instruction) {
        const label = activeCard ? `【聚焦卡片 #${safeIdx + 1} (${activeCard.id})】` : '';
        const message = `${label}${instruction}`;
        const bridge = chatFor(work.id);
        if (bridge.append(message)) {
            bridge.focus();
            return;
        }
        setFallbackFeed(prev => [
            ...prev,
            { role: 'user', text: message },
            { role: 'assistant', text: '已记录卡片精修指令；你也可以在右侧卡片属性条直接调整文案并刷新 1080×1440 PNG。' },
        ]);
    }
    function updateCard(index, patch) {
        const nextCards = spec.cards.map((c, i) => (i === index ? { ...c, ...patch } : c));
        scheduleSave({ ...spec, cards: nextCards });
    }
    function updateCardPayload(index, patch) {
        const target = spec.cards[index];
        if (!target)
            return;
        updateCard(index, {
            payload: {
                heading: target.payload?.heading ?? '',
                ...target.payload,
                ...patch,
            },
        });
    }
    function addTemplateCard() {
        if (spec.cards.length >= TIETU_LIMITS.cardsMax)
            return;
        const n = spec.cards.length + 1;
        const nextCard = {
            id: `card-${Date.now().toString(36)}`,
            order: spec.cards.length,
            source: 'template',
            templateKind: 'grid',
            skinId: spec.skinId,
            aspectRatio: spec.aspectRatio,
            payload: {
                badge: `${String(n).padStart(2, '0')} 新增`,
                heading: `要点卡片 #${n}`,
                subheading: '点击编辑文案或用左侧 AI 局部精修',
            },
        };
        const nextSpec = { ...spec, cards: [...spec.cards, nextCard] };
        setSelectedIdx(nextSpec.cards.length - 1);
        scheduleSave(nextSpec, true);
    }
    function removeCard(index) {
        if (spec.cards.length <= 1)
            return;
        const nextCards = spec.cards.filter((_, i) => i !== index).map((c, i) => ({ ...c, order: i }));
        setSelectedIdx(Math.max(0, Math.min(safeIdx, nextCards.length - 1)));
        scheduleSave({ ...spec, cards: nextCards }, true);
    }
    function moveCard(from, to) {
        if (from === to || to < 0 || to >= spec.cards.length)
            return;
        const arr = [...spec.cards];
        const [moved] = arr.splice(from, 1);
        if (!moved)
            return;
        arr.splice(to, 0, moved);
        const reordered = arr.map((c, i) => ({ ...c, order: i }));
        setSelectedIdx(to);
        scheduleSave({ ...spec, cards: reordered }, true);
    }
    async function importFiles(files) {
        if (!files || files.length === 0)
            return;
        for (const file of Array.from(files)) {
            if (spec.cards.length >= TIETU_LIMITS.cardsMax)
                break;
            if (file.type !== 'image/png' && file.type !== 'image/jpeg')
                continue;
            const dataUrl = await new Promise((resolve) => {
                const reader = new FileReader();
                reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '');
                reader.readAsDataURL(file);
            });
            const base64 = dataUrl.includes(',') ? dataUrl.split(',')[1] ?? '' : '';
            if (!base64)
                continue;
            if (api.importTietuImage) {
                const updated = await api.importTietuImage(work.id, file.name, file.type, base64);
                if (updated.tietu) {
                    setSpec(updated.tietu);
                    setSelectedIdx(updated.tietu.cards.length - 1);
                    const added = updated.tietu.cards[updated.tietu.cards.length - 1];
                    if (added?.assetPath) {
                        setAssetUrls(prev => ({ ...prev, [added.assetPath]: dataUrl }));
                    }
                }
                onWorkChange(updated);
            }
            else {
                const localId = `upload-${Date.now().toString(36)}`;
                const localCard = {
                    id: localId,
                    order: spec.cards.length,
                    source: 'upload',
                    aspectRatio: spec.aspectRatio,
                    assetPath: localId,
                    payload: { heading: file.name },
                };
                setAssetUrls(prev => ({ ...prev, [localId]: dataUrl }));
                const nextSpec = { ...spec, cards: [...spec.cards, localCard] };
                setSelectedIdx(nextSpec.cards.length - 1);
                scheduleSave(nextSpec, true);
            }
        }
    }
    function handleDropOnAdd(event) {
        event.preventDefault();
        if (event.dataTransfer.files?.length) {
            void importFiles(event.dataTransfer.files);
        }
    }
    function switchSkin(skin) {
        const nextCards = spec.cards.map(c => (c.source === 'template' ? { ...c, skinId: skin } : c));
        scheduleSave({ ...spec, skinId: skin, cards: nextCards }, true);
    }
    async function renderAllPngs() {
        if (!api.renderTietuCards || rendering)
            return;
        setRendering(true);
        try {
            const updated = await api.renderTietuCards(work.id);
            if (updated.tietu)
                setSpec(updated.tietu);
            onWorkChange(updated);
        }
        finally {
            setRendering(false);
        }
    }
    function handleDescBlur() {
        const cleaned = sanitizeTietuPlainText(spec.description);
        if (cleaned !== spec.description) {
            scheduleSave({ ...spec, description: cleaned, tags: extractHashtags(cleaned) }, true);
        }
    }
    function appendTopic(tag) {
        if (spec.description.includes(tag))
            return;
        const nextDesc = sanitizeTietuPlainText(`${spec.description.trimEnd()} ${tag}`);
        scheduleSave({ ...spec, description: nextDesc, tags: extractHashtags(nextDesc) }, true);
    }
    function fixCompliance() {
        const fixedTitle = applyObjectiveReplacements(spec.shortTitle, compliance.issues);
        const fixedDesc = sanitizeTietuPlainText(applyObjectiveReplacements(spec.description, compliance.issues));
        scheduleSave({ ...spec, shortTitle: fixedTitle, description: fixedDesc, tags: extractHashtags(fixedDesc) }, true);
    }
    const hasDraft = Boolean(work.receipt?.draftId);
    const titleColor = validation.titleChars > TIETU_LIMITS.titleHard
        ? '#a63d2f'
        : validation.titleChars > TIETU_LIMITS.titleRecommended
            ? '#8a4b12'
            : '#9aa8a2';
    return (_jsxs("div", { style: { display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }, "data-wx-studio": "tietu", children: [_jsxs("div", { className: "dsh-wx-pipeline", children: [_jsxs("div", { className: "dsh-wx-pipe-steps", children: [_jsx("span", { className: "dsh-wx-pipe-step done", children: "\u2713 1. \u9009\u9898\u7D20\u6750" }), _jsx("span", { children: "\u2192" }), _jsx("span", { className: "dsh-wx-pipe-step done", children: "\u2713 2. \u5361\u7247\u5206\u955C" }), _jsx("span", { children: "\u2192" }), _jsx("span", { className: "dsh-wx-pipe-step done", children: "\u2713 3. HTML \u51FA\u56FE" }), _jsx("span", { children: "\u2192" }), _jsx("span", { className: "dsh-wx-pipe-step now", children: "\u25CF 4. \u5355\u5361\u7CBE\u4FEE" }), _jsx("span", { children: "\u2192" }), _jsx("span", { className: "dsh-wx-pipe-step", children: hasDraft ? '✓ 5. 更新草稿箱' : '5. 推草稿箱' })] }), _jsxs("div", { style: { display: 'flex', alignItems: 'center', gap: 8 }, children: [_jsx("span", { className: `dsh-wx-tag ${hasDraft ? (work.dirtySinceSync ? 'warn' : 'ok') : 'accent'}`, children: saving ? '保存中…' : hasDraft ? (work.dirtySinceSync ? '已关联草稿 · 有未推修改' : '已同步草稿箱 ✓') : '纯文本描述 · newspic' }), _jsx("button", { type: "button", className: "dsh-wx-btn", "data-action": "convert-to-article", onClick: onConvertToArticle, children: "\u21C4 \u6269\u5199\u4E3A\u957F\u6587" }), _jsxs("button", { type: "button", className: "dsh-wx-btn push", "data-action": "open-wx-push", onClick: onOpenPush, children: ["\uD83D\uDE80 ", hasDraft ? '更新草稿箱' : '推草稿箱'] })] })] }), _jsxs("div", { className: "dsh-wx-split", children: [_jsxs("aside", { className: "dsh-wx-chat-col", children: [_jsxs("div", { className: "dsh-wx-chat-head", children: [_jsx("span", { children: "\uD83E\uDD16 AI \u8D34\u56FE\u5BFC\u6F14\uFF08\u590D\u7528\u539F\u751F\u5BF9\u8BDD\uFF09" }), _jsxs("span", { style: { fontWeight: 400 }, children: [spec.cards.length, " / 20 \u5F20"] })] }), activeCard ? (_jsxs("div", { className: "dsh-wx-quote-chip", "data-wx-focused-card": activeCard.id, children: [_jsxs("span", { children: ["\u5DF2\u805A\u7126\uFF1A\u5361\u7247 #", safeIdx + 1, "\uFF08", activeCard.source === 'upload' ? '本地图' : 'HTML 模板卡', "\uFF09"] }), _jsx("button", { type: "button", "data-action": "tietu-quote-to-chat", onClick: () => sendTietuPrompt('请帮我优化这张卡片的标题和要点，让信息更聚焦'), children: "\u5F15\u7528\u5230\u5BF9\u8BDD" })] })) : null, _jsx("div", { className: "dsh-wx-chat-slot", children: renderChat && work.sessionId ? (renderChat({ workId: work.id, sessionId: work.sessionId, zh })) : (_jsxs("div", { style: { padding: 12, display: 'flex', flexDirection: 'column', gap: 8, flex: 1 }, children: [fallbackFeed.map((m, i) => (_jsx("div", { style: {
                                                padding: '8px 10px',
                                                borderRadius: 9,
                                                fontSize: 12.5,
                                                lineHeight: 1.55,
                                                background: m.role === 'user' ? '#e1f3ea' : '#fff',
                                                border: m.role === 'user' ? 'none' : '1px solid #dce5e0',
                                                alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start',
                                            }, children: m.text }, i))), _jsxs("div", { style: { marginTop: 'auto', display: 'flex', gap: 6 }, children: [_jsx("input", { type: "text", value: fallbackInput, placeholder: "\u5BF9\u5F53\u524D\u805A\u7126\u5361\u7247\u6216\u8D34\u56FE\u63CF\u8FF0\u63D0\u4FEE\u6539\u8981\u6C42\u2026", style: { flex: 1, border: '1px solid #dce5e0', borderRadius: 8, padding: '6px 9px', fontSize: 12.5 }, onChange: e => setFallbackInput(e.target.value), onKeyDown: e => {
                                                        if (e.key === 'Enter' && fallbackInput.trim()) {
                                                            const text = fallbackInput.trim();
                                                            setFallbackFeed(prev => [
                                                                ...prev,
                                                                { role: 'user', text: `[卡片 #${safeIdx + 1}] ${text}` },
                                                                { role: 'assistant', text: '已记录卡片精修指令；你也可以在右侧卡片属性条直接调整文案并导出 1080×1440 PNG。' },
                                                            ]);
                                                            setFallbackInput('');
                                                        }
                                                    } }), _jsx("button", { type: "button", className: "dsh-wx-btn primary", onClick: () => {
                                                        if (!fallbackInput.trim())
                                                            return;
                                                        const text = fallbackInput.trim();
                                                        setFallbackFeed(prev => [
                                                            ...prev,
                                                            { role: 'user', text: `[卡片 #${safeIdx + 1}] ${text}` },
                                                            { role: 'assistant', text: '已记录卡片精修指令。' },
                                                        ]);
                                                        setFallbackInput('');
                                                    }, children: "\u53D1\u9001" })] })] })) }), _jsxs("div", { className: "dsh-wx-quick-pills", title: WX_TIETU_EDITORIAL_PROMPT, children: [_jsx("button", { type: "button", className: "dsh-wx-quick-pill", onClick: () => sendTietuPrompt('精简这张卡片字数，增大主标题冲击力'), children: "\uD83C\uDFA8 \u7CBE\u4FEE\u5F53\u524D\u5361" }), _jsx("button", { type: "button", className: "dsh-wx-quick-pill", onClick: addTemplateCard, children: "\u2795 \u8FFD\u52A0\u6A21\u677F\u5361" }), _jsx("button", { type: "button", className: "dsh-wx-quick-pill", onClick: () => fileInputRef.current?.click(), children: "\uD83D\uDCF7 \u63D2\u5165\u672C\u5730\u56FE" }), _jsx("button", { type: "button", className: "dsh-wx-quick-pill", onClick: () => sendTietuPrompt('帮我用纯文本重写贴图描述并补全 5 个精准 #话题标签'), children: "\uD83D\uDCAC \u6DA6\u8272\u63CF\u8FF0" }), compliance.errorCount > 0 ? (_jsx("button", { type: "button", className: "dsh-wx-quick-pill", onClick: fixCompliance, children: "\uD83D\uDEE1\uFE0F \u4E00\u952E\u53BB\u6781\u9650\u8BCD" })) : null] })] }), _jsxs("section", { className: "dsh-wx-canvas-col", children: [_jsxs("div", { className: "dsh-wx-canvas-bar", children: [_jsxs("div", { style: { display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }, children: [_jsx("span", { style: { color: '#586d68' }, children: "\u5361\u7247\u76AE\u80A4\uFF1A" }), TIETU_SKINS.map(s => (_jsx("button", { type: "button", className: "dsh-wx-theme-btn", "data-tietu-skin": s.id, "aria-pressed": spec.skinId === s.id, onClick: () => switchSkin(s.id), children: s.name }, s.id)))] }), _jsxs("div", { style: { display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }, children: [_jsx("span", { className: "dsh-wx-tag accent", children: "HTML \u2192 1080\u00D71440 PNG" }), api.renderTietuCards ? (_jsx("button", { type: "button", className: "dsh-wx-btn", style: { padding: '3px 9px', fontSize: 11.5 }, disabled: rendering, onClick: () => { void renderAllPngs(); }, children: rendering ? '渲染中…' : '刷新 PNG' })) : null, compliance.errorCount > 0 ? (_jsxs("button", { type: "button", className: "dsh-wx-tag danger", style: { cursor: 'pointer' }, onClick: fixCompliance, children: ["\u26A0\uFE0F ", compliance.errorCount, " \u5904\u6781\u9650\u8BCD"] })) : (_jsx("span", { className: "dsh-wx-tag ok", children: "\u2713 \u7EAF\u6587\u672C\u5408\u89C4" }))] })] }), _jsxs("div", { className: "dsh-wx-tietu-stage", children: [_jsxs("div", { className: "dsh-wx-tietu-editor", "data-wx-tietu-official-editor": "", children: [_jsxs("div", { className: "dsh-wx-img-strip", children: [spec.cards.map((card, i) => {
                                                        const uploadedUrl = card.assetPath ? assetUrls[card.assetPath] : undefined;
                                                        return (_jsxs("div", { className: "dsh-wx-img-slot", "data-selected": i === safeIdx ? 'true' : 'false', "data-tietu-card": card.id, draggable: true, onDragStart: () => setDragIdx(i), onDragOver: e => e.preventDefault(), onDrop: e => {
                                                                e.preventDefault();
                                                                if (dragIdx !== undefined) {
                                                                    moveCard(dragIdx, i);
                                                                    setDragIdx(undefined);
                                                                }
                                                            }, onClick: () => setSelectedIdx(i), children: [card.source === 'upload' && uploadedUrl ? (_jsx("img", { src: uploadedUrl, alt: card.payload?.heading ?? `图片 ${i + 1}` })) : (_jsx("div", { style: { width: '182%', height: '182%', transform: 'scale(0.55)', transformOrigin: 'top left' }, dangerouslySetInnerHTML: { __html: renderTietuCardHtml(card, spec.skinId, i, spec.cards.length) } })), _jsx("span", { style: {
                                                                        position: 'absolute', bottom: 4, right: 4, fontSize: 9.5,
                                                                        background: 'rgba(0,0,0,0.55)', color: '#fff', padding: '1px 5px', borderRadius: 4,
                                                                    }, children: i + 1 })] }, card.id));
                                                    }), spec.cards.length < TIETU_LIMITS.cardsMax ? (_jsxs("div", { className: "dsh-wx-img-add", "data-action": "tietu-add-dropzone", role: "button", tabIndex: 0, onDragOver: e => e.preventDefault(), onDrop: handleDropOnAdd, onClick: () => fileInputRef.current?.click(), onKeyDown: e => { if (e.key === 'Enter' || e.key === ' ')
                                                            fileInputRef.current?.click(); }, children: [_jsx("span", { style: { fontSize: 22, fontWeight: 300, lineHeight: 1 }, children: "\uFF0B" }), _jsx("span", { children: "\u9009\u62E9\u6216\u62D6\u62FD\u56FE\u7247\u5230\u6B64\u5904" })] })) : null, _jsx("input", { ref: fileInputRef, type: "file", accept: "image/jpeg,image/png", multiple: true, style: { display: 'none' }, onChange: (e) => {
                                                            void importFiles(e.target.files);
                                                            e.target.value = '';
                                                        } })] }), activeCard ? (_jsxs("div", { style: { background: '#f8fbf9', border: '1px solid #e1efe7', borderRadius: 10, padding: '10px 12px', marginBottom: 14, fontSize: 12 }, children: [_jsxs("div", { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8, gap: 6, flexWrap: 'wrap' }, children: [_jsxs("strong", { children: ["\u5F53\u524D\u5361\u7247 #", safeIdx + 1, "\uFF08", activeCard.source === 'upload' ? '本地上传图' : 'HTML 模板卡', "\uFF09"] }), _jsxs("div", { style: { display: 'flex', gap: 5 }, children: [_jsx("button", { type: "button", className: "dsh-wx-btn", style: { padding: '2px 7px', fontSize: 11 }, disabled: safeIdx === 0, onClick: () => moveCard(safeIdx, safeIdx - 1), children: "\u2190 \u524D\u79FB" }), _jsx("button", { type: "button", className: "dsh-wx-btn", style: { padding: '2px 7px', fontSize: 11 }, disabled: safeIdx >= spec.cards.length - 1, onClick: () => moveCard(safeIdx, safeIdx + 1), children: "\u540E\u79FB \u2192" }), _jsx("button", { type: "button", className: "dsh-wx-btn", style: { padding: '2px 7px', fontSize: 11 }, onClick: addTemplateCard, children: "\uFF0B \u6A21\u677F\u5361" }), _jsx("button", { type: "button", className: "dsh-wx-btn danger", style: { padding: '2px 7px', fontSize: 11 }, disabled: spec.cards.length <= 1, onClick: () => removeCard(safeIdx), children: "\u5220\u9664" })] })] }), activeCard.source === 'template' ? (_jsxs("div", { style: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }, children: [_jsx("select", { "aria-label": "\u5361\u7247\u6A21\u677F\u7C7B\u578B", value: activeCard.templateKind ?? 'grid', style: { border: '1px solid #dce5e0', borderRadius: 7, padding: '5px 8px', fontSize: 12 }, onChange: e => updateCard(safeIdx, { templateKind: e.target.value }), children: TIETU_TEMPLATES.map(t => (_jsxs("option", { value: t.kind, children: [t.label, " \u2014 ", t.desc] }, t.kind))) }), _jsx("input", { type: "text", "aria-label": "\u5361\u7247\u89D2\u6807", placeholder: "\u89D2\u6807\uFF08\u5982 01 \u5C01\u9762\uFF09", value: activeCard.payload?.badge ?? '', style: { border: '1px solid #dce5e0', borderRadius: 7, padding: '5px 8px', fontSize: 12 }, onChange: e => updateCardPayload(safeIdx, { badge: e.target.value }) }), _jsx("input", { type: "text", "aria-label": "\u5361\u7247\u4E3B\u6807\u9898", placeholder: "\u5361\u7247\u4E3B\u6807\u9898", value: activeCard.payload?.heading ?? '', style: { gridColumn: '1 / -1', border: '1px solid #dce5e0', borderRadius: 7, padding: '5px 8px', fontSize: 12 }, onChange: e => updateCardPayload(safeIdx, { heading: e.target.value }) }), _jsx("input", { type: "text", "aria-label": "\u5361\u7247\u526F\u6807\u9898", placeholder: "\u5361\u7247\u526F\u6807\u9898\uFF08\u53EF\u9009\uFF09", value: activeCard.payload?.subheading ?? '', style: { gridColumn: '1 / -1', border: '1px solid #dce5e0', borderRadius: 7, padding: '5px 8px', fontSize: 12 }, onChange: e => updateCardPayload(safeIdx, { subheading: e.target.value }) })] })) : null] })) : null, _jsxs("div", { className: "dsh-wx-tietu-title-row", children: [_jsx("input", { className: "dsh-wx-tietu-title", "aria-label": "\u8D34\u56FE\u6807\u9898", "data-tietu-title": "", type: "text", placeholder: "\u8BF7\u5728\u8FD9\u91CC\u8F93\u5165\u6807\u9898", value: spec.shortTitle, onChange: e => scheduleSave({ ...spec, shortTitle: e.target.value }) }), _jsxs("span", { className: "wx-counter", "data-tietu-title-count": "", style: { color: titleColor, fontSize: 12.5, fontWeight: 600 }, children: [validation.titleChars, "/", TIETU_LIMITS.titleRecommended] })] }), _jsx("textarea", { className: "dsh-wx-tietu-desc", "aria-label": "\u8D34\u56FE\u63CF\u8FF0\u4FE1\u606F", "data-tietu-desc": "", placeholder: "\u586B\u5199\u63CF\u8FF0\u4FE1\u606F\uFF0C\u8BA9\u5927\u5BB6\u4E86\u89E3\u66F4\u591A\u5185\u5BB9", value: spec.description, onChange: e => scheduleSave({ ...spec, description: e.target.value }), onBlur: handleDescBlur }), _jsxs("div", { className: "dsh-wx-topic-bar", children: [_jsx("div", { style: { display: 'flex', gap: 5, flexWrap: 'wrap' }, children: SUGGESTED_TOPICS.map(tag => (_jsxs("button", { type: "button", className: "dsh-wx-topic-chip", onClick: () => appendTopic(tag), children: ["+ ", tag] }, tag))) }), _jsxs("span", { style: { color: validation.descriptionChars > TIETU_LIMITS.descriptionMax ? '#a63d2f' : '#586d68' }, children: ["\u7EAF\u6587\u672C ", validation.descriptionChars, " / ", TIETU_LIMITS.descriptionMax] })] }), _jsxs("div", { className: "dsh-wx-native-settings", "data-tietu-native-settings": "", children: [_jsxs("div", { className: "dsh-wx-native-row", children: [_jsx("span", { children: "\u4F4D\u7F6E" }), _jsx("input", { type: "text", "aria-label": "\u4F4D\u7F6E\u5907\u5FD8", placeholder: "\u6DFB\u52A0\u5F53\u524D\u4F4D\u7F6E\u4FE1\u606F\uFF08\u8349\u7A3F\u7BB1\u540E\u53F0\u8865\u9009\uFF09 \u203A", value: spec.settings?.locationNote ?? '', onChange: e => scheduleSave({ ...spec, settings: { ...spec.settings, locationNote: e.target.value } }) })] }), _jsxs("div", { className: "dsh-wx-native-row", children: [_jsx("span", { children: "\u8D5E\u8D4F" }), _jsx("input", { type: "text", "aria-label": "\u8D5E\u8D4F\u5907\u5FD8", placeholder: "\u4E0D\u5F00\u542F \u203A", value: spec.settings?.rewardNote ?? '不开启', onChange: e => scheduleSave({ ...spec, settings: { ...spec.settings, rewardNote: e.target.value } }) })] }), _jsxs("div", { className: "dsh-wx-native-row", children: [_jsx("span", { children: "\u7559\u8A00" }), _jsx("button", { type: "button", style: { border: 0, background: 'transparent', cursor: 'pointer', color: '#11654f', fontWeight: 550, fontSize: 12.5 }, onClick: () => {
                                                                    const open = spec.settings?.openComment !== false;
                                                                    const fans = spec.settings?.fansOnlyComment === true;
                                                                    const next = !open
                                                                        ? { openComment: true, fansOnlyComment: false }
                                                                        : !fans
                                                                            ? { openComment: true, fansOnlyComment: true }
                                                                            : { openComment: false, fansOnlyComment: false };
                                                                    scheduleSave({ ...spec, settings: { ...spec.settings, ...next } }, true);
                                                                }, children: spec.settings?.openComment === false
                                                                    ? '不开启留言 ›'
                                                                    : spec.settings?.fansOnlyComment
                                                                        ? '仅关注粉丝可留言（同步推草稿） ›'
                                                                        : '留言自动精选公开（同步推草稿） ›' })] }), _jsxs("div", { className: "dsh-wx-native-row", children: [_jsx("span", { children: "\u94FE\u63A5" }), _jsx("input", { type: "text", "aria-label": "\u94FE\u63A5\u5907\u5FD8", placeholder: "\u652F\u6301\u6DFB\u52A0\u5185\u5BB9\u94FE\u63A5\u3001\u5C0F\u7A0B\u5E8F\u3001\u5C0F\u5E97\u5546\u54C1 \u203A", value: spec.settings?.linkNote ?? '', onChange: e => scheduleSave({ ...spec, settings: { ...spec.settings, linkNote: e.target.value } }) })] })] })] }), _jsxs("div", { className: "dsh-wx-mini-phone", "data-tietu-phone-preview": "", children: [_jsxs("div", { style: { fontSize: 11, color: '#586d68', marginBottom: 6, display: 'flex', justifyContent: 'space-between' }, children: [_jsx("span", { children: "\uD83D\uDCF1 \u624B\u673A\u6ED1\u5C4F\u9884\u89C8" }), _jsxs("span", { children: [safeIdx + 1, " / ", spec.cards.length] })] }), _jsx("div", { className: "dsh-wx-mini-screen", children: activeCard ? (activeCard.source === 'upload' && activeCard.assetPath && assetUrls[activeCard.assetPath] ? (_jsx("img", { src: assetUrls[activeCard.assetPath], alt: "", style: { width: '100%', height: '100%', objectFit: 'cover' } })) : (_jsx("div", { style: { width: '100%', height: '100%' }, dangerouslySetInnerHTML: { __html: renderTietuCardHtml(activeCard, spec.skinId, safeIdx, spec.cards.length) } }))) : null }), _jsx("div", { className: "dsh-wx-mini-dots", children: spec.cards.map((c, i) => (_jsx("span", { "data-on": i === safeIdx ? 'true' : 'false', style: { cursor: 'pointer' }, onClick: () => setSelectedIdx(i) }, c.id))) }), _jsxs("div", { style: { fontSize: 11.5, lineHeight: 1.45, color: '#1b302d' }, children: [_jsx("strong", { style: { display: 'block', marginBottom: 3 }, children: spec.shortTitle || '请在这里输入标题' }), _jsx("span", { style: { color: '#586d68', fontSize: 11, whiteSpace: 'pre-line', display: 'block', maxHeight: 54, overflow: 'hidden' }, children: sanitizeTietuPlainText(spec.description) || '填写描述信息，让大家了解更多内容' })] })] })] })] })] })] }));
}
//# sourceMappingURL=wx-tietu-studio.js.map