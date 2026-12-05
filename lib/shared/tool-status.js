/** True when at least one cloud document provider can fetch right now. */
export function anyCloudReady(report) {
    if (report === undefined)
        return false;
    return report.tools.some(tool => tool.id !== 'office' && tool.state === 'ready');
}
/** The report a page shows before the first check completes. */
export function emptyReport(checkedAt = '') {
    return {
        tools: [
            { id: 'office', state: 'unavailable', reason: 'unchecked', checkedAt },
            { id: 'feishu', state: 'not-installed', reason: 'unchecked', checkedAt },
            { id: 'tencent-docs', state: 'not-installed', reason: 'unchecked', checkedAt },
            { id: 'wps', state: 'not-installed', reason: 'unchecked', checkedAt },
        ],
        checkedAt,
    };
}
//# sourceMappingURL=tool-status.js.map