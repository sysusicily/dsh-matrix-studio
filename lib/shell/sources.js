import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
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
/** Build a clear, actionable Agent prompt for installing or authorizing one material tool. */
export function buildToolGuidePrompt(tool, zh = true) {
    if (!zh) {
        switch (tool.id) {
            case 'feishu':
                return tool.state === 'needs-auth'
                    ? 'Please guide me step by step to authorize `lark-cli` for Feishu Docs in deepseek-harness, then verify that Feishu Docs reading is ready.'
                    : 'Please help me install and configure `lark-cli` (Feishu Docs tool) for Matrix Studio in deepseek-harness, guide me through sign-in, and verify it works.';
            case 'tencent-docs':
                return 'Please guide me step by step to install, enable, and authorize the Tencent Docs integration/MCP in deepseek-harness so Matrix Studio can read Tencent Docs directly, then verify the connection.';
            case 'wps':
                return tool.state === 'needs-auth'
                    ? `Please guide me step by step to finish Kingsoft Docs authorization (\`kdocs-cli auth login\`, current reason: ${tool.reason ?? 'auth required'}) and verify \`kdocs-cli auth status\` reports authenticated.`
                    : 'Please help me install and configure Kingsoft Docs support for Matrix Studio (`kdocs-cli` and sign-in via `kdocs-cli auth login`), then verify `kdocs-cli auth status` reports authenticated.';
            case 'office':
                return `Please help me fix local Office document parsing for Matrix Studio (current engine: ${tool.engine ?? 'host'}, state: ${tool.state}, reason: ${tool.reason ?? 'missing'}) and verify Word/Excel/PPT/PDF parsing works.`;
        }
    }
    switch (tool.id) {
        case 'feishu':
            return tool.state === 'needs-auth'
                ? '请一步步引导我完成「飞书文档（lark-cli）」的账号授权登录，并在完成后检测确认矩阵工坊可以直接读取飞书文档。'
                : '请一步步引导我在当前 deepseek-harness 环境中安装并配置「飞书文档（lark-cli）」素材源工具，完成授权登录并验证状态可用。';
        case 'tencent-docs':
            return '请一步步引导我在当前 deepseek-harness 环境中安装、配置并授权「腾讯文档」素材源工具（如腾讯文档 MCP / 插件），完成后帮我验证矩阵工坊已可正常读取腾讯文档。';
        case 'wps':
            return tool.state === 'needs-auth'
                ? `请一步步引导我完成「金山文档（kdocs-cli）」的授权登录（执行 \`kdocs-cli auth login\` 或设置 Token），并用 \`kdocs-cli auth status\` 验证状态可用。`
                : '请一步步引导我在当前 deepseek-harness 环境中安装并配置「金山文档（kdocs-cli）」素材源工具，完成授权登录并用 `kdocs-cli auth status` 验证状态可用。';
        case 'office':
            return `请一步步引导我修复矩阵工坊的「本机 Office 文档解析」能力（当前解析方式：${tool.engine ?? 'host'}，状态：${tool.state}${tool.reason ? `，原因：${tool.reason}` : ''}），确保 Word/Excel/PPT/PDF 都能正常解析。`;
    }
}
/** Build a combined Agent prompt when the user clicks "AI 一键引导配置" for all unready tools. */
export function buildAllToolsGuidePrompt(tools, zh = true) {
    const unready = tools.filter(item => item.state !== 'ready');
    if (unready.length === 1)
        return buildToolGuidePrompt(unready[0], zh);
    const names = unready.map(item => {
        if (!zh)
            return `${item.id} (${item.state})`;
        const label = item.id === 'feishu' ? '飞书文档 (lark-cli)'
            : item.id === 'tencent-docs' ? '腾讯文档 (MCP/插件)'
                : item.id === 'wps' ? '金山文档 (kdocs-cli)'
                    : 'Office 文档解析';
        const st = item.state === 'needs-auth' ? '待授权' : '未安装';
        return `- ${label}：${st}`;
    });
    return zh
        ? `请一步步引导我完成矩阵工坊素材源的安装与授权配置，当前待处理项如下：\n${names.join('\n')}\n\n请先检查当前本机和 deepseek-harness 插件/MCP 状态，再按顺序带我逐项安装、授权并验证可用。`
        : `Please guide me step by step to install and authorize the missing Matrix Studio material sources:\n${names.join('\n')}\n\nInspect the current environment first, then walk me through each item and verify it is ready.`;
}
/**
 * A jump to the host's plugin page, or — when the host offers no such entry —
 * one sentence saying it must be done by hand. A button that does nothing on
 * click is worse than no button.
 */
