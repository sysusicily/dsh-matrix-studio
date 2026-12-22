import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/**
 * Data board. Figures come from the WeChat adapter.
 * The page does not publish, and it does not show payment.
 */
import { useEffect, useState } from 'react';
function boardInput(accountId, refresh) {
    const body = {};
    if (accountId !== undefined)
        body.accountId = accountId;
    if (refresh)
        body.refresh = true;
    return Object.keys(body).length === 0 ? '' : JSON.stringify(body);
}
export function BoardPage({ t, api, accountId, accountLabel, }) {
    const [report, setReport] = useState(undefined);
    const [failed, setFailed] = useState(false);
    const [busy, setBusy] = useState(false);
    useEffect(() => {
        let cancel = false;
        setBusy(true);
        void api.callAdapter('wx', 'board', boardInput(accountId, false)).then(result => {
            if (cancel)
                return;
            setBusy(false);
            if (result.board === undefined) {
                setFailed(true);
                return;
            }
            setFailed(false);
            setReport(result.board);
        }, () => {
            if (!cancel) {
                setBusy(false);
                setFailed(true);
            }
        });
        return () => { cancel = true; };
    }, [api, accountId]);
    async function refresh() {
        if (busy)
            return;
        setBusy(true);
        setFailed(false);
        try {
            const result = await api.callAdapter('wx', 'board', boardInput(accountId, true));
            if (result.board === undefined) {
                setFailed(true);
                return;
            }
            setReport(result.board);
        }
        catch {
            setFailed(true);
        }
        finally {
            setBusy(false);
        }
    }
    return (_jsxs("section", { className: "dsh-matrix-studio-page", "data-page": "board", children: [_jsxs("div", { className: "dsh-matrix-studio-page-tools", children: [_jsxs("div", { children: [_jsx("p", { className: "dsh-matrix-studio-lead", children: t('boardLead') }), report !== undefined ? _jsx("p", { className: "dsh-matrix-studio-hint", "data-board-range": "", children: t('boardRange', { begin: report.begin, end: report.end }) }) : null] }), _jsx("button", { type: "button", "data-action": "refresh-board", disabled: busy, onClick: () => { void refresh(); }, children: t('boardRefresh') })] }), busy && report === undefined ? _jsx("p", { className: "dsh-matrix-studio-hint", children: t('boardLoading') }) : null, failed ? _jsx("p", { role: "alert", className: "dsh-matrix-studio-alert", children: _jsx("span", { children: t('boardFailed') }) }) : null, report !== undefined ? _jsx(OfficialBoard, { t: t, slice: report.official, accountLabel: accountLabel }) : null, report !== undefined ? _jsx(MiniBoard, { t: t, slice: report.mini }) : null] }));
}
function OfficialBoard({ t, slice, accountLabel }) {
    const net = slice.newUser - slice.cancelUser;
    return (_jsxs("div", { className: "dsh-matrix-studio-section", "data-board": "official", "data-board-status": slice.status, children: [_jsx("h3", { "data-account-label": accountLabel, children: accountLabel ?? t('boardOfficial') }), slice.status !== 'ok' ? _jsx("p", { className: "dsh-matrix-studio-hint", children: sliceReason(t, slice.reason, slice.detail, 'boardOfficialEmpty') }) : null, _jsxs("div", { className: "dsh-matrix-studio-stats", children: [slice.status === 'ok' ? _jsx(Metric, { label: t('boardNewUser'), value: String(slice.newUser), metric: "new-user" }) : null, slice.status === 'ok' ? _jsx(Metric, { label: t('boardCancelUser'), value: String(slice.cancelUser), metric: "cancel-user" }) : null, slice.status === 'ok' ? _jsx(Metric, { label: t('boardNetUser'), value: String(net), metric: "net-user" }) : null, slice.status === 'ok' ? _jsx(Metric, { label: t('boardCumulate'), value: String(slice.cumulateUser), metric: "cumulate-user" }) : null, _jsx(Metric, { label: t('boardDrafts'), value: String(slice.draftCount), metric: "draft-count" })] }), slice.draftIds.length > 0 ? _jsx("p", { className: "dsh-matrix-studio-hint", "data-draft-ids": "", children: slice.draftIds.join(' ') }) : null, slice.status === 'ok' && slice.articles.length > 0 ? (_jsxs("table", { className: "dsh-matrix-studio-table", "data-board-articles": "", children: [_jsx("thead", { children: _jsxs("tr", { children: [_jsx("th", { children: t('boardOfficial') }), _jsx("th", { children: t('boardReadCount') }), _jsx("th", { children: t('boardReadUser') }), _jsx("th", { children: t('boardOri') }), _jsx("th", { children: t('boardShare') }), _jsx("th", { children: t('boardFav') })] }) }), _jsx("tbody", { children: slice.articles.map(article => (_jsxs("tr", { "data-article-title": article.title, children: [_jsx("td", { children: article.title }), _jsx("td", { children: article.readCount }), _jsx("td", { children: article.readUser }), _jsx("td", { children: article.oriReadCount }), _jsx("td", { children: article.shareCount }), _jsx("td", { children: article.favCount })] }, article.title))) })] })) : null, slice.status === 'ok' && slice.articles.length === 0 ? _jsx("p", { className: "dsh-matrix-studio-hint", children: t('boardNoArticles') }) : null] }));
}
function MiniBoard({ t, slice }) {
    return (_jsxs("div", { className: "dsh-matrix-studio-section", "data-board": "mini", "data-board-status": slice.status, children: [_jsx("h3", { children: t('boardMini') }), slice.status !== 'ok' ? _jsx("p", { className: "dsh-matrix-studio-hint", children: sliceReason(t, slice.reason, slice.detail, 'boardMiniEmpty') }) : null, slice.status === 'ok' ? (_jsxs(_Fragment, { children: [_jsxs("div", { className: "dsh-matrix-studio-stats", children: [_jsx(Metric, { label: t('boardSessions'), value: String(slice.sessionCount), metric: "sessions" }), _jsx(Metric, { label: t('boardVisitPv'), value: String(slice.visitPv), metric: "visit-pv" }), _jsx(Metric, { label: t('boardVisitUv'), value: String(slice.visitUv), metric: "visit-uv" }), _jsx(Metric, { label: t('boardVisitNew'), value: String(slice.visitUvNew), metric: "visit-new" }), _jsx(Metric, { label: t('boardStayUv'), value: slice.stayTimeUv.toFixed(1), metric: "stay-uv" }), _jsx(Metric, { label: t('boardStaySession'), value: slice.stayTimeSession.toFixed(1), metric: "stay-session" }), _jsx(Metric, { label: t('boardDepth'), value: slice.visitDepth.toFixed(1), metric: "depth" }), slice.retainNew !== undefined ? _jsx(Metric, { label: t('boardRetainNew'), value: `${slice.retainNew}%`, metric: "retain-new" }) : null, slice.retainActive !== undefined ? _jsx(Metric, { label: t('boardRetainActive'), value: `${slice.retainActive}%`, metric: "retain-active" }) : null] }), _jsx("h3", { children: t('boardPages') }), slice.pages.length > 0 ? (_jsxs("table", { className: "dsh-matrix-studio-table", "data-board-pages": "", children: [_jsx("thead", { children: _jsxs("tr", { children: [_jsx("th", { children: t('boardPagePath') }), _jsx("th", { children: t('boardPagePv') }), _jsx("th", { children: t('boardPageUv') })] }) }), _jsx("tbody", { children: slice.pages.map(page => (_jsxs("tr", { "data-page-path": page.path, children: [_jsx("td", { children: page.path }), _jsx("td", { children: page.pv }), _jsx("td", { children: page.uv })] }, page.path))) })] })) : _jsx("p", { className: "dsh-matrix-studio-hint", children: t('boardNoPages') })] })) : null] }));
}
function Metric({ label, value, metric }) {
    return (_jsxs("article", { className: "dsh-matrix-studio-stat", "data-metric": metric, children: [_jsx("header", { children: _jsx("span", { children: label }) }), _jsx("p", { children: value })] }));
}
function sliceReason(t, reason, detail, emptyKey) {
    switch (reason) {
        case 'unconfigured': return t(emptyKey);
        case 'credentials': return t('probeCredentials');
        case 'permission': return t('boardPermission');
        case 'whitelist': return t('probeWhitelist');
        case 'network': return t('probeNetwork');
        case 'platform': return t('probePlatform', { detail: detail ?? '' });
        default: return t('boardFailed');
    }
}
//# sourceMappingURL=board.js.map