import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/**
 * Per-account Works Library for WeChat Article Creation (`wx-article`)
 * and Tietu Creation (`wx-tietu`), including 4-state filtering, search,
 * offline Quick-Create modal, and one-click Article <-> Tietu conversion.
 */
import { useMemo, useState } from 'react';
import { ARTICLE_TEMPLATE_IDS, ARTICLE_TEMPLATES, extractPlainTextFromHtml } from '../shared/article.js';
import { isStackedDualCover } from '../shared/wx-cover.js';
import { TIETU_SKINS } from '../shared/tietu.js';
import { wxTypeOf } from '../shared/work.js';
export function classifyWorkSync(work) {
    if (work.receipt?.draftId) {
        return work.dirtySinceSync ? 'dirty' : 'synced';
    }
    return 'drafting';
}
const listDateFormatter = new Intl.DateTimeFormat('zh-CN', {
    month: 'numeric',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
});
function formatWorkTime(iso) {
    if (!iso)
        return undefined;
    const ts = Date.parse(iso);
    if (!Number.isFinite(ts))
        return undefined;
    return listDateFormatter.format(new Date(ts));
}
export function WxWorkList({ mode, works, account, defaultArticleTheme = 'editorial-sage', defaultTietuSkin = 'sage', loading, notice, onOpen, onCreate, onConvert, onCopy, onRename, onDelete, }) {
    const [filter, setFilter] = useState('all');
    const [search, setSearch] = useState('');
    const [newOpen, setNewOpen] = useState(false);
    const [topic, setTopic] = useState('');
    const [themeId, setThemeId] = useState(defaultArticleTheme);
    const [skinId, setSkinId] = useState(defaultTietuSkin === 'dark' || defaultTietuSkin === 'warm' ? defaultTietuSkin : 'sage');
    const [confirmOutline, setConfirmOutline] = useState(true);
    const [creating, setCreating] = useState(false);
    const [renamingId, setRenamingId] = useState(undefined);
    const [renameText, setRenameText] = useState('');
    const [deletingId, setDeletingId] = useState(undefined);
    const isArt = mode === 'article';
    const scoped = useMemo(() => works.filter(w => wxTypeOf(w) === mode), [works, mode]);
    const counts = useMemo(() => {
        const c = { all: scoped.length, drafting: 0, synced: 0, dirty: 0 };
        for (const w of scoped)
            c[classifyWorkSync(w)] += 1;
        return c;
    }, [scoped]);
    const visible = useMemo(() => {
        const q = search.trim().toLowerCase();
        return scoped.filter(w => {
            if (filter !== 'all' && classifyWorkSync(w) !== filter)
                return false;
            if (q.length > 0) {
                const hay = `${w.title} ${w.brief?.topic ?? ''} ${w.tietu?.shortTitle ?? ''}`.toLowerCase();
                if (!hay.includes(q))
                    return false;
            }
            return true;
        });
    }, [scoped, filter, search]);
    async function createBlankArticle() {
        if (creating)
            return;
        setCreating(true);
        try {
            await onCreate({
                title: '',
                topic: '',
                themeId: defaultArticleTheme,
                confirmOutline: false,
            });
        }
        finally {
            setCreating(false);
        }
    }
    function handleNewClick() {
        if (isArt) {
            void createBlankArticle();
            return;
        }
        setNewOpen(true);
    }
    async function submitCreate(event) {
        event.preventDefault();
        const clean = topic.trim();
        if (!clean || creating)
            return;
        setCreating(true);
        try {
            await onCreate({
                title: clean.slice(0, 64),
                topic: clean,
                ...(isArt ? { themeId } : { skinId }),
                confirmOutline,
            });
            setTopic('');
            setNewOpen(false);
        }
        finally {
            setCreating(false);
        }
    }
    return (_jsxs("section", { className: "dsh-wx-lib", "data-wx-library": mode, children: [_jsxs("div", { className: "dsh-wx-lib-toolbar", children: [_jsxs("div", { style: { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }, children: [_jsxs("div", { className: "dsh-wx-seg", role: "group", "aria-label": "\u72B6\u6001\u7B5B\u9009", children: [_jsxs("button", { type: "button", "aria-pressed": filter === 'all', "data-wx-filter": "all", onClick: () => setFilter('all'), children: ["\u5168\u90E8 (", counts.all, ")"] }), _jsxs("button", { type: "button", "aria-pressed": filter === 'drafting', "data-wx-filter": "drafting", onClick: () => setFilter('drafting'), children: ["\u521B\u4F5C\u4E2D (", counts.drafting, ")"] }), _jsxs("button", { type: "button", "aria-pressed": filter === 'synced', "data-wx-filter": "synced", onClick: () => setFilter('synced'), children: ["\u5DF2\u63A8\u8349\u7A3F\u7BB1 (", counts.synced, ")"] }), _jsxs("button", { type: "button", "aria-pressed": filter === 'dirty', "data-wx-filter": "dirty", onClick: () => setFilter('dirty'), children: ["\u6709\u5F85\u66F4\u65B0 (", counts.dirty, ")"] })] }), _jsx("input", { className: "dsh-wx-search", type: "search", "aria-label": "\u641C\u7D22\u4F5C\u54C1", placeholder: isArt ? '搜索文章标题或选题…' : '搜索贴图标题或话题…', value: search, onChange: e => setSearch(e.target.value) })] }), _jsxs("div", { style: { display: 'flex', alignItems: 'center', gap: 8 }, children: [_jsxs("span", { style: { fontSize: 12, color: '#586d68' }, children: ["\u5F53\u524D\u8D26\u53F7\uFF1A", _jsx("strong", { style: { color: '#1b302d' }, children: account?.label ?? '本地离线创作' })] }), _jsx("button", { type: "button", className: "dsh-wx-btn primary", "data-action": "wx-new-work", disabled: creating, onClick: handleNewClick, children: creating && isArt ? '正在创建…' : `＋ ${isArt ? '新建文章' : '新建贴图'}` })] })] }), notice ? _jsx("div", { className: "dsh-wx-check-row warn", children: notice }) : null, loading ? (_jsx("p", { style: { color: '#586d68', fontSize: 13 }, children: "\u6B63\u5728\u8BFB\u53D6\u4F5C\u54C1\u2026" })) : visible.length === 0 ? (_jsxs("div", { className: "dsh-wx-empty", "data-wx-empty": "", children: [_jsx("h4", { style: { margin: '0 0 6px', color: '#1b302d' }, children: scoped.length === 0
                            ? (isArt ? '还没有公众号文章' : '还没有公众号贴图')
                            : '没有符合筛选条件的作品' }), _jsx("p", { style: { margin: '0 0 14px', fontSize: 13 }, children: scoped.length === 0
                            ? (isArt
                                ? '无需先绑定 AppSecret 或预填主题；点击新建空白草稿，进入后直接在对话框向 AI 提要求即可自动生成。'
                                : '无需先绑定 AppSecret，现在就能输入一句话开始自动化创作；推送草稿箱时再绑定即可。')
                            : '尝试清空搜索关键词或切换到「全部」状态查看。' }), _jsx("button", { type: "button", className: "dsh-wx-btn primary", disabled: creating, onClick: handleNewClick, children: creating && isArt ? '正在创建…' : `＋ ${isArt ? '立即新建第一篇文章' : '立即新建第一套贴图'}` })] })) : (_jsxs("div", { className: "dsh-wx-list", "data-wx-view": "list", role: "list", children: [_jsxs("div", { className: "dsh-wx-list-head", "aria-hidden": "true", children: [_jsx("span", { children: isArt ? '文章作品' : '贴图作品' }), _jsx("span", { children: "\u540C\u6B65\u72B6\u6001" }), _jsx("span", { className: "dsh-wx-list-head-actions", children: "\u64CD\u4F5C" })] }), visible.map(work => {
                        const sync = classifyWorkSync(work);
                        const tpl = ARTICLE_TEMPLATES[work.articleThemeId ?? 'editorial-sage']
                            ?? ARTICLE_TEMPLATES['editorial-sage'];
                        const cardCount = work.tietu?.cards.length ?? 0;
                        const wordCount = isArt
                            ? [...extractPlainTextFromHtml(work.articleHtml ?? work.blocks.map(b => b.text).join(' '))].length
                            : [...(work.tietu?.description ?? '')].length;
                        const titleText = work.title || work.tietu?.shortTitle || '未命名';
                        const updatedLabel = formatWorkTime(work.updatedAt);
                        return (_jsxs("article", { className: "dsh-wx-row", role: "listitem", "data-wx-work-id": work.id, children: [_jsxs("div", { className: "dsh-wx-row-main", onClick: () => onOpen(work.id), children: [_jsx("div", { className: `dsh-wx-row-thumb ${isArt ? 'article' : 'tietu'}`, "aria-hidden": "true", children: isArt && work.coverCrop?.dataUrl ? (_jsx("img", { src: work.coverCrop.dataUrl, alt: "", style: isStackedDualCover(work.coverCrop) ? { objectPosition: 'center top' } : undefined })) : (_jsx("span", { className: "dsh-wx-row-thumb-mark", children: isArt ? '文' : `${cardCount || 1}图` })) }), _jsxs("div", { className: "dsh-wx-row-info", children: [renamingId === work.id ? (_jsxs("form", { className: "dsh-wx-row-rename", onClick: e => e.stopPropagation(), onSubmit: e => {
                                                        e.preventDefault();
                                                        void onRename(work.id, renameText).then(() => setRenamingId(undefined));
                                                    }, children: [_jsx("input", { type: "text", autoFocus: true, "aria-label": "\u91CD\u547D\u540D\u4F5C\u54C1", value: renameText, onChange: e => setRenameText(e.target.value), onKeyDown: e => {
                                                                if (e.key === 'Escape') {
                                                                    e.stopPropagation();
                                                                    setRenamingId(undefined);
                                                                }
                                                            } }), _jsx("button", { type: "submit", className: "dsh-wx-btn primary", children: "\u4FDD\u5B58" }), _jsx("button", { type: "button", className: "dsh-wx-btn", onClick: () => setRenamingId(undefined), children: "\u53D6\u6D88" })] })) : (_jsx("h4", { className: "dsh-wx-row-title", title: titleText, children: titleText })), _jsxs("div", { className: "dsh-wx-row-meta", children: [_jsx("span", { className: "dsh-wx-row-pill", children: isArt ? tpl.name : `${cardCount} 张 · ${work.tietu?.aspectRatio ?? '3:4'}` }), _jsx("span", { "aria-hidden": "true", className: "dsh-wx-row-sep", children: "\u00B7" }), _jsx("span", { children: isArt ? `${wordCount} 字` : `描述 ${wordCount} 字` }), updatedLabel ? (_jsxs(_Fragment, { children: [_jsx("span", { "aria-hidden": "true", className: "dsh-wx-row-sep", children: "\u00B7" }), _jsxs("span", { children: ["\u66F4\u65B0\u4E8E ", updatedLabel] })] })) : null] })] })] }), _jsx("div", { className: "dsh-wx-row-status", children: _jsx("span", { className: `dsh-wx-tag ${sync === 'synced' ? 'ok' : sync === 'dirty' ? 'warn' : 'accent'}`, children: sync === 'synced' ? '已推草稿箱 ✓' : sync === 'dirty' ? '有待更新' : '创作中' }) }), _jsxs("div", { className: "dsh-wx-row-actions", children: [_jsx("button", { type: "button", className: "go", onClick: () => onOpen(work.id), children: "\u8FDB\u5165\u7CBE\u4FEE" }), _jsx("button", { type: "button", "data-action": "wx-convert", onClick: () => { void onConvert(work.id, isArt ? 'tietu' : 'article'); }, children: isArt ? '⇄ 转贴图' : '⇄ 扩写长文' }), _jsx("button", { type: "button", onClick: () => { setRenamingId(work.id); setRenameText(work.title); }, children: "\u91CD\u547D\u540D" }), _jsx("button", { type: "button", onClick: () => { void onCopy(work.id); }, children: "\u590D\u5236" }), deletingId === work.id ? (_jsxs(_Fragment, { children: [_jsx("button", { type: "button", className: "danger", onClick: () => { void onDelete(work.id).then(() => setDeletingId(undefined)); }, children: "\u786E\u8BA4\u5220" }), _jsx("button", { type: "button", onClick: () => setDeletingId(undefined), children: "\u53D6\u6D88" })] })) : (_jsx("button", { type: "button", onClick: () => setDeletingId(work.id), children: "\u5220\u9664" }))] })] }, work.id));
                    })] })), newOpen ? (_jsx("div", { className: "dsh-wx-modal-backdrop", "data-wx-new-modal": "open", onClick: e => { if (e.target === e.currentTarget)
                    setNewOpen(false); }, children: _jsxs("form", { className: "dsh-wx-modal", onSubmit: e => { void submitCreate(e); }, children: [_jsxs("div", { className: "dsh-wx-modal-head", children: [_jsx("span", { children: isArt ? '✍️ 新建公众号文章' : '🖼️ 新建公众号贴图' }), _jsx("button", { type: "button", className: "dsh-wx-btn", onClick: () => setNewOpen(false), children: "\u2715" })] }), _jsxs("div", { className: "dsh-wx-modal-body", children: [_jsxs("div", { className: "dsh-wx-field", children: [_jsx("label", { htmlFor: "wx-new-topic", children: "\u4F60\u60F3\u5199\u4EC0\u4E48\u4E3B\u9898\uFF1F\uFF08\u5FC5\u586B\uFF09" }), _jsx("input", { id: "wx-new-topic", type: "text", required: true, placeholder: isArt ? '例如：用 DeepSeek + 矩阵工坊打造自动化公众号写稿流' : '例如：DeepSeek写文档：指哪改哪超省心', value: topic, onChange: e => setTopic(e.target.value) })] }), isArt ? (_jsxs("div", { className: "dsh-wx-field", children: [_jsx("label", { htmlFor: "wx-new-theme", children: "\u9ED8\u8BA4\u624B\u673A\u9605\u8BFB\u6392\u7248\u6A21\u7248" }), _jsx("select", { id: "wx-new-theme", value: themeId, onChange: e => setThemeId(e.target.value), children: ARTICLE_TEMPLATE_IDS.map(id => (_jsxs("option", { value: id, children: [ARTICLE_TEMPLATES[id].name, "\uFF08", ARTICLE_TEMPLATES[id].tagline, "\uFF09"] }, id))) })] })) : (_jsxs("div", { className: "dsh-wx-field", children: [_jsx("label", { htmlFor: "wx-new-skin", children: "\u9ED8\u8BA4\u8D34\u56FE\u5361\u7247\u76AE\u80A4\uFF083:4 \u00B7 1080\u00D71440\uFF09" }), _jsx("select", { id: "wx-new-skin", value: skinId, onChange: e => setSkinId(e.target.value), children: TIETU_SKINS.map(s => (_jsxs("option", { value: s.id, children: [s.name, " \u2014 ", s.desc] }, s.id))) })] })), _jsxs("div", { className: "dsh-wx-toggle", children: [_jsx("span", { children: "AI \u5148\u51FA\u5927\u7EB2/\u5206\u955C\u4F9B\u6211\u786E\u8BA4\uFF08\u5173\u95ED\u5219\u76F4\u63A5\u751F\u6210\u521D\u7A3F\uFF09" }), _jsx("input", { type: "checkbox", checked: confirmOutline, onChange: e => setConfirmOutline(e.target.checked) })] })] }), _jsxs("div", { className: "dsh-wx-modal-foot", children: [_jsx("button", { type: "button", className: "dsh-wx-btn", onClick: () => setNewOpen(false), children: "\u53D6\u6D88" }), _jsx("button", { type: "submit", className: "dsh-wx-btn primary", disabled: creating || !topic.trim(), children: creating ? '正在创建…' : '开始自动化创作 →' })] })] }) })) : null] }));
}
//# sourceMappingURL=wx-work-list.js.map