function HostJump({ t, api, action, label, toolId, }) {
    const open = api.openPlugins;
    if (open === undefined) {
        return (_jsx("span", { className: "dsh-matrix-studio-hint", "data-unavailable": action, children: t('toolOpenPluginsManual') }));
    }
    return (_jsx("button", { type: "button", "data-action": action, ...(toolId === undefined ? {} : { 'data-tool-id': toolId }), onClick: () => { open(); }, children: label }));
}
/** One row: state first, action only when something is wrong. */
function ToolRow({ t, tool, action, }) {
    const tone = STATE_TONE[tool.state];
    return (_jsxs("div", { className: "dsh-matrix-studio-tool-row", "data-tool": tool.id, "data-state": tool.state, children: [_jsxs("span", { className: "dsh-matrix-studio-tool-name", children: [_jsx("span", { className: "dsh-matrix-studio-tool-dot", "data-tone": tone, "aria-hidden": "true" }), t(TOOL_LABEL[tool.id])] }), _jsx("span", { className: "dsh-matrix-studio-tool-detail", "data-tool-detail": "", children: toolDetail(t, tool) }), _jsx("span", { className: "dsh-matrix-studio-tool-action", children: tool.state === 'ready' ? _jsx("span", { className: "dsh-matrix-studio-chip", "data-tone": "ok", children: t('toolReady') }) : action })] }));
}
/** One sentence describing the current state, with no technical vocabulary. */
function toolDetail(t, tool) {
    if (tool.id === 'office')
        return officeDetail(t, tool);
    if (tool.state === 'ready') {
        if (tool.id === 'wps')
            return tool.via === 'wps-cli' ? t('toolWpsViaCli') : t('toolWpsViaMcp');
        return t('toolReadyHint');
    }
    if (tool.state === 'needs-auth') {
        if (tool.id === 'wps' && tool.reason === 'no-app')
            return t('officeWpsNoApp');
        if (tool.id === 'wps' && tool.reason === 'logged-out')
            return t('officeWpsLoggedOut');
        return t('toolNeedsAuthHint');
    }
    if (tool.state === 'unavailable')
        return t('toolOfficeMissing');
    return t('toolMissingHint');
}
function officeDetail(t, tool) {
    if (tool.state === 'ready' && tool.engine === 'wps-cli')
        return t('officeWpsReady');
    if (tool.state === 'ready' && tool.engine === 'tencent-lke')
        return t('officeTencentReady');
    if (tool.state === 'ready')
        return t('toolOfficeReady');
    if (tool.reason === 'no-cli')
        return t('officeWpsMissing');
    if (tool.reason === 'no-app')
        return t('officeWpsNoApp');
    if (tool.reason === 'logged-out')
        return t('officeWpsLoggedOut');
    if (tool.reason === 'no-secret')
        return t('officeTencentNoSecret');
    if (tool.state === 'unavailable')
        return t('toolOfficeMissing');
    return t('toolMissingHint');
}
/**
 * The page. It draws the cached report immediately, then rechecks once; a slow
 * host therefore never leaves the page blank.
 */
