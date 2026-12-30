import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/**
 * In-workspace right-hand slide-over Settings Drawer for WeChat Official Accounts.
 * Replaces the legacy outer `配置` and `来源` sidebar pages with 4 focused tabs:
 * 1. 账号与凭据  2. 草稿与排版默认  3. 写作与合规规则  4. 素材源状态
 */
import { useEffect, useState } from 'react';
import { ARTICLE_TEMPLATE_IDS, ARTICLE_TEMPLATES } from '../shared/article.js';
import { TIETU_SKINS } from '../shared/tietu.js';
import { DEFAULT_WX_SKILL_STATE } from '../shared/wx-skill.js';
import { SourcesPage } from './sources.js';
/** Human-readable Chinese status distinguishing bound-but-blocked (e.g. IP whitelist) from unbound. */
export function describeWxAccountConnection(account, outcome) {
    const mask = (account?.appIdMask || outcome?.appIdMask || '').trim();
    const bound = mask.length > 0;
    if (outcome?.loggedIn === true) {
        return {
            bound: true,
            connected: true,
            state: 'connected',
            tone: 'ok',
            summary: `✓ 已绑定并连通微信公众平台草稿箱${mask ? `（${mask}）` : ''}`,
            shortBadge: '✓ 已连通',
        };
    }
    if (!bound) {
        return {
            bound: false,
            connected: false,
            state: 'unbound',
            tone: 'warn',
            summary: '尚未绑定 AppID / AppSecret',
            hint: '本地创作不受影响，推送草稿箱前在此填写并保存即可。',
            shortBadge: '未绑定凭据',
        };
    }
    const reason = outcome?.reason;
    const detail = outcome?.detail?.trim() || undefined;
    if (reason === 'whitelist') {
        const ip = detail;
        return {
            bound: true,
            connected: false,
            state: 'whitelist',
            tone: 'warn',
            summary: `已绑定凭据（${mask}），但当前 IP 未加入公众号白名单`,
            hint: `请登录微信公众平台 → 设置与开发 → 基本配置 → IP白名单，添加${ip ? `当前公网 IP（${ip}）` : '本机公网 IP'}后，再点击下方「保存并测试连通」。本地创作不受影响。`,
            shortBadge: ip ? `已绑定 · 需加 IP 白名单 (${ip})` : '已绑定 · 需加 IP 白名单',
            ...(ip ? { ip } : {}),
        };
    }
    if (reason === 'credentials') {
        return {
            bound: true,
            connected: false,
            state: 'credentials',
            tone: 'danger',
            summary: `已保存凭据（${mask}），但 AppID 或 AppSecret 校验失败`,
            hint: '请核对微信公众平台「基本配置」中的 AppID 与 AppSecret 是否正确或已被重置。',
            shortBadge: '已绑定 · 凭据校验失败',
        };
    }
    if (reason === 'permission') {
        return {
            bound: true,
            connected: false,
            state: 'permission',
            tone: 'warn',
            summary: `已绑定凭据（${mask}），但当前公众号缺少草稿箱接口权限`,
            hint: '请确认公众号类型支持草稿箱 API，或在微信公众平台后台检查接口权限。',
            shortBadge: '已绑定 · 缺少接口权限',
        };
    }
    if (reason === 'network') {
        return {
            bound: true,
            connected: false,
            state: 'network',
            tone: 'warn',
            summary: `已绑定凭据（${mask}），暂未连上微信接口服务器`,
            hint: '请检查网络或代理设置后点击「保存并测试连通」重试；本地创作不受影响。',
            shortBadge: '已绑定 · 网络未连通',
        };
    }
    if (reason === 'platform') {
        return {
            bound: true,
            connected: false,
            state: 'platform',
            tone: 'warn',
            summary: `已绑定凭据（${mask}），微信接口返回异常${detail ? `：${detail}` : ''}`,
            hint: '请稍后点击「保存并测试连通」重试；本地创作不受影响。',
            shortBadge: '已绑定 · 接口返回异常',
        };
    }
    return {
        bound: true,
        connected: false,
        state: 'bound',
        tone: 'warn',
        summary: `已绑定凭据（${mask}），暂未完成连通校验`,
        hint: '可点击下方「保存并测试连通」验证草稿箱连通性；本地创作不受影响。',
        shortBadge: '已绑定 · 待测试连通',
    };
}
export function WxSettingsDrawer({ t, api, open, initialTab = 'accounts', account, accounts, accountOutcome, toolCache, skillState = DEFAULT_WX_SKILL_STATE, onToggleSkill, onClose, onRoster, onSelectAccount, }) {
    const [tab, setTab] = useState(initialTab);
    const [adding, setAdding] = useState(false);
    const [label, setLabel] = useState(account?.label ?? '');
    const [appId, setAppId] = useState('');
    const [appSecret, setAppSecret] = useState('');
    const [author, setAuthor] = useState(accountOutcome?.draftAuthor ?? '');
    const [sourceUrl, setSourceUrl] = useState(accountOutcome?.draftSourceUrl ?? '');
    const [openComment, setOpenComment] = useState(accountOutcome?.openComment ?? true);
    const [fansOnlyComment, setFansOnlyComment] = useState(accountOutcome?.fansOnlyComment ?? false);
    const [defaultArticleTheme, setDefaultArticleTheme] = useState(accountOutcome?.defaultArticleTheme ?? 'editorial-sage');
    const [defaultTietuSkin, setDefaultTietuSkin] = useState(accountOutcome?.defaultTietuSkin ?? 'sage');
    const [strictCompliance, setStrictCompliance] = useState(accountOutcome?.strictCompliance ?? true);
    const [customForbidden, setCustomForbidden] = useState((accountOutcome?.customForbiddenWords ?? []).join(', '));
    const [busy, setBusy] = useState(false);
    const [notice, setNotice] = useState(undefined);
    const [copiedIp, setCopiedIp] = useState(false);
    const [cert, setCert] = useState(undefined);
    const [probingStyle, setProbingStyle] = useState(false);
    useEffect(() => {
        if (open)
            setTab(initialTab);
    }, [open, initialTab]);
    useEffect(() => {
        setLabel(account?.label ?? '');
        setAppId('');
        setAppSecret('');
        setAuthor(accountOutcome?.draftAuthor ?? '');
        setSourceUrl(accountOutcome?.draftSourceUrl ?? '');
        setOpenComment(accountOutcome?.openComment ?? true);
        setFansOnlyComment(accountOutcome?.fansOnlyComment ?? false);
        setDefaultArticleTheme(accountOutcome?.defaultArticleTheme ?? 'editorial-sage');
        setDefaultTietuSkin(accountOutcome?.defaultTietuSkin ?? 'sage');
        setStrictCompliance(accountOutcome?.strictCompliance ?? true);
        setCustomForbidden((accountOutcome?.customForbiddenWords ?? []).join(', '));
    }, [account?.id, account?.label, accountOutcome]);
    useEffect(() => {
        if (!open || !account?.id || !api.styleCertificate)
            return;
        let cancel = false;
        void api.styleCertificate(account.id).then(res => {
            if (!cancel)
                setCert(res);
        }).catch(() => undefined);
        return () => { cancel = true; };
    }, [open, account?.id, api]);
    if (!open)
        return null;
    const activeName = account?.label ?? '未绑定账号';
    async function saveAccountCredentials(event) {
        event.preventDefault();
        if (busy)
            return;
        setBusy(true);
        setNotice(undefined);
        try {
            const payload = adding || account === undefined
                ? { op: 'create', label, appId, appSecret }
                : {
                    op: 'update',
                    accountId: account.id,
                    label,
                    ...(appId.trim().length > 0 ? { appId: appId.trim() } : {}),
                    ...(appSecret.trim().length > 0 ? { appSecret: appSecret.trim() } : {}),
                };
            const res = await api.callAdapter('wx', 'startLogin', JSON.stringify(payload));
            onRoster(res);
            if ((adding || account === undefined) && res.accountId) {
                onSelectAccount(res.accountId);
                setAdding(false);
            }
            setAppSecret('');
            if (res.loggedIn) {
                setNotice('✓ 凭据已保存并连通微信公众平台草稿箱');
            }
            else {
                setNotice('✓ 凭据已保存（暂未连通微信草稿箱，请按下方提示处理）');
            }
        }
        finally {
            setBusy(false);
        }
    }
    async function saveSettings() {
        if (busy || !account)
            return;
        setBusy(true);
        setNotice(undefined);
        try {
            const res = await api.callAdapter('wx', 'startLogin', JSON.stringify({
                op: 'update',
                accountId: account.id,
                settings: {
                    author,
                    contentSourceUrl: sourceUrl,
                    openComment,
                    fansOnlyComment: openComment && fansOnlyComment,
                    defaultArticleTheme,
                    defaultTietuSkin,
                    strictCompliance,
                    customForbiddenWords: customForbidden,
                },
            }));
            onRoster(res);
            setNotice('设置已保存');
        }
        finally {
            setBusy(false);
        }
    }
    async function removeCurrentAccount() {
        if (busy || !account)
            return;
        setBusy(true);
        setNotice(undefined);
        try {
            const res = await api.callAdapter('wx', 'startLogin', JSON.stringify({
                op: 'remove',
                accountId: account.id,
            }));
            onRoster(res);
            if (res.reason === 'has-works') {
                setNotice('该账号下仍有作品，请先删除或转移作品后再移除账号');
            }
            else {
                setNotice('账号已移除');
            }
        }
        finally {
            setBusy(false);
        }
    }
    async function runVerifyStyle() {
        if (!account?.id || !api.verifyStyle || probingStyle)
            return;
        setProbingStyle(true);
        setNotice(undefined);
        try {
            const res = await api.verifyStyle(account.id);
            if (res.certificate)
                setCert(res.certificate);
            setNotice(res.ok ? '已完成微信样式探测并更新证书' : `样式探测未完成（${res.reason ?? 'unknown'}）`);
        }
        finally {
            setProbingStyle(false);
        }
    }
    return (_jsx("div", { className: "dsh-wx-backdrop", "data-wx-settings-drawer": "open", onClick: event => { if (event.target === event.currentTarget)
            onClose(); }, children: _jsxs("aside", { className: "dsh-wx-drawer", role: "dialog", "aria-label": "\u516C\u4F17\u53F7\u8BBE\u7F6E", children: [_jsxs("div", { className: "dsh-wx-drawer-head", children: [_jsxs("span", { children: ["\u2699\uFE0F \u516C\u4F17\u53F7\u8BBE\u7F6E\uFF08", activeName, "\uFF09"] }), _jsx("button", { type: "button", className: "dsh-wx-btn", "data-action": "close-wx-settings", onClick: onClose, children: "\u2715" })] }), _jsxs("div", { className: "dsh-wx-drawer-tabs", role: "tablist", children: [_jsx("button", { type: "button", role: "tab", "aria-selected": tab === 'accounts', onClick: () => setTab('accounts'), children: "\u8D26\u53F7\u4E0E\u51ED\u636E" }), _jsx("button", { type: "button", role: "tab", "aria-selected": tab === 'defaults', onClick: () => setTab('defaults'), children: "\u8349\u7A3F\u4E0E\u6392\u7248\u9ED8\u8BA4" }), _jsx("button", { type: "button", role: "tab", "aria-selected": tab === 'guard', onClick: () => setTab('guard'), children: "\u5199\u4F5C\u4E0E\u5408\u89C4\u89C4\u5219" }), _jsx("button", { type: "button", role: "tab", "aria-selected": tab === 'sources', onClick: () => setTab('sources'), children: "\u7D20\u6750\u6E90\u72B6\u6001" })] }), _jsxs("div", { className: "dsh-wx-drawer-body", children: [notice ? (_jsx("div", { className: "dsh-wx-check-row", "data-wx-settings-notice": "", children: _jsx("span", { children: notice }) })) : null, tab === 'accounts' ? (() => {
                            const conn = describeWxAccountConnection(account, accountOutcome);
                            return (_jsxs("form", { onSubmit: e => { void saveAccountCredentials(e); }, children: [_jsxs("div", { className: `dsh-wx-check-row ${conn.tone === 'ok' ? '' : conn.tone}`, "data-wx-account-state": conn.state, style: { flexDirection: 'column', alignItems: 'stretch', gap: 6 }, children: [_jsx("strong", { style: { fontWeight: 620 }, children: conn.summary }), conn.state === 'whitelist' ? (_jsxs("div", { className: "dsh-wx-ip-box", "data-wx-whitelist-ip-box": "", children: [_jsx("span", { className: "dsh-wx-ip-label", children: "\u9700\u52A0\u5165\u767D\u540D\u5355\u7684 IP\uFF1A" }), conn.ip ? (_jsxs(_Fragment, { children: [_jsx("code", { className: "dsh-wx-ip-code", "data-wx-whitelist-ip": "", children: conn.ip }), _jsxs("div", { style: { display: 'flex', alignItems: 'center', gap: 6, marginLeft: 'auto' }, children: [_jsx("button", { type: "button", className: "dsh-wx-btn", style: { padding: '2px 9px', fontSize: 11.5, flex: 'none' }, "data-action": "copy-whitelist-ip", onClick: () => {
                                                                            void navigator.clipboard?.writeText(conn.ip).then(() => {
                                                                                setCopiedIp(true);
                                                                                setTimeout(() => setCopiedIp(false), 2000);
                                                                            }).catch(() => undefined);
                                                                        }, children: copiedIp ? '已复制 ✓' : '复制 IP' }), _jsx("a", { className: "dsh-wx-btn primary", style: { padding: '2px 9px', fontSize: 11.5, flex: 'none', textDecoration: 'none' }, href: "https://mp.weixin.qq.com/", target: "_blank", rel: "noopener noreferrer", "data-action": "open-wx-mp-admin", children: "\u6253\u5F00\u516C\u4F17\u53F7\u540E\u53F0 \u2197" })] })] })) : (_jsxs(_Fragment, { children: [_jsx("span", { className: "dsh-wx-ip-missing", children: "\u6682\u672A\u83B7\u53D6\u5230\uFF0C\u8BF7\u91CD\u542F dsh \u670D\u52A1\u540E\u70B9\u51FB\u300C\u4FDD\u5B58\u5E76\u6D4B\u8BD5\u8FDE\u901A\u300D" }), _jsx("a", { className: "dsh-wx-btn primary", style: { padding: '2px 9px', fontSize: 11.5, flex: 'none', marginLeft: 'auto', textDecoration: 'none' }, href: "https://mp.weixin.qq.com/", target: "_blank", rel: "noopener noreferrer", "data-action": "open-wx-mp-admin", children: "\u6253\u5F00\u516C\u4F17\u53F7\u540E\u53F0 \u2197" })] }))] })) : null, conn.hint ? (_jsx("span", { style: { fontSize: 12, lineHeight: 1.55, opacity: 0.9 }, children: conn.hint })) : null] }), accounts && accounts.length > 0 && !adding ? (_jsxs("div", { className: "dsh-wx-field", children: [_jsx("label", { children: "\u5DF2\u6DFB\u52A0\u516C\u4F17\u53F7\uFF08\u70B9\u51FB\u5207\u6362\uFF09" }), _jsx("div", { style: { display: 'flex', flexWrap: 'wrap', gap: 6 }, children: accounts.map(item => (_jsxs("button", { type: "button", className: `dsh-wx-theme-btn`, "aria-pressed": item.id === account?.id, onClick: () => onSelectAccount(item.id), children: [item.label, " (", item.workCount, ")"] }, item.id))) })] })) : null, _jsxs("div", { className: "dsh-wx-field", children: [_jsx("label", { htmlFor: "wx-set-label", children: "\u8D26\u53F7\u663E\u793A\u540D\u79F0" }), _jsx("input", { id: "wx-set-label", type: "text", value: label, placeholder: "\u4F8B\u5982\uFF1A\u77E9\u9635\u6548\u7387\u5FD7", onChange: e => setLabel(e.target.value) })] }), _jsxs("div", { className: "dsh-wx-field", children: [_jsxs("label", { htmlFor: "wx-set-appid", children: ["\u516C\u4F17\u53F7 AppID ", account?.appIdMask && !adding ? `（当前 ${account.appIdMask}）` : ''] }), _jsx("input", { id: "wx-set-appid", type: "text", value: appId, placeholder: "wx...", onChange: e => setAppId(e.target.value) })] }), _jsxs("div", { className: "dsh-wx-field", children: [_jsx("label", { htmlFor: "wx-set-secret", children: "\u516C\u4F17\u53F7 AppSecret\uFF08\u4EC5\u5B58\u672C\u673A\u52A0\u5BC6\u6587\u4EF6\uFF0C\u7559\u7A7A\u4FDD\u6301\u4E0D\u53D8\uFF09" }), _jsx("input", { id: "wx-set-secret", type: "password", value: appSecret, placeholder: "\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022", onChange: e => setAppSecret(e.target.value) })] }), _jsxs("div", { style: { display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }, children: [_jsx("button", { type: "submit", className: "dsh-wx-btn primary", disabled: busy, children: adding || account === undefined ? '添加并测试连通' : '保存并测试连通' }), !adding && account !== undefined ? (_jsx("button", { type: "button", className: "dsh-wx-btn", onClick: () => { setAdding(true); setLabel(''); setAppId(''); setAppSecret(''); }, children: "\uFF0B \u65B0\u589E\u8D26\u53F7" })) : null, adding ? (_jsx("button", { type: "button", className: "dsh-wx-btn", onClick: () => setAdding(false), children: "\u53D6\u6D88\u65B0\u589E" })) : null, !adding && account !== undefined ? (_jsx("button", { type: "button", className: "dsh-wx-btn danger", disabled: busy, onClick: () => { void removeCurrentAccount(); }, children: "\u79FB\u9664\u8D26\u53F7" })) : null] })] }));
                        })() : null, tab === 'defaults' ? (_jsxs("div", { children: [_jsxs("div", { className: "dsh-wx-field", children: [_jsx("label", { htmlFor: "wx-def-author", children: "\u9ED8\u8BA4\u4F5C\u8005\uFF08\u226416 \u5B57\uFF09" }), _jsx("input", { id: "wx-def-author", type: "text", value: author, maxLength: 16, onChange: e => setAuthor(e.target.value) })] }), _jsxs("div", { className: "dsh-wx-field", children: [_jsx("label", { htmlFor: "wx-def-url", children: "\u9ED8\u8BA4\u539F\u6587\u94FE\u63A5\uFF08\u53EF\u9009\uFF0Chttp/https\uFF09" }), _jsx("input", { id: "wx-def-url", type: "text", value: sourceUrl, placeholder: "https://...", onChange: e => setSourceUrl(e.target.value) })] }), _jsxs("div", { className: "dsh-wx-field", children: [_jsx("label", { htmlFor: "wx-def-art-tpl", children: "\u6587\u7AE0\u9ED8\u8BA4\u624B\u673A\u6392\u7248\u6A21\u7248" }), _jsx("select", { id: "wx-def-art-tpl", value: defaultArticleTheme, onChange: e => setDefaultArticleTheme(e.target.value), children: ARTICLE_TEMPLATE_IDS.map(id => (_jsxs("option", { value: id, children: [ARTICLE_TEMPLATES[id].name, "\uFF08", ARTICLE_TEMPLATES[id].tagline, "\uFF09"] }, id))) })] }), _jsxs("div", { className: "dsh-wx-field", children: [_jsx("label", { htmlFor: "wx-def-tietu-skin", children: "\u8D34\u56FE\u9ED8\u8BA4\u5361\u7247\u76AE\u80A4\uFF083:4 \u00B7 1080\u00D71440\uFF09" }), _jsx("select", { id: "wx-def-tietu-skin", value: defaultTietuSkin, onChange: e => setDefaultTietuSkin(e.target.value), children: TIETU_SKINS.map(skin => (_jsxs("option", { value: skin.id, children: [skin.name, " \u2014 ", skin.desc] }, skin.id))) })] }), _jsxs("div", { className: "dsh-wx-toggle", children: [_jsx("span", { children: "\u9ED8\u8BA4\u5F00\u542F\u6587\u7AE0/\u8D34\u56FE\u7559\u8A00" }), _jsx("input", { type: "checkbox", checked: openComment, onChange: e => setOpenComment(e.target.checked) })] }), _jsxs("div", { className: "dsh-wx-toggle", children: [_jsx("span", { children: "\u4EC5\u5173\u6CE8\u7C89\u4E1D\u53EF\u7559\u8A00" }), _jsx("input", { type: "checkbox", disabled: !openComment, checked: openComment && fansOnlyComment, onChange: e => setFansOnlyComment(e.target.checked) })] }), _jsx("div", { style: { marginTop: 14 }, children: _jsx("button", { type: "button", className: "dsh-wx-btn primary", disabled: busy || !account, onClick: () => { void saveSettings(); }, children: "\u4FDD\u5B58\u9ED8\u8BA4\u8BBE\u7F6E" }) })] })) : null, tab === 'guard' ? (_jsxs("div", { children: [_jsxs("div", { className: "dsh-wx-check-row", style: { marginBottom: 12, background: '#f2faf5', borderColor: '#c3e2d0', flexDirection: 'column', alignItems: 'stretch', gap: 6 }, children: [_jsxs("div", { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }, children: [_jsxs("strong", { style: { fontSize: 13, color: '#11654f' }, children: ["\uD83E\uDDE9 \u5185\u7F6E\u6280\u80FD\uFF1A", skillState.name, "\uFF08v", skillState.version, "\uFF09"] }), _jsxs("label", { style: { display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 12, cursor: 'pointer', color: '#1b302d' }, children: [_jsx("input", { type: "checkbox", "data-action": "drawer-toggle-wx-skill", checked: skillState.enabled, onChange: e => onToggleSkill?.(e.target.checked) }), _jsx("span", { children: skillState.enabled ? '已启用' : '已关闭' })] })] }), _jsxs("p", { style: { margin: 0, fontSize: 11.5, color: '#4c655e', lineHeight: 1.55 }, children: [skillState.description, " \u521B\u4F5C\u5B8C\u6210\u540E\u9ED8\u8BA4\u76F4\u63A5\u540C\u6B65\u5230\u53F3\u4FA7\u89C6\u56FE\u3002"] })] }), _jsxs("div", { className: "dsh-wx-toggle", children: [_jsx("span", { children: "\u5F3A\u5236\u5F00\u542F\u5E7F\u544A\u6CD5\u6781\u9650\u8BCD\u62E6\u622A\uFF08\u6700/\u7B2C\u4E00/\u9876\u7EA7/100% \u7B49\uFF09" }), _jsx("input", { type: "checkbox", checked: strictCompliance, onChange: e => setStrictCompliance(e.target.checked) })] }), _jsxs("div", { className: "dsh-wx-check-row", style: { marginTop: 10 }, children: [_jsx("span", { children: "\u5BFC\u8BED\u89C4\u8303\uFF1A\u5F00\u5934 80\u2013150 \u5B57\u8BF4\u660E\u89E3\u51B3\u4EC0\u4E48\u95EE\u9898" }), _jsx("span", { className: "dsh-wx-tag ok", children: "\u5DF2\u5185\u7F6E" })] }), _jsxs("div", { className: "dsh-wx-check-row", children: [_jsx("span", { children: "\u624B\u673A\u6BB5\u843D\u89C4\u8303\uFF1A\u5355\u6BB5 40\u2013110 \u5B57\uFF08\u8D85 150 \u5B57\u9884\u8B66\uFF09" }), _jsx("span", { className: "dsh-wx-tag ok", children: "\u5DF2\u5185\u7F6E" })] }), _jsxs("div", { className: "dsh-wx-field", style: { marginTop: 12 }, children: [_jsx("label", { htmlFor: "wx-custom-forbidden", children: "\u5F53\u524D\u8D26\u53F7\u81EA\u5B9A\u4E49\u7981\u7528\u8BCD\uFF08\u9017\u53F7\u6216\u6362\u884C\u5206\u9694\uFF09" }), _jsx("textarea", { id: "wx-custom-forbidden", rows: 3, value: customForbidden, placeholder: "\u4F8B\u5982\uFF1A\u5185\u90E8\u4EE3\u53F7, \u654F\u611F\u54C1\u724C\u540D", onChange: e => setCustomForbidden(e.target.value) })] }), _jsxs("div", { style: { display: 'flex', gap: 8, flexWrap: 'wrap' }, children: [_jsx("button", { type: "button", className: "dsh-wx-btn primary", disabled: busy || !account, onClick: () => { void saveSettings(); }, children: "\u4FDD\u5B58\u5408\u89C4\u89C4\u5219" }), api.verifyStyle && account ? (_jsx("button", { type: "button", className: "dsh-wx-btn", disabled: probingStyle, onClick: () => { void runVerifyStyle(); }, children: probingStyle ? '正在探测样式…' : cert ? '重新探测微信样式兼容' : '执行微信样式探测' })) : null] }), cert ? (_jsxs("p", { style: { fontSize: 12, color: '#586d68', marginTop: 10 }, children: ["\u6700\u8FD1\u6837\u5F0F\u63A2\u6D4B\uFF1A", cert.probedAt, " \u00B7 \u5916\u94FE\u652F\u6301\uFF1A", cert.linksKept ? '支持' : '纯文本降级'] })) : null] })) : null, tab === 'sources' ? (_jsx(SourcesPage, { t: t, api: api, cached: toolCache, onAfterGuide: onClose })) : null] })] }) }));
}
//# sourceMappingURL=wx-settings-drawer.js.map