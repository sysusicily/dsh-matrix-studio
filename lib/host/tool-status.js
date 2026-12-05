/**
 * Detect what material tools this host can use, and remember the last answer.
 *
 * Detection is bounded: a tool that does not answer within the budget is
 * reported as unavailable rather than holding the page. The cached record holds
 * status and time only, never a token or an absolute path.
 */
/** How long one probe may take before it is treated as unavailable. */
export const DETECT_TIMEOUT_MS = 5_000;
function withTimeout(work, timeoutMs, fallback) {
    let timer;
    const timeout = new Promise(resolve => {
        timer = setTimeout(() => { resolve(fallback); }, timeoutMs);
    });
    return Promise.race([work.catch(() => fallback), timeout]).finally(() => {
        if (timer !== undefined)
            clearTimeout(timer);
    });
}
/** Detect every tool once. Each probe is independently bounded. */
export async function detectTools(ports, timeoutMs = DETECT_TIMEOUT_MS) {
    const checkedAt = ports.now?.() ?? new Date().toISOString();
    const [officeKit, lark, tencent, wpsCli, wpsMcp, engine] = await Promise.all([
        withTimeout(ports.hasOffice(), timeoutMs, false),
        withTimeout(ports.has('lark-cli'), timeoutMs, false),
        withTimeout(ports.tencentConnected?.() ?? Promise.resolve(false), timeoutMs, false),
        withTimeout(ports.has('wps365-cli'), timeoutMs, false),
        withTimeout(ports.wpsMcpConfigured(), timeoutMs, false),
        withTimeout(ports.officeEngine?.() ?? Promise.resolve('host'), timeoutMs, 'host'),
    ]);
    const wpsAuth = wpsCli && ports.wpsAuth !== undefined
        ? await withTimeout(ports.wpsAuth(), timeoutMs, 'logged-out')
        : undefined;
    const tencentParser = engine === 'tencent-lke'
        ? await withTimeout(ports.tencentConfigured?.() ?? Promise.resolve(false), timeoutMs, false)
        : false;
    const feishuState = lark
        ? await withTimeout(ports.feishuSignedIn?.() ?? Promise.resolve(true), timeoutMs, true)
            ? 'ready'
            : 'needs-auth'
        : 'not-installed';
    const tools = [
        officeStatus(engine, officeKit, wpsCli, wpsAuth, tencentParser, checkedAt),
        feishuState === 'ready'
            ? { id: 'feishu', state: 'ready', checkedAt }
            : { id: 'feishu', state: feishuState, checkedAt },
        tencent
            ? { id: 'tencent-docs', state: 'ready', checkedAt }
            : { id: 'tencent-docs', state: 'not-installed', checkedAt },
        wpsStatus(wpsCli, wpsMcp, wpsAuth, checkedAt),
    ];
    return { tools, checkedAt };
}
function officeStatus(engine, officeKit, wpsCli, wpsAuth, tencentParser, checkedAt) {
    if (engine === 'wps-cli') {
        if (!wpsCli)
            return { id: 'office', state: 'not-installed', reason: 'no-cli', engine, checkedAt };
        if (wpsAuth === 'ready')
            return { id: 'office', state: 'ready', engine, checkedAt };
        if (wpsAuth === 'no-app')
            return { id: 'office', state: 'needs-auth', reason: 'no-app', engine, checkedAt };
        return { id: 'office', state: 'needs-auth', reason: 'logged-out', engine, checkedAt };
    }
    if (engine === 'tencent-lke') {
        return tencentParser
            ? { id: 'office', state: 'ready', engine, checkedAt }
            : { id: 'office', state: 'needs-auth', reason: 'no-secret', engine, checkedAt };
    }
    return officeKit
        ? { id: 'office', state: 'ready', engine: 'host', checkedAt }
        : { id: 'office', state: 'unavailable', reason: 'no-engine', engine: 'host', checkedAt };
}
function wpsStatus(wpsCli, wpsMcp, wpsAuth, checkedAt) {
    if (wpsCli) {
        if (wpsAuth === undefined || wpsAuth === 'ready')
            return { id: 'wps', state: 'ready', via: 'wps-cli', checkedAt };
        return { id: 'wps', state: 'needs-auth', reason: wpsAuth, via: 'wps-cli', checkedAt };
    }
    if (wpsMcp)
        return { id: 'wps', state: 'ready', via: 'wps-mcp', checkedAt };
    return { id: 'wps', state: 'not-installed', checkedAt };
}
/** Parse a cached report, refusing anything that is not a tool list. */
export function parseToolReport(value) {
    if (value === null || typeof value !== 'object' || Array.isArray(value))
        return undefined;
    const raw = value;
    if (typeof raw.checkedAt !== 'string' || !Array.isArray(raw.tools))
        return undefined;
    const ids = new Set(['office', 'feishu', 'tencent-docs', 'wps']);
    const states = new Set(['ready', 'needs-auth', 'not-installed', 'unavailable']);
    const tools = [];
    for (const item of raw.tools) {
        if (item === null || typeof item !== 'object')
            return undefined;
        const record = item;
        if (typeof record.id !== 'string' || !ids.has(record.id))
            return undefined;
        if (typeof record.state !== 'string' || !states.has(record.state))
            return undefined;
        if (typeof record.checkedAt !== 'string')
            return undefined;
        tools.push({
            id: record.id,
            state: record.state,
            ...(typeof record.reason === 'string' ? { reason: record.reason } : {}),
            ...(record.via === 'wps-cli' || record.via === 'wps-mcp' ? { via: record.via } : {}),
            ...(record.engine === 'host' || record.engine === 'wps-cli' || record.engine === 'tencent-lke' ? { engine: record.engine } : {}),
            checkedAt: record.checkedAt,
        });
    }
    return { tools, checkedAt: raw.checkedAt };
}
//# sourceMappingURL=tool-status.js.map