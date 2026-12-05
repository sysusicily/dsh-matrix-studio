import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
/**
 * The Sources page: what material tools this host can use.
 *
 * It belongs to the channel, not to one account, so switching the header
 * account leaves it unchanged. Install and authorize both go to the host's own
 * plugin page; this page only reports state and offers the way there.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { anyCloudReady } from '../shared/tool-status.js';
import { Glyph } from './glyphs.js';
const TOOL_LABEL = {
    office: 'toolOffice',
    feishu: 'toolFeishu',
    'tencent-docs': 'toolTencent',
    wps: 'toolWps',
};
const STATE_TONE = {
    ready: 'ok',
    'needs-auth': 'warn',
    'not-installed': 'bad',
    unavailable: 'off',
};
/**
 * A jump to the host's plugin page, or — when the host offers no such entry —
 * one sentence saying it must be done by hand. A button that does nothing on
 * click is worse than no button.
 */
function HostJump({ t, api, action, label, toolId, }) {
    const open = api.openPlugins;
    if (open === undefined) {
        return (_jsx("span", { className: "matrix-studio-hint", "data-unavailable": action, children: t('toolOpenPluginsManual') }));
    }
    return (_jsx("button", { type: "button", "data-action": action, ...(toolId === undefined ? {} : { 'data-tool-id': toolId }), onClick: () => { open(); }, children: label }));
}
/** One row: state first, action only when something is wrong. */
function ToolRow({ t, tool, action, }) {
    const tone = STATE_TONE[tool.state];
    return (_jsxs("div", { className: "matrix-studio-tool-row", "data-tool": tool.id, "data-state": tool.state, children: [_jsxs("span", { className: "matrix-studio-tool-name", children: [_jsx("span", { className: "matrix-studio-tool-dot", "data-tone": tone, "aria-hidden": "true" }), t(TOOL_LABEL[tool.id])] }), _jsx("span", { className: "matrix-studio-tool-detail", "data-tool-detail": "", children: toolDetail(t, tool) }), _jsx("span", { className: "matrix-studio-tool-action", children: tool.state === 'ready' ? _jsx("span", { className: "matrix-studio-chip", "data-tone": "ok", children: t('toolReady') }) : action })] }));
}
/** One sentence describing the current state, with no technical vocabulary. */
function toolDetail(t, tool) {
    if (tool.state === 'ready') {
        if (tool.id === 'wps')
            return tool.via === 'wps-cli' ? t('toolWpsViaCli') : t('toolWpsViaMcp');
        if (tool.id === 'office')
            return t('toolOfficeReady');
        return t('toolReadyHint');
    }
    if (tool.state === 'needs-auth')
        return t('toolNeedsAuthHint');
    if (tool.state === 'unavailable')
        return t('toolOfficeMissing');
    return t('toolMissingHint');
}
/**
 * The page. It draws the cached report immediately, then rechecks once; a slow
 * host therefore never leaves the page blank.
 */
export function SourcesPage({ t, api, cached }) {
    const [report, setReport] = useState(cached);
    const [checking, setChecking] = useState(cached === undefined);
    const [error, setError] = useState(undefined);
    const checkRef = useRef(api.toolStatus);
    checkRef.current = api.toolStatus;
    const check = useCallback(async () => {
        setChecking(true);
        setError(undefined);
        try {
            setReport(await checkRef.current());
        }
        catch {
            setError(t('toolsCheckFailed'));
        }
        finally {
            setChecking(false);
        }
    }, [t]);
    useEffect(() => {
        void check();
    }, [check]);
    const tools = report?.tools ?? [];
    const byId = new Map(tools.map(tool => [tool.id, tool]));
    return (_jsxs("section", { className: "matrix-studio-page", "data-page": "sources", children: [_jsxs("header", { className: "matrix-studio-page-tools", children: [_jsxs("div", { children: [_jsx("p", { className: "matrix-studio-lead", children: t('sourcesLead') }), _jsx("p", { className: "matrix-studio-hint", children: t('sourcesHint') })] }), _jsx("button", { type: "button", "data-action": "recheck-tools", disabled: checking, onClick: () => { void check(); }, children: checking ? t('toolsChecking') : t('toolsRecheck') })] }), _jsxs("div", { className: "matrix-studio-card", "data-tools": "cloud", children: [_jsx("h3", { children: t('toolsCloudGroup') }), ['feishu', 'tencent-docs', 'wps'].map(id => {
                        const tool = byId.get(id);
                        return tool === undefined ? null : (_jsx(ToolRow, { t: t, tool: tool, action: (_jsxs("span", { className: "matrix-studio-tool-buttons", children: [tool.state === 'needs-auth' ? (_jsx(HostJump, { t: t, api: api, action: "authorize-tool", label: t('toolAuthorize'), toolId: id })) : null, id === 'wps' && tool.state === 'not-installed' ? (_jsxs(_Fragment, { children: [_jsx(HostJump, { t: t, api: api, action: "install-wps-cli", label: t('toolInstallCli') }), _jsx(HostJump, { t: t, api: api, action: "use-wps-mcp", label: t('toolUseMcp') })] })) : null, id !== 'wps' && tool.state === 'not-installed' ? (_jsx(HostJump, { t: t, api: api, action: "install-tool", label: t('toolInstall'), toolId: id })) : null] })) }, id));
                    })] }), _jsxs("div", { className: "matrix-studio-card", "data-tools": "local", children: [_jsx("h3", { children: t('toolsLocalGroup') }), ['office'].map(id => {
                        const tool = byId.get(id);
                        return tool === undefined ? null : _jsx(ToolRow, { t: t, tool: tool }, id);
                    }), _jsxs("div", { className: "matrix-studio-tool-row", "data-tool": "image", "data-state": "ready", children: [_jsxs("span", { className: "matrix-studio-tool-name", children: [_jsx("span", { className: "matrix-studio-tool-dot", "data-tone": "ok", "aria-hidden": "true" }), t('toolImage')] }), _jsx("span", { className: "matrix-studio-tool-detail", children: t('toolImageHint') }), _jsx("span", { className: "matrix-studio-tool-action", children: _jsx("span", { className: "matrix-studio-chip", "data-tone": "ok", children: t('toolReady') }) })] })] }), error !== undefined ? _jsx("p", { role: "alert", className: "matrix-studio-alert", children: _jsx("span", { children: error }) }) : null, report !== undefined ? (_jsx("p", { className: "matrix-studio-hint", "data-tools": "checked-at", children: t('toolsCheckedAt', { time: report.checkedAt }) })) : null] }));
}
/** A compact marker other pages can show when no cloud tool exists. */
export const anyCloudToolReady = anyCloudReady;
export { Glyph };
//# sourceMappingURL=sources.js.map