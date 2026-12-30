import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/**
 * WeChat Official Account Tietu (Image-Post / `newspic`) Studio.
 * - Left: Reused host native conversation slot (`renderChat`) + focused card quote banner
 * - Right: 1:1 aligned with the official WeChat image-post editor:
 *     1) Horizontal 3:4 drag-sortable card strip + dashed `＋ 选择或拖拽图片到此处` + per-card zoom preview
 *     2) Borderless title input (`请在这里输入标题`) + live `x/20` counter (warn >20, block >32)
 *     3) Strictly plain-text description (`填写描述信息，让大家了解更多内容`) + `#话题` chips + `x/1000`
 * - Side-by-side live mini phone swipe preview + inline template card editor + fullscreen lightbox
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { defaultTietuSpec, extractHashtags, renderTietuCardSvg, sanitizeTietuPlainText, TIETU_LIMITS, TIETU_SKINS, TIETU_TEMPLATES, validateTietu, } from '../shared/tietu.js';
import { applyObjectiveReplacements, scanWxCompliance, WX_TIETU_EDITORIAL_PROMPT, } from '../shared/wx-compliance.js';
import { DEFAULT_WX_SKILL_STATE, extractTietuFromAssistantText, } from '../shared/wx-skill.js';
import { chatFor } from './doc-chat-bridge.js';
import { useWxLiveSync } from './use-wx-live-sync.js';
import { useWxQuotes, WxQuoteDock } from './wx-quote-kit.js';
const SUGGESTED_TOPICS = ['#DeepSeek', '#矩阵工坊', '#AI写文档', '#效率工具', '#打工人必备'];
export function WxTietuStudio({ api, work, zh, accountOutcome, skillState = DEFAULT_WX_SKILL_STATE, onToggleSkill, renderChat, beforeLeave, onWorkChange, onConvertToArticle, onOpenPush, }) {
    const [spec, setSpec] = useState(() => work.tietu ?? defaultTietuSpec(work.title));
    const [selectedIdx, setSelectedIdx] = useState(0);
    const [dragIdx, setDragIdx] = useState(undefined);
    const [assetUrls, setAssetUrls] = useState({});
    const [rendering, setRendering] = useState(false);
    const [saving, setSaving] = useState(false);
    const [syncNotice, setSyncNotice] = useState(undefined);
    const [fallbackInput, setFallbackInput] = useState('');
    const [fallbackFeed, setFallbackFeed] = useState([
        {
            role: 'assistant',
            text: '已进入贴图创作台（HTML/CSS 渲染 1080×1440 PNG + 本地图混排）。点击上方任意卡片即可聚焦精修，描述信息将自动净化为纯文本格式。',
        },
    ]);
    const fileInputRef = useRef(null);
    const chatStageRef = useRef(null);
    const titleInputRef = useRef(null);
    const descInputRef = useRef(null);
    const saveTimer = useRef(undefined);
    const pendingSpecRef = useRef(undefined);
    const [selectedFieldQuote, setSelectedFieldQuote] = useState(undefined);
    const [pickMode, setPickMode] = useState(false);
    const [previewIdx, setPreviewIdx] = useState(undefined);
    const [previewActual, setPreviewActual] = useState(false);
    const { quotes, sentQuotes, notice: quoteNotice, clearNotice: clearQuoteNotice, addQuote, removeQuote, clearQuotes, buildPromptWithQuotes, lookupQuoteMeta, } = useWxQuotes({
        api,
        workId: work.id,
        sessionId: work.sessionId,
        mode: 'tietu',
        zh,
    });
    useEffect(() => {
        setSpec(work.tietu ?? defaultTietuSpec(work.title));
        setSelectedIdx(0);
        setPreviewIdx(undefined);
        setPreviewActual(false);
    }, [work.id]);
    // Live sync: when AI updates this tietu via wx_set_tietu_deck / wx_update_tietu_card
    // OR outputs structured tietu pages in chat, automatically update the right-hand view.
    useWxLiveSync({
        api,
        work,
        hasLocalPending: () => pendingSpecRef.current !== undefined,
        onRemoteWork: latest => {
            if (latest.tietu) {
                setSpec(latest.tietu);
                setSelectedIdx(idx => Math.min(idx, Math.max(0, latest.tietu.cards.length - 1)));
            }
            onWorkChange(latest);
            setSyncNotice('已同步 AI 贴图分镜');
            setTimeout(() => setSyncNotice(undefined), 3500);
        },
        onAssistantFallbackText: async (text) => {
            const parsed = extractTietuFromAssistantText(text, spec);
            if (!parsed)
                return;
            setSpec(parsed);
            setSelectedIdx(0);
            if (api.saveWxTietu) {
                const saved = await api.saveWxTietu(work.id, parsed);
                const rendered = api.renderTietuCards
                    ? await api.renderTietuCards(work.id).catch(() => saved)
                    : saved;
                if (rendered.tietu)
                    setSpec(rendered.tietu);
                onWorkChange(rendered);
            }
            setSyncNotice('已自动将贴图同步到右侧视图');
            setTimeout(() => setSyncNotice(undefined), 3500);
        },
    });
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
    const activePreviewIdx = previewIdx !== undefined && previewIdx >= 0 && previewIdx < spec.cards.length ? previewIdx : undefined;
    const previewCard = activePreviewIdx !== undefined ? spec.cards[activePreviewIdx] : undefined;
    const validation = useMemo(() => validateTietu(spec), [spec]);
    const openCardPreview = useCallback((idx) => {
        setSelectedIdx(idx);
        setPreviewIdx(idx);
        setPreviewActual(false);
    }, []);
    const stepCardPreview = useCallback((delta) => {
        if (spec.cards.length <= 1)
            return;
        setPreviewIdx(prev => {
            if (prev === undefined)
                return undefined;
            const next = (prev + delta + spec.cards.length) % spec.cards.length;
            setSelectedIdx(next);
            return next;
        });
        setPreviewActual(false);
    }, [spec.cards.length]);
    useEffect(() => {
        if (activePreviewIdx === undefined)
            return;
        const onKeyDown = (e) => {
            if (e.key === 'Escape') {
                setPreviewIdx(undefined);
            }
            else if (e.key === 'ArrowLeft') {
                e.preventDefault();
                stepCardPreview(-1);
            }
            else if (e.key === 'ArrowRight') {
                e.preventDefault();
                stepCardPreview(1);
            }
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [activePreviewIdx, stepCardPreview]);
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
    async function quoteCardToChat(card, index) {
        let imageUrl = card.assetPath ? assetUrls[card.assetPath] : undefined;
        if (!imageUrl && card.assetPath && api.readWxAsset) {
            imageUrl = await api.readWxAsset(work.id, card.assetPath).catch(() => undefined) || undefined;
            if (imageUrl) {
                const path = card.assetPath;
                setAssetUrls(prev => (prev[path] ? prev : { ...prev, [path]: imageUrl }));
            }
        }
        const labelParts = [
            card.payload?.badge,
            card.payload?.heading,
            card.payload?.subheading,
            ...(card.payload?.bullets ?? []).slice(0, 3),
        ].filter((v) => typeof v === 'string' && v.trim().length > 0);
        const excerpt = labelParts.join(' · ') || `卡片 #${index + 1}`;
        const isUploadedImg = card.source === 'upload';
        await addQuote({
            kind: isUploadedImg ? 'image' : 'card',
            quote: excerpt,
            ...(isUploadedImg ? {
                image: {
                    ordinal: 1,
                    alt: card.payload?.heading || `贴图卡片 #${index + 1}`,
                    ...(imageUrl ? { src: imageUrl } : {}),
                },
            } : {}),
            tietuCard: {
                cardId: card.id,
                index,
                source: card.source,
            },
            field: 'tietu-card',
        }, imageUrl);
    }
    function handleFieldSelect(field, el) {
        const start = el.selectionStart ?? 0;
        const end = el.selectionEnd ?? 0;
        if (end > start) {
            const selected = el.value.slice(start, end).trim();
            if (selected.length > 0) {
                setSelectedFieldQuote({ field, text: selected.slice(0, 400) });
                return;
            }
        }
        setSelectedFieldQuote(prev => (prev?.field === field ? undefined : prev));
    }
    const locateTietuQuote = useCallback((meta) => {
        if (!meta)
            return;
        if (meta.tietuCard) {
            const idx = spec.cards.findIndex(c => c.id === meta.tietuCard.cardId);
            if (idx >= 0)
                setSelectedIdx(idx);
            else if (meta.tietuCard.index >= 0 && meta.tietuCard.index < spec.cards.length) {
                setSelectedIdx(meta.tietuCard.index);
            }
            return;
        }
        if (meta.field === 'tietu-title') {
            titleInputRef.current?.focus();
            return;
        }
        if (meta.field === 'tietu-desc') {
            descInputRef.current?.focus();
        }
    }, [spec.cards]);
    const locateTietuSentQuote = useCallback((item) => {
        const id = item.kind === 'text' ? item.rangeId : item.refId;
        locateTietuQuote(lookupQuoteMeta(id));
    }, [locateTietuQuote, lookupQuoteMeta]);
    function sendTietuPrompt(instruction) {
        const { message: withStaged, usedStaged } = buildPromptWithQuotes(instruction);
        const label = !usedStaged && activeCard ? `【聚焦卡片 #${safeIdx + 1} (${activeCard.id})】` : '';
        const message = `${label}${withStaged}`;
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
        if (usedStaged)
            void clearQuotes();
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
        if (fixedTitle !== spec.shortTitle || fixedDesc !== spec.description) {
            scheduleSave({ ...spec, shortTitle: fixedTitle, description: fixedDesc, tags: extractHashtags(fixedDesc) }, true);
            const count = compliance.issues.filter(i => i.word && i.suggestion).length;
            setSyncNotice(count > 0 ? `已客观化替换 ${count} 处极限词` : '已客观化替换违规表述');
            setTimeout(() => setSyncNotice(undefined), 3500);
            return;
        }
        sendTietuPrompt('请全面排查贴图标题、卡片文案与描述中的广告法极限词和绝对化表述，全部改写为客观自然的纯文本并更新到右侧贴图视图');
    }
    const hasDraft = Boolean(work.receipt?.draftId);
    const syncLabel = syncNotice
        ? syncNotice
        : saving
            ? '保存中…'
            : hasDraft
                ? (work.dirtySinceSync ? '有未推修改' : '已同步草稿箱')
                : '已保存';
    const syncTone = syncNotice ? 'ok' : hasDraft ? (work.dirtySinceSync ? 'warn' : 'ok') : 'muted';
    const SKIN_DOT = {
        sage: '#11654f',
        dark: '#222b28',
        warm: '#b07a44',
    };
    const titleColor = validation.titleChars > TIETU_LIMITS.titleHard
        ? '#a63d2f'
        : validation.titleChars > TIETU_LIMITS.titleRecommended
            ? '#8a4b12'
            : '#9aa8a2';
    return (_jsxs("div", { style: { display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }, "data-wx-studio": "tietu", children: [_jsxs("div", { className: "dsh-wx-split", children: [_jsxs("aside", { className: "dsh-wx-chat-col", children: [_jsxs("div", { className: "dsh-wx-chat-head", children: [_jsxs("span", { className: "dsh-wx-chat-title", children: [_jsx("span", { className: "dsh-wx-chat-dot", "aria-hidden": "true" }), "\u8D34\u56FE\u5BFC\u6F14"] }), _jsx("span", { className: "dsh-wx-chat-scope", "data-active": quotes.length > 0 ? 'true' : 'false', title: "\u5F15\u7528\u5361\u7247\u6216\u9009\u4E2D\u6807\u9898/\u63CF\u8FF0\u6587\u5B57\u5373\u53EF\u7CBE\u51C6\u5BF9\u8BDD\u4FEE\u6539", children: quotes.length > 0 ? `已引用 ${quotes.length} 处` : `${spec.cards.length} / 20 张` })] }), _jsxs("div", { className: "dsh-wx-skill-bar", "data-wx-skill-bar": "", children: [_jsxs("label", { className: "dsh-wx-skill-toggle", "data-enabled": skillState.enabled ? 'true' : 'false', title: `${skillState.name}（wechat-mp-writer v${skillState.version}）：${skillState.description}`, children: [_jsx("input", { type: "checkbox", "data-action": "toggle-wx-skill", checked: skillState.enabled, onChange: e => onToggleSkill?.(e.target.checked) }), _jsx("span", { children: skillState.name })] }), _jsx("span", { className: "dsh-wx-skill-ver", children: skillState.enabled ? `自动调用 · v${skillState.version}` : `已关闭 · v${skillState.version}` })] }), quoteNotice ? (_jsxs("div", { className: "dsh-wx-quote-chip", "data-wx-quote-notice": "", children: [_jsx("span", { children: quoteNotice }), _jsx("button", { type: "button", "aria-label": "\u5173\u95ED\u63D0\u793A", onClick: clearQuoteNotice, children: "\u2715" })] })) : activeCard ? (_jsxs("div", { className: "dsh-wx-quote-chip", "data-wx-focused-card": activeCard.id, children: [_jsxs("span", { children: ["\u5DF2\u805A\u7126\uFF1A\u5361\u7247 #", safeIdx + 1, "\uFF08", activeCard.source === 'upload' ? '本地图' : '模板卡', "\uFF09"] }), _jsx("button", { type: "button", "data-action": "tietu-quote-to-chat", onClick: () => { void quoteCardToChat(activeCard, safeIdx); }, children: "\uFF0B \u5F15\u7528\u5230\u5BF9\u8BDD" })] })) : null, _jsxs("div", { ref: chatStageRef, className: "dsh-wx-chat-slot", children: [renderChat && work.sessionId ? (renderChat({ workId: work.id, sessionId: work.sessionId, zh })) : (_jsxs("div", { style: { padding: 12, display: 'flex', flexDirection: 'column', gap: 8, flex: 1 }, children: [fallbackFeed.map((m, i) => (_jsx("div", { style: {
                                                    padding: '8px 10px',
                                                    borderRadius: 9,
                                                    fontSize: 12.5,
                                                    lineHeight: 1.55,
                                                    background: m.role === 'user' ? '#e1f3ea' : '#fff',
                                                    border: m.role === 'user' ? 'none' : '1px solid #dce5e0',
                                                    alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start',
                                                }, children: m.text }, i))), _jsxs("div", { style: { marginTop: 'auto', display: 'flex', gap: 6 }, children: [_jsx("input", { type: "text", value: fallbackInput, placeholder: "\u5BF9\u5F53\u524D\u805A\u7126\u5361\u7247\u6216\u8D34\u56FE\u63CF\u8FF0\u63D0\u4FEE\u6539\u8981\u6C42\u2026", style: { flex: 1, border: '1px solid #dce5e0', borderRadius: 8, padding: '6px 9px', fontSize: 12.5 }, onChange: e => setFallbackInput(e.target.value), onKeyDown: e => {
                                                            if (e.key === 'Enter' && fallbackInput.trim()) {
                                                                sendTietuPrompt(fallbackInput.trim());
                                                                setFallbackInput('');
                                                            }
                                                        } }), _jsx("button", { type: "button", className: "dsh-wx-btn primary", onClick: () => {
                                                            if (!fallbackInput.trim())
                                                                return;
                                                            sendTietuPrompt(fallbackInput.trim());
                                                            setFallbackInput('');
                                                        }, children: "\u53D1\u9001" })] })] })), _jsx(WxQuoteDock, { stageRef: chatStageRef, quotes: quotes, sentQuotes: sentQuotes, zh: zh, onLocateStaged: locateTietuQuote, onLocateSent: locateTietuSentQuote, onRemove: id => { void removeQuote(id); }, onClear: () => { void clearQuotes(); } })] }), _jsxs("div", { className: "dsh-wx-quick-pills", title: WX_TIETU_EDITORIAL_PROMPT, children: [_jsx("button", { type: "button", className: "dsh-wx-quick-pill", onClick: () => sendTietuPrompt('精简这张卡片字数，增大主标题冲击力'), children: "\u7CBE\u4FEE\u5F53\u524D\u5361" }), _jsx("button", { type: "button", className: "dsh-wx-quick-pill", onClick: addTemplateCard, children: "\u8FFD\u52A0\u6A21\u677F\u5361" }), _jsx("button", { type: "button", className: "dsh-wx-quick-pill", onClick: () => fileInputRef.current?.click(), children: "\u63D2\u5165\u672C\u5730\u56FE" }), _jsx("button", { type: "button", className: "dsh-wx-quick-pill", onClick: () => sendTietuPrompt('帮我用纯文本重写贴图描述并补全 5 个精准 #话题标签'), children: "\u6DA6\u8272\u63CF\u8FF0" }), compliance.errorCount > 0 ? (_jsx("button", { type: "button", className: "dsh-wx-quick-pill", onClick: fixCompliance, children: "\u53BB\u6781\u9650\u8BCD" })) : null] })] }), _jsxs("section", { className: "dsh-wx-canvas-col", children: [_jsxs("div", { className: "dsh-wx-canvas-bar", children: [_jsxs("div", { className: "dsh-wx-bar-group", children: [_jsxs("button", { type: "button", className: "dsh-wx-pick-toggle", "data-action": "toggle-wx-pick-mode", "aria-pressed": pickMode, "data-active": pickMode ? 'true' : undefined, title: pickMode
                                                    ? '拾取已开启：单击任意卡片、标题或描述区块即可引用到对话（再次点击退出）'
                                                    : '开启后单击任意卡片、标题或描述区块即可添加到对话', onClick: () => setPickMode(prev => !prev), children: [_jsx("span", { className: "dsh-wx-pick-mark", "aria-hidden": "true" }), "\u62FE\u53D6\u533A\u5757"] }), _jsx("span", { className: "dsh-wx-bar-sep", "aria-hidden": "true" }), _jsx("div", { className: "dsh-wx-swatches", role: "group", "aria-label": "\u5361\u7247\u76AE\u80A4", children: TIETU_SKINS.map(s => {
                                                    const active = spec.skinId === s.id;
                                                    return (_jsxs("button", { type: "button", className: "dsh-wx-swatch-btn", "data-tietu-skin": s.id, "aria-pressed": active, title: `${s.name} — ${s.desc}`, onClick: () => switchSkin(s.id), children: [_jsx("span", { className: "dsh-wx-swatch-dot", style: { background: SKIN_DOT[s.id] }, "aria-hidden": "true" }), active ? _jsx("span", { className: "dsh-wx-swatch-label", children: s.name }) : null] }, s.id));
                                                }) })] }), _jsxs("div", { className: "dsh-wx-bar-group", children: [_jsxs("span", { className: "dsh-wx-sync-dot-label", "data-tone": syncTone, "data-wx-sync-badge": "", children: [_jsx("i", { "aria-hidden": "true" }), syncLabel] }), compliance.errorCount > 0 ? (_jsxs("button", { type: "button", className: "dsh-wx-status-btn danger", onClick: fixCompliance, children: [compliance.errorCount, " \u5904\u6781\u9650\u8BCD \u00B7 \u4FEE\u590D"] })) : (_jsx("span", { className: "dsh-wx-quiet-meta", children: "\u7EAF\u6587\u672C\u5408\u89C4" })), _jsx("span", { className: "dsh-wx-bar-sep", "aria-hidden": "true" }), api.renderTietuCards ? (_jsx("button", { type: "button", className: "dsh-wx-ghost-btn", disabled: rendering, onClick: () => { void renderAllPngs(); }, children: rendering ? '渲染中…' : '刷新出图' })) : null, _jsx("button", { type: "button", className: "dsh-wx-ghost-btn", "data-action": "convert-to-article", onClick: onConvertToArticle, children: "\u6269\u5199\u957F\u6587" }), _jsx("button", { type: "button", className: "dsh-wx-btn push", "data-action": "open-wx-push", onClick: onOpenPush, children: hasDraft ? '更新草稿箱' : '推草稿箱' })] })] }), _jsxs("div", { className: "dsh-wx-tietu-stage", children: [_jsxs("div", { className: "dsh-wx-tietu-editor", "data-wx-tietu-official-editor": "", children: [_jsxs("div", { className: "dsh-wx-img-strip", children: [spec.cards.map((card, i) => {
                                                        const uploadedUrl = card.assetPath ? assetUrls[card.assetPath] : undefined;
                                                        const isAttached = quotes.some(q => q.tietuCard?.cardId === card.id);
                                                        return (_jsxs("div", { className: "dsh-wx-img-slot", "data-selected": i === safeIdx ? 'true' : 'false', "data-attached": isAttached ? 'true' : undefined, "data-tietu-card": card.id, draggable: true, onDragStart: () => setDragIdx(i), onDragOver: e => e.preventDefault(), onDrop: e => {
                                                                e.preventDefault();
                                                                if (dragIdx !== undefined) {
                                                                    moveCard(dragIdx, i);
                                                                    setDragIdx(undefined);
                                                                }
                                                            }, onClick: () => {
                                                                setSelectedIdx(i);
                                                                if (pickMode) {
                                                                    void quoteCardToChat(card, i).then(() => setPickMode(false));
                                                                }
                                                            }, onDoubleClick: () => openCardPreview(i), children: [card.source === 'upload' && uploadedUrl ? (_jsx("img", { src: uploadedUrl, alt: card.payload?.heading ?? `图片 ${i + 1}` })) : (_jsx("div", { className: "dsh-wx-card-svg", dangerouslySetInnerHTML: { __html: renderTietuCardSvg(card, spec.skinId, i, spec.cards.length) } })), _jsx("button", { type: "button", className: "dsh-wx-img-zoom", "data-action": "tietu-preview-card", "data-card-index": i, "aria-label": `放大预览卡片 #${i + 1}`, title: "\u70B9\u51FB\u653E\u5927\u9884\u89C8", onMouseDown: e => e.stopPropagation(), onClick: e => {
                                                                        e.stopPropagation();
                                                                        openCardPreview(i);
                                                                    }, children: _jsxs("svg", { viewBox: "0 0 16 16", width: "13", height: "13", fill: "none", stroke: "currentColor", strokeWidth: "1.7", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true", children: [_jsx("circle", { cx: "7", cy: "7", r: "4.5" }), _jsx("path", { d: "M10.5 10.5 14 14" }), _jsx("path", { d: "M7 5v4M5 7h4" })] }) }), _jsx("span", { className: "dsh-wx-img-index", children: i + 1 })] }, card.id));
                                                    }), spec.cards.length < TIETU_LIMITS.cardsMax ? (_jsxs("div", { className: "dsh-wx-img-add", "data-action": "tietu-add-dropzone", role: "button", tabIndex: 0, onDragOver: e => e.preventDefault(), onDrop: handleDropOnAdd, onClick: () => fileInputRef.current?.click(), onKeyDown: e => { if (e.key === 'Enter' || e.key === ' ')
                                                            fileInputRef.current?.click(); }, children: [_jsx("span", { style: { fontSize: 22, fontWeight: 300, lineHeight: 1 }, children: "\uFF0B" }), _jsx("span", { children: "\u9009\u62E9\u6216\u62D6\u62FD\u56FE\u7247\u5230\u6B64\u5904" })] })) : null, _jsx("input", { ref: fileInputRef, type: "file", accept: "image/jpeg,image/png", multiple: true, style: { display: 'none' }, onChange: (e) => {
                                                            void importFiles(e.target.files);
                                                            e.target.value = '';
                                                        } })] }), activeCard ? (_jsxs("div", { className: "dsh-wx-tietu-inspector", children: [_jsxs("div", { className: "dsh-wx-tietu-inspector-head", children: [_jsxs("strong", { children: ["\u5F53\u524D\u5361\u7247 #", safeIdx + 1, "\uFF08", activeCard.source === 'upload' ? '本地上传图' : 'HTML 模板卡', "\uFF09"] }), _jsxs("div", { className: "dsh-wx-tietu-inspector-actions", children: [_jsx("button", { type: "button", className: "dsh-wx-btn", style: { padding: '2px 8px', fontSize: 11 }, "data-action": "tietu-preview-active", onClick: () => openCardPreview(safeIdx), children: "\u653E\u5927\u9884\u89C8" }), _jsx("button", { type: "button", className: "dsh-wx-btn primary", style: { padding: '2px 8px', fontSize: 11 }, "data-action": "tietu-quote-card", onClick: () => { void quoteCardToChat(activeCard, safeIdx); }, children: "\uFF0B \u5F15\u7528\u6B64\u5361" }), _jsx("button", { type: "button", className: "dsh-wx-btn", style: { padding: '2px 7px', fontSize: 11 }, disabled: safeIdx === 0, onClick: () => moveCard(safeIdx, safeIdx - 1), children: "\u2190 \u524D\u79FB" }), _jsx("button", { type: "button", className: "dsh-wx-btn", style: { padding: '2px 7px', fontSize: 11 }, disabled: safeIdx >= spec.cards.length - 1, onClick: () => moveCard(safeIdx, safeIdx + 1), children: "\u540E\u79FB \u2192" }), _jsx("button", { type: "button", className: "dsh-wx-btn", style: { padding: '2px 7px', fontSize: 11 }, onClick: addTemplateCard, children: "\uFF0B \u6A21\u677F\u5361" }), _jsx("button", { type: "button", className: "dsh-wx-btn danger", style: { padding: '2px 7px', fontSize: 11 }, disabled: spec.cards.length <= 1, onClick: () => removeCard(safeIdx), children: "\u5220\u9664" })] })] }), activeCard.source === 'template' ? (_jsxs("div", { className: "dsh-wx-tietu-inspector-grid", children: [_jsx("select", { "aria-label": "\u5361\u7247\u6A21\u677F\u7C7B\u578B", value: activeCard.templateKind ?? 'grid', onChange: e => updateCard(safeIdx, { templateKind: e.target.value }), children: TIETU_TEMPLATES.map(t => (_jsxs("option", { value: t.kind, children: [t.label, " \u2014 ", t.desc] }, t.kind))) }), _jsx("input", { type: "text", "aria-label": "\u5361\u7247\u89D2\u6807", placeholder: "\u89D2\u6807\uFF08\u5982 01 \u5C01\u9762\uFF09", value: activeCard.payload?.badge ?? '', onChange: e => updateCardPayload(safeIdx, { badge: e.target.value }) }), _jsx("input", { type: "text", className: "is-full", "aria-label": "\u5361\u7247\u4E3B\u6807\u9898", placeholder: "\u5361\u7247\u4E3B\u6807\u9898", value: activeCard.payload?.heading ?? '', onChange: e => updateCardPayload(safeIdx, { heading: e.target.value }) }), _jsx("input", { type: "text", className: "is-full", "aria-label": "\u5361\u7247\u526F\u6807\u9898", placeholder: "\u5361\u7247\u526F\u6807\u9898\uFF08\u53EF\u9009\uFF09", value: activeCard.payload?.subheading ?? '', onChange: e => updateCardPayload(safeIdx, { subheading: e.target.value }) })] })) : null] })) : null, _jsxs("div", { className: "dsh-wx-tietu-title-row", "data-pickable": pickMode ? 'true' : undefined, onClick: e => {
                                                    if (!pickMode || !spec.shortTitle.trim())
                                                        return;
                                                    e.preventDefault();
                                                    void addQuote({ kind: 'block', quote: spec.shortTitle.trim(), field: 'tietu-title' }).then(() => setPickMode(false));
                                                }, children: [_jsx("input", { ref: titleInputRef, className: "dsh-wx-tietu-title", "aria-label": "\u8D34\u56FE\u6807\u9898", "data-tietu-title": "", type: "text", readOnly: pickMode, placeholder: "\u8BF7\u5728\u8FD9\u91CC\u8F93\u5165\u6807\u9898", value: spec.shortTitle, onChange: e => scheduleSave({ ...spec, shortTitle: e.target.value }), onSelect: e => handleFieldSelect('tietu-title', e.currentTarget) }), _jsxs("span", { className: "wx-counter", "data-tietu-title-count": "", style: { color: titleColor, fontSize: 12.5, fontWeight: 600 }, children: [validation.titleChars, "/", TIETU_LIMITS.titleRecommended] })] }), _jsx("textarea", { ref: descInputRef, className: "dsh-wx-tietu-desc", "aria-label": "\u8D34\u56FE\u63CF\u8FF0\u4FE1\u606F", "data-tietu-desc": "", "data-pickable": pickMode ? 'true' : undefined, readOnly: pickMode, placeholder: "\u586B\u5199\u63CF\u8FF0\u4FE1\u606F\uFF0C\u8BA9\u5927\u5BB6\u4E86\u89E3\u66F4\u591A\u5185\u5BB9", value: spec.description, onChange: e => scheduleSave({ ...spec, description: e.target.value }), onSelect: e => handleFieldSelect('tietu-desc', e.currentTarget), onClick: e => {
                                                    if (!pickMode || !spec.description.trim())
                                                        return;
                                                    e.preventDefault();
                                                    void addQuote({ kind: 'block', quote: spec.description.trim(), field: 'tietu-desc' }).then(() => setPickMode(false));
                                                }, onBlur: handleDescBlur }), selectedFieldQuote ? (_jsxs("div", { className: "dsh-wx-field-quote-bar", "data-wx-field-quote": "", children: [_jsxs("span", { children: ["\u5DF2\u9009\u4E2D", selectedFieldQuote.field === 'tietu-title' ? '标题' : '描述', "\u7247\u6BB5\uFF1A\u300C", selectedFieldQuote.text.slice(0, 28), selectedFieldQuote.text.length > 28 ? '…' : '', "\u300D"] }), _jsxs("div", { style: { display: 'flex', gap: 6, alignItems: 'center' }, children: [_jsx("button", { type: "button", className: "dsh-wx-btn primary", style: { padding: '3px 9px', fontSize: 11.5 }, "data-action": "tietu-quote-text", onClick: () => {
                                                                    const target = selectedFieldQuote;
                                                                    setSelectedFieldQuote(undefined);
                                                                    void addQuote({
                                                                        kind: 'text',
                                                                        quote: target.text,
                                                                        field: target.field,
                                                                    });
                                                                }, children: "\u6DFB\u52A0\u5230\u5BF9\u8BDD" }), _jsx("button", { type: "button", className: "dsh-wx-btn", style: { padding: '3px 7px', fontSize: 11.5 }, onClick: () => setSelectedFieldQuote(undefined), children: "\u2715" })] })] })) : null, _jsxs("div", { className: "dsh-wx-topic-bar", children: [_jsx("div", { style: { display: 'flex', gap: 5, flexWrap: 'wrap' }, children: SUGGESTED_TOPICS.map(tag => (_jsxs("button", { type: "button", className: "dsh-wx-topic-chip", onClick: () => appendTopic(tag), children: ["+ ", tag] }, tag))) }), _jsxs("span", { style: { color: validation.descriptionChars > TIETU_LIMITS.descriptionMax ? '#a63d2f' : '#586d68' }, children: ["\u7EAF\u6587\u672C ", validation.descriptionChars, " / ", TIETU_LIMITS.descriptionMax] })] })] }), _jsxs("div", { className: "dsh-wx-mini-phone", "data-tietu-phone-preview": "", children: [_jsxs("div", { className: "dsh-wx-mini-head", children: [_jsx("span", { children: "\uD83D\uDCF1 \u624B\u673A\u6ED1\u5C4F\u9884\u89C8" }), _jsxs("span", { children: [safeIdx + 1, " / ", spec.cards.length] })] }), _jsxs("div", { className: "dsh-wx-mini-screen", role: "button", tabIndex: 0, "data-action": "tietu-preview-phone", "aria-label": `放大预览当前卡片 #${safeIdx + 1}`, title: "\u70B9\u51FB\u653E\u5927\u9884\u89C8", onClick: () => openCardPreview(safeIdx), onKeyDown: e => { if (e.key === 'Enter' || e.key === ' ') {
                                                    e.preventDefault();
                                                    openCardPreview(safeIdx);
                                                } }, children: [activeCard ? (activeCard.source === 'upload' && activeCard.assetPath && assetUrls[activeCard.assetPath] ? (_jsx("img", { src: assetUrls[activeCard.assetPath], alt: "", style: { width: '100%', height: '100%', objectFit: 'cover' } })) : (_jsx("div", { className: "dsh-wx-card-svg", dangerouslySetInnerHTML: { __html: renderTietuCardSvg(activeCard, spec.skinId, safeIdx, spec.cards.length) } }))) : null, _jsx("span", { className: "dsh-wx-mini-zoom-badge", "aria-hidden": "true", children: "\u70B9\u51FB\u653E\u5927" })] }), _jsxs("div", { className: "dsh-wx-mini-meta", children: [_jsx("div", { className: "dsh-wx-mini-dots", children: spec.cards.map((c, i) => (_jsx("span", { "data-on": i === safeIdx ? 'true' : 'false', style: { cursor: 'pointer' }, onClick: () => setSelectedIdx(i) }, c.id))) }), _jsxs("div", { style: { fontSize: 11.5, lineHeight: 1.45, color: '#1b302d' }, children: [_jsx("strong", { style: { display: 'block', marginBottom: 3 }, children: spec.shortTitle || '请在这里输入标题' }), _jsx("span", { style: { color: '#586d68', fontSize: 11, whiteSpace: 'pre-line', display: 'block', maxHeight: 54, overflow: 'hidden' }, children: sanitizeTietuPlainText(spec.description) || '填写描述信息，让大家了解更多内容' })] })] })] })] })] })] }), activePreviewIdx !== undefined && previewCard ? (_jsxs("div", { className: "dsh-wx-lightbox", "data-tietu-lightbox": "open", role: "dialog", "aria-modal": "true", "aria-label": `贴图卡片 #${activePreviewIdx + 1} 放大预览`, onClick: e => { if (e.target === e.currentTarget)
                    setPreviewIdx(undefined); }, children: [_jsxs("div", { className: "dsh-wx-lightbox-tools", children: [_jsx("button", { type: "button", onClick: () => {
                                    void quoteCardToChat(previewCard, activePreviewIdx);
                                    setPreviewIdx(undefined);
                                }, children: "\u5F15\u7528\u6B64\u5361" }), previewCard.source === 'upload' && previewCard.assetPath && assetUrls[previewCard.assetPath] ? (_jsx("button", { type: "button", "aria-pressed": previewActual, onClick: () => setPreviewActual(prev => !prev), children: previewActual ? '适应屏幕' : '实际大小' })) : null, _jsx("button", { type: "button", "data-action": "tietu-lightbox-close", "aria-label": "\u5173\u95ED\u9884\u89C8", onClick: () => setPreviewIdx(undefined), children: "\u2715" })] }), _jsxs("div", { className: "dsh-wx-tietu-lightbox-body", children: [spec.cards.length > 1 ? (_jsx("button", { type: "button", className: "dsh-wx-lightbox-nav prev", "data-action": "tietu-lightbox-prev", "aria-label": "\u4E0A\u4E00\u5F20\u5361\u7247", onClick: () => stepCardPreview(-1), children: "\u2039" })) : null, _jsx("div", { className: "dsh-wx-lightbox-stage", children: previewCard.source === 'upload' && previewCard.assetPath && assetUrls[previewCard.assetPath] ? (_jsx("img", { src: assetUrls[previewCard.assetPath], alt: previewCard.payload?.heading ?? `贴图图片 ${activePreviewIdx + 1}`, "data-actual": previewActual ? 'true' : undefined, onClick: () => setPreviewActual(prev => !prev) })) : (_jsx("div", { className: "dsh-wx-tietu-lightbox-card", dangerouslySetInnerHTML: {
                                        __html: renderTietuCardSvg(previewCard, spec.skinId, activePreviewIdx, spec.cards.length),
                                    } })) }), spec.cards.length > 1 ? (_jsx("button", { type: "button", className: "dsh-wx-lightbox-nav next", "data-action": "tietu-lightbox-next", "aria-label": "\u4E0B\u4E00\u5F20\u5361\u7247", onClick: () => stepCardPreview(1), children: "\u203A" })) : null] }), _jsxs("div", { className: "dsh-wx-lightbox-foot", children: [_jsxs("span", { className: "dsh-wx-lightbox-alt", "data-tietu-lightbox-caption": "", children: ["\u5361\u7247 #", activePreviewIdx + 1, " / ", spec.cards.length, previewCard.payload?.heading
                                        ? ` · ${previewCard.payload.heading}`
                                        : previewCard.source === 'upload'
                                            ? ' · 本地上传图'
                                            : ''] }), _jsxs("span", { className: "dsh-wx-lightbox-hint", children: [spec.cards.length > 1 ? '按 ← / → 切换卡片 · ' : '', "\u6309 Esc \u6216\u70B9\u51FB\u7A7A\u767D\u5904\u5173\u95ED"] })] })] })) : null] }));
}
//# sourceMappingURL=wx-tietu-studio.js.map