export function SourcesPage({ t, api, cached, onAfterGuide }) {
    const [report, setReport] = useState(cached);
    const [checking, setChecking] = useState(cached === undefined);
    const [error, setError] = useState(undefined);
    const [guidingId, setGuidingId] = useState(undefined);
    const [guideError, setGuideError] = useState(undefined);
    const [settings, setSettings] = useState(undefined);
    const [auth, setAuth] = useState(undefined);
    const [secretId, setSecretId] = useState('');
    const [secretKey, setSecretKey] = useState('');
    const [region, setRegion] = useState('ap-guangzhou');
    const [saving, setSaving] = useState(false);
    const [saveError, setSaveError] = useState(false);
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
    useEffect(() => {
        const load = api.officeSettings;
        if (load === undefined)
            return;
        void load().then(next => {
            setSettings(next);
            if (next.region !== undefined)
                setRegion(next.region);
        }).catch(() => undefined);
    }, [api]);
    useEffect(() => {
        const load = api.wpsAuthState;
        if (load === undefined)
            return;
        void load().then(next => {
            if (next.phase !== 'idle')
                setAuth(next);
        }).catch(() => undefined);
    }, [api]);
    useEffect(() => {
        if (auth?.phase !== 'waiting' || api.wpsAuthState === undefined)
            return;
        const timer = setInterval(() => {
            void api.wpsAuthState?.().then(next => {
                setAuth(next);
                if (next.phase === 'success')
                    void check();
            }).catch(() => undefined);
        }, 1_500);
        return () => { clearInterval(timer); };
    }, [auth?.phase, api, check]);
    const tools = report?.tools ?? [];
    const byId = new Map(tools.map(tool => [tool.id, tool]));
    const engine = settings?.engine ?? 'host';
    const isZh = t('toolReady') === '可用';
    const hasAiGuide = api.openGuideChat !== undefined;
    async function launchAiGuide(key, prompt) {
        if (!api.openGuideChat || guidingId !== undefined)
            return;
        setGuidingId(key);
        setGuideError(undefined);
        try {
            const ok = await api.openGuideChat(prompt);
            if (ok) {
                onAfterGuide?.();
            }
            else {
                setGuideError(t('toolAiGuideFailed'));
            }
        }
        catch {
            setGuideError(t('toolAiGuideFailed'));
        }
        finally {
            setGuidingId(undefined);
        }
    }
    function aiGuideButton(tool) {
        if (api.openGuideChat === undefined || tool.state === 'ready')
            return null;
        const busy = guidingId === tool.id;
        const label = busy
            ? t('toolAiGuiding')
            : tool.state === 'needs-auth'
                ? `✨ ${t('toolAiGuideAuth')}`
                : `✨ ${t('toolAiGuideInstall')}`;
        return (_jsx("button", { type: "button", className: "dsh-wx-ai-guide-btn", "data-action": "ai-guide-install", "data-tool-id": tool.id, disabled: guidingId !== undefined, onClick: () => { void launchAiGuide(tool.id, buildToolGuidePrompt(tool, isZh)); }, children: label }));
    }
    async function chooseEngine(next) {
        const saved = await api.setOfficeEngine?.(next);
        if (saved !== undefined)
            setSettings(saved);
        await check();
    }
    async function startAuth(action) {
        const started = await api.beginWpsAuth?.(action);
        if (started !== undefined)
            setAuth(started);
    }
    async function saveSecret(event) {
        event.preventDefault();
        if (api.saveTencentParser === undefined)
            return;
        setSaving(true);
        setSaveError(false);
        try {
            const saved = await api.saveTencentParser({ secretId, secretKey, region });
            setSettings(saved);
            setSecretId('');
            setSecretKey('');
            await check();
        }
        catch {
            setSaveError(true);
        }
        finally {
            setSaving(false);
        }
    }
    function wpsButton(reason) {
        if (api.beginWpsAuth === undefined)
            return null;
        const action = reason === 'no-app' ? 'bind' : 'login';
        return (_jsx("button", { type: "button", "data-action": action === 'bind' ? 'bind-wps' : 'login-wps', onClick: () => { void startAuth(action); }, children: action === 'bind' ? t('officeBind') : t('officeLogin') }));
    }
    return (_jsxs("section", { className: "dsh-matrix-studio-page", "data-page": "sources", children: [_jsxs("header", { className: "dsh-matrix-studio-page-tools", children: [_jsxs("div", { children: [_jsx("p", { className: "dsh-matrix-studio-lead", children: t('sourcesLead') }), _jsx("p", { className: "dsh-matrix-studio-hint", children: t('sourcesHint') })] }), _jsx("div", { className: "dsh-matrix-studio-page-tools-actions", children: _jsx("button", { type: "button", "data-action": "recheck-tools", disabled: checking, onClick: () => { void check(); }, children: checking ? t('toolsChecking') : t('toolsRecheck') }) })] }), guideError !== undefined ? (_jsx("p", { role: "alert", className: "dsh-matrix-studio-alert", children: _jsx("span", { children: guideError }) })) : null, _jsxs("div", { className: "dsh-matrix-studio-card", "data-tools": "cloud", children: [_jsx("h3", { children: t('toolsCloudGroup') }), ['feishu', 'tencent-docs', 'wps'].map(id => {
                        const tool = byId.get(id);
                        const showManualHint = api.openPlugins === undefined && !hasAiGuide;
                        return tool === undefined ? null : (_jsx(ToolRow, { t: t, tool: tool, action: hasAiGuide ? (_jsx("span", { className: "dsh-matrix-studio-tool-buttons", children: aiGuideButton(tool) })) : (_jsxs("span", { className: "dsh-matrix-studio-tool-buttons", children: [tool.state === 'needs-auth' ? (id === 'wps' && (tool.reason === 'no-app' || tool.reason === 'logged-out') && api.beginWpsAuth !== undefined
                                        ? wpsButton(tool.reason)
                                        : (api.openPlugins !== undefined || showManualHint)
                                            ? _jsx(HostJump, { t: t, api: api, action: "authorize-tool", label: t('toolAuthorize'), toolId: id })
                                            : null) : null, id === 'wps' && tool.state === 'not-installed' ? (api.openPlugins === undefined ? (showManualHint ? _jsx(HostJump, { t: t, api: api, action: "install-wps-cli", label: t('toolInstallCli') }) : null) : (_jsxs(_Fragment, { children: [_jsx(HostJump, { t: t, api: api, action: "install-wps-cli", label: t('toolInstallCli') }), _jsx(HostJump, { t: t, api: api, action: "use-wps-mcp", label: t('toolUseMcp') })] }))) : null, id !== 'wps' && tool.state === 'not-installed' && (api.openPlugins !== undefined || showManualHint) ? (_jsx(HostJump, { t: t, api: api, action: "install-tool", label: t('toolInstall'), toolId: id })) : null] })) }, id));
                    })] }), _jsxs("div", { className: "dsh-matrix-studio-card", "data-tools": "local", children: [_jsx("h3", { children: t('toolsLocalGroup') }), api.setOfficeEngine !== undefined ? (_jsxs("label", { className: "dsh-matrix-studio-field", children: [_jsx("span", { children: t('officeEngineLabel') }), _jsxs("select", { "aria-label": t('officeEngineLabel'), "data-field": "office-engine", value: engine, onChange: event => { void chooseEngine(event.target.value); }, children: [_jsx("option", { value: "host", children: t('officeEngineHost') }), _jsx("option", { value: "wps-cli", children: t('officeEngineWps') }), _jsx("option", { value: "tencent-lke", children: t('officeEngineTencent') })] })] })) : null, ['office'].map(id => {
                        const tool = byId.get(id);
                        if (tool === undefined)
                            return null;
                        const login = !hasAiGuide && tool.state === 'needs-auth' && (tool.reason === 'no-app' || tool.reason === 'logged-out')
                            ? wpsButton(tool.reason)
                            : null;
                        const guide = aiGuideButton(tool);
                        const action = login !== null || guide !== null ? (_jsxs("span", { className: "dsh-matrix-studio-tool-buttons", children: [guide, login] })) : undefined;
                        return _jsx(ToolRow, { t: t, tool: tool, ...(action === undefined ? {} : { action }) }, id);
                    }), auth !== undefined && auth.phase !== 'idle' ? (_jsxs("div", { "data-wps-auth": auth.phase, children: [auth.userCode !== undefined ? _jsx("p", { "data-wps-code": "", children: t('officeAuthCode', { code: auth.userCode }) }) : null, auth.verifyUrl !== undefined ? (_jsx("a", { href: auth.verifyUrl, target: "_blank", rel: "noreferrer", children: t('officeOpenAuth') })) : null, auth.phase === 'waiting' ? _jsx("p", { className: "dsh-matrix-studio-hint", children: t('officeAuthWaiting') }) : null, auth.phase === 'success' ? _jsx("p", { className: "dsh-matrix-studio-hint", children: t('officeAuthDone') }) : null, auth.phase === 'failed' ? (_jsx("p", { role: "alert", className: "dsh-matrix-studio-alert", children: _jsx("span", { children: auth.reason === 'expired' ? t('officeAuthExpired') : t('officeAuthFailed') }) })) : null] })) : null, engine === 'tencent-lke' && api.saveTencentParser !== undefined ? (_jsxs("form", { className: "dsh-matrix-studio-fields", "data-office-tencent": "", onSubmit: event => { void saveSecret(event); }, children: [_jsx("p", { className: "dsh-matrix-studio-hint", children: t('officeTencentLead') }), settings?.tencentConfigured === true ? _jsx("p", { className: "dsh-matrix-studio-hint", children: t('officeTencentSaved') }) : null, _jsxs("label", { className: "dsh-matrix-studio-field", children: [_jsx("span", { children: t('officeTencentId') }), _jsx("input", { "aria-label": t('officeTencentId'), "data-field": "tencent-id", value: secretId, autoComplete: "off", onChange: event => { setSecretId(event.target.value); } })] }), _jsxs("label", { className: "dsh-matrix-studio-field", children: [_jsx("span", { children: t('officeTencentKey') }), _jsx("input", { "aria-label": t('officeTencentKey'), "data-field": "tencent-key", type: "password", value: secretKey, autoComplete: "off", onChange: event => { setSecretKey(event.target.value); } })] }), _jsxs("label", { className: "dsh-matrix-studio-field", children: [_jsx("span", { children: t('officeTencentRegion') }), _jsxs("select", { "aria-label": t('officeTencentRegion'), "data-field": "tencent-region", value: region, onChange: event => { setRegion(event.target.value); }, children: [_jsx("option", { value: "ap-guangzhou", children: t('officeRegionGuangzhou') }), _jsx("option", { value: "ap-beijing", children: t('officeRegionBeijing') })] })] }), _jsx("button", { type: "submit", "data-action": "save-tencent", disabled: saving, children: t('officeTencentSave') }), saveError ? _jsx("p", { role: "alert", className: "dsh-matrix-studio-alert", children: _jsx("span", { children: t('officeTencentSaveFailed') }) }) : null] })) : null, _jsxs("div", { className: "dsh-matrix-studio-tool-row", "data-tool": "image", "data-state": "ready", children: [_jsxs("span", { className: "dsh-matrix-studio-tool-name", children: [_jsx("span", { className: "dsh-matrix-studio-tool-dot", "data-tone": "ok", "aria-hidden": "true" }), t('toolImage')] }), _jsx("span", { className: "dsh-matrix-studio-tool-detail", children: t('toolImageHint') }), _jsx("span", { className: "dsh-matrix-studio-tool-action", children: _jsx("span", { className: "dsh-matrix-studio-chip", "data-tone": "ok", children: t('toolReady') }) })] })] }), error !== undefined ? _jsx("p", { role: "alert", className: "dsh-matrix-studio-alert", children: _jsx("span", { children: error }) }) : null, report !== undefined ? (_jsx("p", { className: "dsh-matrix-studio-hint", "data-tools": "checked-at", children: t('toolsCheckedAt', { time: report.checkedAt }) })) : null] }));
}
/** A compact marker other pages can show when no cloud tool exists. */
export const anyCloudToolReady = anyCloudReady;
export { Glyph };
//# sourceMappingURL=sources.js.map