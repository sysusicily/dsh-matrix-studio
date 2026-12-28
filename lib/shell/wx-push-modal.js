import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/**
 * Unified Preflight Gate modal for pushing or updating WeChat Official Account drafts.
 * - First push -> `POST /cgi-bin/draft/add`
 * - Subsequent pushes -> `POST /cgi-bin/draft/update` (in-place update)
 * - Deleted remote draft (`draft-missing`) -> offers one-click recreate via `draft/add` (`forceNew: true`)
 */
import { useEffect, useState } from 'react';
import { extractDigestFromHtml, workToWechatHtml } from '../shared/article.js';
import { validateTietu } from '../shared/tietu.js';
import { scanWxCompliance } from '../shared/wx-compliance.js';
import { wxTypeOf } from '../shared/work.js';
export function WxPushModal({ api, work, open, account, accountOutcome, onClose, onUpdatedWork, onOpenSettings, onQuickFixCompliance, }) {
    const isTietu = wxTypeOf(work) === 'tietu';
    const hasExistingDraft = Boolean(work.receipt?.draftId);
    const [author, setAuthor] = useState(accountOutcome?.draftAuthor ?? '');
    const [digest, setDigest] = useState(work.articleDigest ?? '');
    const [sourceUrl, setSourceUrl] = useState(accountOutcome?.draftSourceUrl ?? '');
    const [openComment, setOpenComment] = useState(isTietu ? (work.tietu?.settings?.openComment ?? accountOutcome?.openComment ?? true) : (accountOutcome?.openComment ?? true));
    const [fansOnlyComment, setFansOnlyComment] = useState(isTietu ? (work.tietu?.settings?.fansOnlyComment ?? accountOutcome?.fansOnlyComment ?? false) : (accountOutcome?.fansOnlyComment ?? false));
    const [coverPayload, setCoverPayload] = useState(undefined);
    const [pushing, setPushing] = useState(false);
    const [result, setResult] = useState(undefined);
    useEffect(() => {
        if (!open)
            return;
        setAuthor(accountOutcome?.draftAuthor ?? '');
        setDigest(work.articleDigest ?? '');
        setSourceUrl(accountOutcome?.draftSourceUrl ?? '');
        setOpenComment(isTietu
            ? (work.tietu?.settings?.openComment ?? accountOutcome?.openComment ?? true)
            : (accountOutcome?.openComment ?? true));
        setFansOnlyComment(isTietu
            ? (work.tietu?.settings?.fansOnlyComment ?? accountOutcome?.fansOnlyComment ?? false)
            : (accountOutcome?.fansOnlyComment ?? false));
        setCoverPayload(undefined);
        setResult(undefined);
    }, [open, work.id, work.articleDigest, work.tietu?.settings?.openComment, work.tietu?.settings?.fansOnlyComment, account?.id, accountOutcome, isTietu]);
    if (!open)
        return null;
    const articleHtml = isTietu ? '' : workToWechatHtml(work, work.articleThemeId);
    const compliance = isTietu
        ? scanWxCompliance({
            mode: 'tietu',
            title: work.tietu?.shortTitle ?? work.title,
            plainText: work.tietu?.description ?? '',
            ...(accountOutcome?.customForbiddenWords ? { customForbiddenWords: accountOutcome.customForbiddenWords } : {}),
        })
        : scanWxCompliance({
            mode: 'article',
            title: work.title,
            html: articleHtml,
            ...(accountOutcome?.customForbiddenWords ? { customForbiddenWords: accountOutcome.customForbiddenWords } : {}),
        });
    const tietuCheck = isTietu && work.tietu ? validateTietu(work.tietu) : undefined;
    const coverReady = isTietu || coverPayload !== undefined || Boolean(work.coverCrop?.assetPath || work.coverCrop?.dataUrl);
    const accountReady = Boolean(account && accountOutcome?.loggedIn);
    const strictBlock = (accountOutcome?.strictCompliance ?? true) && compliance.errorCount > 0;
    const canPush = accountReady && coverReady && !strictBlock && (isTietu ? tietuCheck?.ok === true : articleHtml.trim().length > 0);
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
                void api.saveWxCover(work.id, file.name, mime, base64).then(onUpdatedWork).catch(() => undefined);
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
            const payload = {
                workId: work.id,
                accountId: account?.id,
                updateExisting: hasExistingDraft && !forceNew,
                forceNew,
                openComment,
                fansOnlyComment: openComment && fansOnlyComment,
                ...(isTietu ? {} : {
                    author,
                    digest: digest.trim().length > 0 ? digest.trim() : extractDigestFromHtml(articleHtml),
                    contentSourceUrl: sourceUrl,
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
    const endpointLabel = hasExistingDraft
        ? `draft/update · article_type: "${isTietu ? 'newspic' : 'news'}"`
        : `draft/add · article_type: "${isTietu ? 'newspic' : 'news'}"`;
    return (_jsx("div", { className: "dsh-wx-modal-backdrop", "data-wx-push-modal": "open", onClick: e => { if (e.target === e.currentTarget)
            onClose(); }, children: _jsxs("div", { className: "dsh-wx-modal", role: "dialog", "aria-label": "\u63A8\u9001\u5230\u516C\u4F17\u53F7\u8349\u7A3F\u7BB1", children: [_jsxs("div", { className: "dsh-wx-modal-head", children: [_jsx("span", { children: hasExistingDraft ? '🚀 更新公众号草稿箱' : '🚀 推送到公众号草稿箱' }), _jsx("button", { type: "button", className: "dsh-wx-btn", onClick: onClose, children: "\u2715" })] }), _jsxs("div", { className: "dsh-wx-modal-body", children: [_jsxs("p", { style: { margin: '0 0 12px', fontSize: 12.5, color: '#586d68' }, children: ["\u76EE\u6807\u8D26\u53F7\uFF1A", _jsx("strong", { style: { color: '#1b302d' }, children: account?.label ?? '未绑定' }), " \u00B7 \u63A5\u53E3\uFF1A", _jsx("code", { children: endpointLabel })] }), _jsxs("div", { className: `dsh-wx-check-row ${accountReady ? '' : 'warn'}`, children: [_jsx("span", { children: "1. \u516C\u4F17\u53F7\u51ED\u636E\u4E0E\u8349\u7A3F\u7BB1\u8FDE\u901A\u6027" }), accountReady ? (_jsx("span", { className: "dsh-wx-tag ok", children: hasExistingDraft ? '✓ 原地更新' : '✓ 已连通' })) : (_jsx("button", { type: "button", className: "dsh-wx-btn", onClick: () => { onClose(); onOpenSettings(); }, children: "\u53BB\u7ED1\u5B9A\u51ED\u636E" }))] }), _jsxs("div", { className: `dsh-wx-check-row ${compliance.errorCount > 0 ? 'danger' : compliance.warnCount > 0 ? 'warn' : ''}`, children: [_jsxs("span", { children: ["2. \u5E7F\u544A\u6CD5\u6781\u9650\u8BCD\u4E0E\u5185\u5BB9\u89C4\u8303\u4F53\u68C0", compliance.errorCount > 0 ? `（${compliance.errorCount} 处严禁词）` : compliance.warnCount > 0 ? `（${compliance.warnCount} 条建议）` : ''] }), compliance.errorCount > 0 && onQuickFixCompliance ? (_jsx("button", { type: "button", className: "dsh-wx-btn danger", onClick: onQuickFixCompliance, children: "\u4E00\u952E\u5BA2\u89C2\u5316\u66FF\u6362" })) : (_jsx("span", { className: `dsh-wx-tag ${compliance.errorCount > 0 ? 'danger' : 'ok'}`, children: compliance.errorCount > 0 ? '✕ 需修正' : '✓ 通过' }))] }), isTietu ? (_jsxs("div", { className: `dsh-wx-check-row ${tietuCheck?.ok ? '' : 'danger'}`, children: [_jsxs("span", { children: ["3. \u8D34\u56FE\u6807\u9898\u4E0E\u56FE\u7247\u5E8F\u5217\uFF08", tietuCheck?.titleChars ?? 0, "/20 \u5B57 \u00B7 ", tietuCheck?.cardCount ?? 0, "/20 \u5F20\uFF09"] }), _jsx("span", { className: `dsh-wx-tag ${tietuCheck?.ok ? 'ok' : 'danger'}`, children: tietuCheck?.ok ? '✓ 哈希去重就绪' : `✕ ${tietuCheck?.errors.join(', ')}` })] })) : (_jsxs("div", { className: `dsh-wx-check-row ${coverReady ? '' : 'warn'}`, children: [_jsx("span", { children: "3. \u6587\u7AE0\u5C01\u9762\u56FE\uFF08JPG/PNG \u22642MB\uFF09" }), coverReady ? (_jsx("span", { className: "dsh-wx-tag ok", children: "\u2713 \u5DF2\u5C31\u7EEA" })) : (_jsxs("label", { className: "dsh-wx-btn", style: { margin: 0 }, children: ["\u9009\u62E9\u5C01\u9762\u56FE", _jsx("input", { type: "file", accept: "image/jpeg,image/png", style: { display: 'none' }, onChange: onCoverFile })] }))] })), !isTietu ? (_jsxs("div", { style: { marginTop: 10 }, children: [_jsxs("div", { className: "dsh-wx-field", children: [_jsx("label", { htmlFor: "wx-push-author", children: "\u4F5C\u8005\uFF08\u226416 \u5B57\uFF09" }), _jsx("input", { id: "wx-push-author", type: "text", value: author, maxLength: 16, onChange: e => setAuthor(e.target.value) })] }), _jsxs("div", { className: "dsh-wx-field", children: [_jsx("label", { htmlFor: "wx-push-digest", children: "\u6587\u7AE0\u6458\u8981\uFF08\u2264120 \u5B57\uFF0C\u7559\u7A7A\u81EA\u52A8\u63D0\u53D6\u5BFC\u8BED\uFF09" }), _jsx("input", { id: "wx-push-digest", type: "text", value: digest, maxLength: 120, placeholder: extractDigestFromHtml(articleHtml), onChange: e => setDigest(e.target.value) })] }), _jsxs("div", { className: "dsh-wx-field", children: [_jsx("label", { htmlFor: "wx-push-url", children: "\u539F\u6587\u94FE\u63A5\uFF08\u53EF\u9009\uFF09" }), _jsx("input", { id: "wx-push-url", type: "text", value: sourceUrl, placeholder: "https://...", onChange: e => setSourceUrl(e.target.value) })] })] })) : null, _jsxs("div", { className: "dsh-wx-toggle", children: [_jsx("span", { children: "\u5F00\u542F\u7559\u8A00" }), _jsx("input", { type: "checkbox", checked: openComment, onChange: e => setOpenComment(e.target.checked) })] }), _jsxs("div", { className: "dsh-wx-toggle", children: [_jsx("span", { children: "\u4EC5\u5173\u6CE8\u7C89\u4E1D\u53EF\u7559\u8A00" }), _jsx("input", { type: "checkbox", disabled: !openComment, checked: openComment && fansOnlyComment, onChange: e => setFansOnlyComment(e.target.checked) })] }), result ? (result.status === 'ready' ? (_jsx("div", { className: "dsh-wx-check-row", "data-wx-push-result": "ok", style: { marginTop: 12, background: '#e7f8ef', borderColor: '#a9e5c5' }, children: _jsxs("span", { children: ["\u2713 ", hasExistingDraft ? '已原地更新微信草稿箱（draft/update）' : '已成功推送至微信草稿箱（draft/add）', " \u00B7 Media ID: ", _jsx("code", { children: result.work?.receipt?.draftId })] }) })) : result.reason === 'draft-missing' ? (_jsxs("div", { className: "dsh-wx-check-row warn", "data-wx-push-result": "draft-missing", style: { marginTop: 12 }, children: [_jsx("span", { children: "\u539F\u8349\u7A3F\u5728\u5FAE\u4FE1\u516C\u4F17\u5E73\u53F0\u540E\u53F0\u53EF\u80FD\u5DF2\u88AB\u5220\u9664\uFF0C\u65E0\u6CD5\u539F\u5730\u66F4\u65B0\u3002" }), _jsx("button", { type: "button", className: "dsh-wx-btn primary", disabled: pushing, onClick: () => { void executePush(true); }, children: "\u91CD\u65B0\u521B\u5EFA\u8349\u7A3F" })] })) : (_jsx("div", { className: "dsh-wx-check-row danger", "data-wx-push-result": "error", style: { marginTop: 12 }, children: _jsxs("span", { children: ["\u63A8\u9001\u5931\u8D25\uFF1A", result.reason ?? result.status, result.detail ? `（${result.detail}）` : ''] }) }))) : null] }), _jsxs("div", { className: "dsh-wx-modal-foot", children: [_jsx("button", { type: "button", className: "dsh-wx-btn", onClick: onClose, children: "\u5173\u95ED" }), _jsx("button", { type: "button", className: "dsh-wx-btn push", "data-action": "confirm-wx-push", disabled: pushing || !canPush, onClick: () => { void executePush(false); }, children: pushing ? '正在同步到微信草稿箱…' : hasExistingDraft ? '确认更新原草稿' : '确认推送到草稿箱' })] })] }) }));
}
//# sourceMappingURL=wx-push-modal.js.map