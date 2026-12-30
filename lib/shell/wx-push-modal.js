import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/**
 * Redesigned Preflight Gate modal for pushing or updating WeChat Official Account drafts.
 * Focused strictly on the 4 core content fields: Title, Digest, Body, and Dual-Aspect Cover.
 * Author, original URL, comments, and declaration settings stay in the WeChat MP backend.
 */
import { useEffect, useState } from 'react';
import { extractPlainTextFromHtml, workToWechatHtml } from '../shared/article.js';
import { validateTietu } from '../shared/tietu.js';
import { scanWxCompliance } from '../shared/wx-compliance.js';
import { generateArticleDigest, isStackedDualCover, WX_DIGEST_API_MAX, WX_DIGEST_EDITOR_MAX, } from '../shared/wx-cover.js';
import { wxTypeOf } from '../shared/work.js';
import { describeWxAccountConnection } from './wx-settings-drawer.js';
export const WX_MP_ADMIN_URL = 'https://mp.weixin.qq.com/';
function formatPushError(outcome) {
    switch (outcome.reason) {
        case 'whitelist':
            return `当前 IP${outcome.detail ? `（${outcome.detail}）` : ''}未加入微信公众平台 IP 白名单，请先在公众号后台添加后重试。`;
        case 'credentials':
            return 'AppID 或 AppSecret 校验失败，请在公众号设置中核对凭据。';
        case 'permission':
            return '当前公众号账号缺少草稿箱接口权限。';
        case 'network':
            return '暂未连上微信公众平台接口服务器，请检查网络后重试。';
        case 'cover':
            return '缺少有效封面图，请先生成或上传一张封面图。';
        case 'title-long':
            return '文章标题超出微信 64 字上限，请精简后再推送。';
        case 'digest-long':
            return '文章摘要超出微信限制，请精简后再推送。';
        default:
            return outcome.detail ? `${outcome.reason ?? outcome.status}（${outcome.detail}）` : (outcome.reason ?? outcome.status);
    }
}
export function WxPushModal({ api, work, open, account, accountOutcome, onClose, onUpdatedWork, onOpenSettings, onRoster, onQuickFixCompliance, }) {
    const isTietu = wxTypeOf(work) === 'tietu';
    const hasExistingDraft = Boolean(work.receipt?.draftId);
    const [title, setTitle] = useState(isTietu ? (work.tietu?.shortTitle ?? work.title) : work.title);
    const [digest, setDigest] = useState(work.articleDigest ?? '');
    const [coverPayload, setCoverPayload] = useState(undefined);
    const [generatingCover, setGeneratingCover] = useState(false);
    const [pushing, setPushing] = useState(false);
    const [rechecking, setRechecking] = useState(false);
    const [copiedIp, setCopiedIp] = useState(false);
    const [result, setResult] = useState(undefined);
    useEffect(() => {
        if (!open)
            return;
        const html = isTietu ? '' : workToWechatHtml(work, work.articleThemeId);
        const initialDigest = work.articleDigest && work.articleDigest.trim().length > 0
            ? work.articleDigest
            : (isTietu ? '' : generateArticleDigest(work.title, html));
        setTitle(isTietu ? (work.tietu?.shortTitle ?? work.title) : work.title);
        setDigest(initialDigest);
        setCoverPayload(undefined);
        setResult(undefined);
    }, [open, work.id, work.title, work.articleHtml, work.articleThemeId, work.articleDigest, work.tietu?.shortTitle, isTietu]);
    useEffect(() => {
        if (!open)
            return;
        const onKeyDown = (e) => {
            if (e.key === 'Escape' && !pushing)
                onClose();
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [open, pushing, onClose]);
    if (!open)
        return null;
    const articleHtml = isTietu ? '' : workToWechatHtml(work, work.articleThemeId);
    const plainBody = isTietu ? (work.tietu?.description ?? '') : extractPlainTextFromHtml(articleHtml);
    const bodyChars = [...plainBody].length;
    const bodyExcerpt = plainBody.replaceAll(/\s+/g, ' ').trim();
    const autoDigest = isTietu ? '' : generateArticleDigest(title, articleHtml);
    const titleChars = [...title.trim()].length;
    const digestChars = [...digest].length;
    const compliance = isTietu
        ? scanWxCompliance({
            mode: 'tietu',
            title,
            plainText: work.tietu?.description ?? '',
            ...(accountOutcome?.customForbiddenWords ? { customForbiddenWords: accountOutcome.customForbiddenWords } : {}),
        })
        : scanWxCompliance({
            mode: 'article',
            title,
            html: articleHtml,
            ...(accountOutcome?.customForbiddenWords ? { customForbiddenWords: accountOutcome.customForbiddenWords } : {}),
        });
    const tietuCheck = isTietu && work.tietu ? validateTietu(work.tietu) : undefined;
    const isV2Article = !isTietu && typeof work.articleHtml === 'string';
    const hasStoredCover = coverPayload !== undefined || Boolean(work.coverCrop?.assetPath || work.coverCrop?.dataUrl);
    const coverPreviewUrl = coverPayload
        ? `data:${coverPayload.mime};base64,${coverPayload.base64}`
        : work.coverCrop?.dataUrl;
    const stackedCover = !coverPayload && isStackedDualCover(work.coverCrop);
    const coverReady = isTietu || hasStoredCover || isV2Article;
    const conn = describeWxAccountConnection(account, accountOutcome);
    const accountReady = Boolean(account && conn.connected);
    const strictBlock = (accountOutcome?.strictCompliance ?? true) && compliance.errorCount > 0;
    const hasBody = isTietu ? tietuCheck?.ok === true : articleHtml.trim().length > 0;
    const hasTitle = titleChars > 0;
    const canPush = accountReady && coverReady && !strictBlock && hasBody && (isTietu || hasTitle);
    async function recheckAccount() {
        if (rechecking)
            return;
        setRechecking(true);
        try {
            const payload = account?.id ? JSON.stringify({ accountId: account.id }) : '';
            const res = await api.callAdapter('wx', 'loginStatus', payload);
            onRoster?.(res);
        }
        finally {
            setRechecking(false);
        }
    }
    async function handleGenerateCover() {
        if (!api.generateWxCover || generatingCover)
            return;
        setGeneratingCover(true);
        try {
            const updated = await api.generateWxCover(work.id, digest.trim().slice(0, 36));
            setCoverPayload(undefined);
            onUpdatedWork(updated);
        }
        finally {
            setGeneratingCover(false);
        }
    }
    function onCoverFile(event) {
        const file = event.target.files?.[0];
        if (!file)
            return;
        const reader = new FileReader();
        reader.onload = () => {
            const dataUrl = typeof reader.result === 'string' ? reader.result : '';
            const base64 = dataUrl.includes(',') ? dataUrl.split(',')[1] ?? '' : '';
            if (!base64)
                return;
            const mime = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
            setCoverPayload({ filename: file.name, mime, base64 });
            if (api.saveWxCover) {
                void api.saveWxCover(work.id, file.name, mime, base64).then(updated => {
                    setCoverPayload(undefined);
                    onUpdatedWork(updated);
                }).catch(() => undefined);
            }
        };
        reader.readAsDataURL(file);
    }
    async function executePush(forceNew = false) {
        if (pushing)
            return;
        setPushing(true);
        setResult(undefined);
        try {
            const finalTitle = title.trim();
            const finalDigest = digest.trim().length > 0 ? digest.trim() : autoDigest;
            if (!isTietu && api.saveWxArticle && (finalTitle !== work.title || finalDigest !== (work.articleDigest ?? ''))) {
                const synced = await api.saveWxArticle(work.id, {
                    title: finalTitle,
                    articleDigest: finalDigest,
                });
                onUpdatedWork(synced);
            }
            const payload = {
                workId: work.id,
                accountId: account?.id,
                updateExisting: hasExistingDraft && !forceNew,
                forceNew,
                ...(isTietu ? {} : {
                    digest: finalDigest,
                    ...(work.coverCrop?.ratio235 ? { picCrop235_1: work.coverCrop.ratio235 } : {}),
                    ...(work.coverCrop?.ratio11 ? { picCrop1_1: work.coverCrop.ratio11 } : {}),
                    ...(coverPayload ? { cover: coverPayload } : {}),
                }),
            };
            const outcome = await api.callAdapter('wx', 'deliver', JSON.stringify(payload));
            setResult(outcome);
            if (outcome.work)
                onUpdatedWork(outcome.work);
        }
        finally {
            setPushing(false);
        }
    }
    return (_jsx("div", { className: "dsh-wx-modal-backdrop", "data-wx-push-modal": "open", onClick: e => { if (e.target === e.currentTarget && !pushing)
            onClose(); }, children: _jsxs("div", { className: "dsh-wx-modal dsh-wx-push-modal", role: "dialog", "aria-modal": "true", "aria-label": "\u63A8\u9001\u5230\u516C\u4F17\u53F7\u8349\u7A3F\u7BB1", children: [_jsxs("div", { className: "dsh-wx-push-head", children: [_jsxs("div", { className: "dsh-wx-push-head-left", children: [_jsx("h3", { className: "dsh-wx-push-title", children: hasExistingDraft ? '更新公众号草稿箱' : '推送到公众号草稿箱' }), _jsxs("span", { className: `dsh-wx-push-acct-pill ${accountReady ? 'ok' : conn.tone}`, children: [_jsx("i", { "aria-hidden": "true" }), _jsx("span", { children: account?.label ?? '未绑定账号' }), _jsx("em", { children: accountReady ? (hasExistingDraft ? '原地更新' : '已连通') : conn.shortBadge })] })] }), _jsx("button", { type: "button", className: "dsh-wx-push-close", "aria-label": "\u5173\u95ED", onClick: onClose, children: "\u2715" })] }), _jsxs("div", { className: "dsh-wx-push-body", children: [!accountReady ? (_jsxs("div", { className: `dsh-wx-push-alert ${conn.tone === 'danger' ? 'danger' : 'warn'}`, "data-wx-push-account-alert": "", children: [_jsxs("div", { className: "dsh-wx-push-alert-text", children: [_jsx("strong", { children: conn.summary }), conn.state === 'whitelist' && conn.ip ? (_jsxs("div", { className: "dsh-wx-ip-box", style: { marginTop: 4 }, children: [_jsx("span", { className: "dsh-wx-ip-label", children: "\u9700\u52A0\u5165\u767D\u540D\u5355\u7684 IP\uFF1A" }), _jsx("code", { className: "dsh-wx-ip-code", "data-wx-whitelist-ip": "", children: conn.ip }), _jsx("button", { type: "button", className: "dsh-wx-push-inline-btn", style: { padding: '2px 8px', fontSize: 11 }, onClick: () => {
                                                        void navigator.clipboard?.writeText(conn.ip).then(() => {
                                                            setCopiedIp(true);
                                                            setTimeout(() => setCopiedIp(false), 2000);
                                                        }).catch(() => undefined);
                                                    }, children: copiedIp ? '已复制 ✓' : '复制 IP' })] })) : null, conn.state === 'whitelist' ? (_jsxs("span", { children: ["\u8BF7\u767B\u5F55\u5FAE\u4FE1\u516C\u4F17\u5E73\u53F0 \u2192 \u8BBE\u7F6E\u4E0E\u5F00\u53D1 \u2192 \u57FA\u672C\u914D\u7F6E \u2192 IP \u767D\u540D\u5355\uFF0C\u6DFB\u52A0", conn.ip ? `当前公网 IP（${conn.ip}）` : '本机公网 IP', "\u540E\uFF0C\u70B9\u51FB\u53F3\u4FA7\u300C\u91CD\u65B0\u68C0\u6D4B\u300D\u5373\u53EF\u63A8\u9001\u3002"] })) : conn.hint ? (_jsx("span", { children: conn.hint })) : null] }), _jsx("div", { className: "dsh-wx-push-alert-actions", children: conn.state === 'whitelist' || conn.state === 'permission' ? (_jsxs(_Fragment, { children: [_jsx("a", { className: "dsh-wx-push-inline-btn primary", href: WX_MP_ADMIN_URL, target: "_blank", rel: "noopener noreferrer", "data-action": "open-wx-mp-admin", children: "\u524D\u5F80\u516C\u4F17\u53F7\u8BBE\u7F6E \u2197" }), onRoster ? (_jsx("button", { type: "button", className: "dsh-wx-push-inline-btn", "data-action": "push-recheck-account", disabled: rechecking, onClick: () => { void recheckAccount(); }, children: rechecking ? '检测中…' : '重新检测' })) : null] })) : conn.state === 'network' || conn.state === 'bound' || conn.state === 'platform' ? (_jsxs(_Fragment, { children: [onRoster ? (_jsx("button", { type: "button", className: "dsh-wx-push-inline-btn primary", "data-action": "push-recheck-account", disabled: rechecking, onClick: () => { void recheckAccount(); }, children: rechecking ? '检测中…' : '重新检测' })) : null, _jsx("button", { type: "button", className: "dsh-wx-push-inline-btn", onClick: () => { onClose(); onOpenSettings(); }, children: "\u8D26\u53F7\u8BBE\u7F6E" })] })) : (_jsx("button", { type: "button", className: "dsh-wx-push-inline-btn", onClick: () => { onClose(); onOpenSettings(); }, children: conn.bound ? '核对凭据' : '去绑定凭据' })) })] })) : null, !isTietu ? (_jsxs("div", { className: "dsh-wx-push-grid", children: [_jsxs("div", { className: "dsh-wx-push-col-main", children: [_jsxs("div", { className: "dsh-wx-push-block", children: [_jsxs("div", { className: "dsh-wx-push-block-head", children: [_jsx("label", { htmlFor: "wx-push-title", children: "\u6587\u7AE0\u6807\u9898" }), _jsxs("span", { className: `dsh-wx-push-count ${titleChars === 0 || titleChars > 64 ? 'warn' : ''}`, children: [titleChars, " / 64"] })] }), _jsx("input", { id: "wx-push-title", className: "dsh-wx-push-input", type: "text", maxLength: 64, placeholder: "\u8BF7\u8F93\u5165\u6587\u7AE0\u6807\u9898\uFF08\u226464 \u5B57\uFF09", value: title, onChange: e => setTitle(e.target.value) })] }), _jsxs("div", { className: "dsh-wx-push-block", children: [_jsxs("div", { className: "dsh-wx-push-block-head", children: [_jsx("label", { htmlFor: "wx-push-digest", children: "\u6587\u7AE0\u6458\u8981" }), _jsxs("div", { className: "dsh-wx-push-head-tools", children: [_jsxs("span", { className: `dsh-wx-push-count ${digestChars > WX_DIGEST_API_MAX ? 'warn' : ''}`, children: [digestChars, " / ", WX_DIGEST_EDITOR_MAX] }), _jsx("button", { type: "button", className: "dsh-wx-push-link-btn", "data-action": "modal-generate-digest", onClick: () => setDigest(autoDigest), children: "\u91CD\u65B0\u751F\u6210" })] })] }), _jsx("textarea", { id: "wx-push-digest", className: "dsh-wx-push-textarea", rows: 3, value: digest, maxLength: WX_DIGEST_EDITOR_MAX, placeholder: autoDigest || '自动根据正文提炼摘要…', onChange: e => setDigest([...e.target.value].slice(0, WX_DIGEST_EDITOR_MAX).join('')) }), digestChars > WX_DIGEST_API_MAX ? (_jsxs("div", { className: "dsh-wx-push-subhint warn", children: ["\u5FAE\u4FE1\u8349\u7A3F\u7BB1\u63A5\u53E3\u9650\u5236\u6458\u8981 \u2264 ", WX_DIGEST_API_MAX, " \u5B57\uFF0C\u63A8\u9001\u65F6\u5C06\u81EA\u52A8\u7CBE\u7B80\u3002"] })) : null] }), _jsxs("div", { className: "dsh-wx-push-body-card", children: [_jsxs("div", { className: "dsh-wx-push-body-card-head", children: [_jsxs("div", { className: "dsh-wx-push-body-meta", children: [_jsx("strong", { children: "\u6587\u7AE0\u6B63\u6587" }), _jsx("span", { children: bodyChars > 0 ? `${bodyChars} 字` : '内容为空' })] }), compliance.errorCount > 0 ? (_jsxs("div", { className: "dsh-wx-push-head-tools", children: [_jsxs("span", { className: "dsh-wx-push-badge danger", children: [compliance.errorCount, " \u5904\u6781\u9650\u8BCD"] }), onQuickFixCompliance ? (_jsx("button", { type: "button", className: "dsh-wx-push-fix-btn", onClick: onQuickFixCompliance, children: "\u4E00\u952E\u4FEE\u590D" })) : null] })) : (_jsx("span", { className: `dsh-wx-push-badge ${bodyChars > 0 ? 'ok' : 'warn'}`, children: bodyChars > 0 ? '✓ 合规通过' : '请先填写正文' }))] }), _jsx("p", { className: "dsh-wx-push-body-excerpt", children: bodyExcerpt || '正文内容为空，请返回画布生成或输入文章后再推送。' })] })] }), _jsx("div", { className: "dsh-wx-push-col-cover", children: _jsxs("div", { className: "dsh-wx-push-cover-card", children: [_jsxs("div", { className: "dsh-wx-push-block-head", children: [_jsx("span", { className: "dsh-wx-push-label", children: "\u5C01\u9762\u56FE" }), _jsxs("div", { className: "dsh-wx-push-head-tools", children: [api.generateWxCover ? (_jsx("button", { type: "button", className: "dsh-wx-push-link-btn", "data-action": "modal-generate-cover", disabled: generatingCover || (!hasTitle && bodyChars === 0), onClick: () => { void handleGenerateCover(); }, children: generatingCover ? '生成中…' : hasStoredCover ? '重新生成' : '生成封面' })) : null, _jsxs("label", { className: "dsh-wx-push-link-btn", children: [hasStoredCover ? '更换' : '上传', _jsx("input", { type: "file", accept: "image/jpeg,image/png", style: { display: 'none' }, onChange: onCoverFile })] })] })] }), coverPreviewUrl ? (_jsxs("div", { className: "dsh-wx-push-cover-stack", "data-wx-cover-dual-preview": "", "data-stacked-cover": stackedCover ? 'true' : 'false', children: [_jsxs("div", { className: "dsh-wx-push-preview-item", children: [_jsx("div", { className: "dsh-wx-push-thumb wide", children: _jsx("img", { src: coverPreviewUrl, alt: "\u6A2A\u56FE\u5C01\u9762\u9884\u89C8 2.35:1" }) }), _jsx("span", { className: "dsh-wx-push-caption", children: "2.35:1 \u00B7 \u6D88\u606F\u5217\u8868 / \u770B\u4E00\u770B / \u4E3B\u9875" })] }), _jsxs("div", { className: "dsh-wx-push-forward-card", children: [_jsxs("div", { className: "dsh-wx-push-forward-info", children: [_jsx("strong", { className: "dsh-wx-push-forward-title", children: title.trim() || '公众号文章标题' }), _jsx("span", { className: "dsh-wx-push-caption", children: "1:1 \u00B7 \u8F6C\u53D1\u5361\u7247" })] }), _jsx("div", { className: "dsh-wx-push-thumb square", children: _jsx("img", { src: coverPreviewUrl, alt: "\u65B9\u56FE\u5C01\u9762\u9884\u89C8 1:1" }) })] })] })) : (_jsxs("div", { className: "dsh-wx-push-cover-empty", children: [_jsx("strong", { children: "\u5C1A\u672A\u751F\u6210\u5C01\u9762\u56FE" }), _jsx("span", { children: "\u70B9\u51FB\u4E0A\u65B9\u300C\u751F\u6210\u5C01\u9762\u300D\u53EF\u7ACB\u5373\u9884\u89C8\uFF0C\u63A8\u9001\u65F6\u4E5F\u4F1A\u81EA\u52A8\u751F\u6210\u4E0A 2.35:1 + \u4E0B 1:1 \u53CC\u56FE\u62FC\u63A5\u5C01\u9762\u3002" })] }))] }) })] })) : (_jsx("div", { className: "dsh-wx-push-tietu", children: _jsxs("div", { className: "dsh-wx-push-body-card", children: [_jsxs("div", { className: "dsh-wx-push-body-card-head", children: [_jsxs("div", { className: "dsh-wx-push-body-meta", children: [_jsx("strong", { children: "\u8D34\u56FE\u6807\u9898\u4E0E\u914D\u6587" }), _jsxs("span", { children: [tietuCheck?.titleChars ?? 0, "/20 \u5B57 \u00B7 ", tietuCheck?.cardCount ?? 0, " \u5F20\u56FE\u7247"] })] }), _jsx("span", { className: `dsh-wx-push-badge ${tietuCheck?.ok && compliance.errorCount === 0 ? 'ok' : 'danger'}`, children: compliance.errorCount > 0
                                                    ? `${compliance.errorCount} 处极限词`
                                                    : tietuCheck?.ok
                                                        ? '✓ 校验通过'
                                                        : '待完善' })] }), _jsx("p", { className: "dsh-wx-push-tietu-title", children: title.trim() || '未填写贴图标题' }), _jsx("p", { className: "dsh-wx-push-body-excerpt", children: bodyExcerpt || '暂无配文说明' })] }) })), result ? (result.status === 'ready' ? (_jsx("div", { className: "dsh-wx-push-result ok", "data-wx-push-result": "ok", children: _jsxs("span", { children: ["\u2713 ", hasExistingDraft ? '已原地更新微信草稿箱' : '已成功推送至微信草稿箱', result.work?.receipt?.draftId ? (_jsxs(_Fragment, { children: [" \u00B7 \u8349\u7A3F ID: ", _jsx("code", { children: result.work.receipt.draftId })] })) : null] }) })) : result.reason === 'draft-missing' ? (_jsxs("div", { className: "dsh-wx-push-result warn", "data-wx-push-result": "draft-missing", children: [_jsx("span", { children: "\u539F\u8349\u7A3F\u5728\u5FAE\u4FE1\u516C\u4F17\u5E73\u53F0\u540E\u53F0\u53EF\u80FD\u5DF2\u88AB\u5220\u9664\uFF0C\u65E0\u6CD5\u539F\u5730\u66F4\u65B0\u3002" }), _jsx("button", { type: "button", className: "dsh-wx-btn primary", disabled: pushing, onClick: () => { void executePush(true); }, children: "\u91CD\u65B0\u521B\u5EFA\u8349\u7A3F" })] })) : (_jsx("div", { className: "dsh-wx-push-result danger", "data-wx-push-result": "error", children: _jsxs("span", { children: ["\u63A8\u9001\u5931\u8D25\uFF1A", formatPushError(result)] }) }))) : null] }), _jsxs("div", { className: "dsh-wx-modal-foot dsh-wx-push-foot", children: [_jsx("span", { className: "dsh-wx-push-foot-note", children: "\u4F5C\u8005\u3001\u539F\u6587\u94FE\u63A5\u3001\u7559\u8A00\u4E0E\u539F\u521B\u58F0\u660E\u7B49\u8BBE\u7F6E\uFF0C\u8BF7\u63A8\u9001\u540E\u5728\u516C\u4F17\u53F7\u8349\u7A3F\u7BB1\u540E\u53F0\u8C03\u6574" }), _jsxs("div", { className: "dsh-wx-push-foot-actions", children: [_jsx("button", { type: "button", className: "dsh-wx-btn", onClick: onClose, children: "\u53D6\u6D88" }), _jsx("button", { type: "button", className: "dsh-wx-btn push", "data-action": "confirm-wx-push", disabled: pushing || !canPush, onClick: () => { void executePush(false); }, children: pushing ? '正在推送…' : hasExistingDraft ? '确认更新草稿' : '确认推送到草稿箱' })] })] })] }) }));
}
//# sourceMappingURL=wx-push-modal.js.map