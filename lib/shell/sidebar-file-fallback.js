/** Decode a host file path from a `dsh-resource://file/session/<sid>/<path>` URI. */
export function parseResourceFilePath(address) {
    const prefix = 'dsh-resource://file/session/';
    if (!address.startsWith(prefix))
        return undefined;
    const rest = address.slice(prefix.length);
    const slash = rest.indexOf('/');
    if (slash < 0)
        return undefined;
    const rawPath = rest.slice(slash + 1);
    if (!rawPath)
        return undefined;
    try {
        const decoded = decodeURIComponent(rawPath);
        return decoded.length > 0 ? decoded : undefined;
    }
    catch {
        return rawPath;
    }
}
export function installSidebarFileFallback(ctx, panelId) {
    const attach = (scopedCtx) => {
        const sidebarRight = scopedCtx.get('sidebarRight', false);
        if (!sidebarRight || typeof sidebarRight.openResource !== 'function')
            return false;
        const original = sidebarRight.openResource.bind(sidebarRight);
        const wrapped = (address, options) => {
            try {
                original(address, options);
                return;
            }
            catch (err) {
                const message = err instanceof Error ? err.message : String(err);
                if (!/no session surface is mounted/i.test(message))
                    throw err;
                const layout = scopedCtx.get('layout', false);
                const activePanel = layout?.panelInfo?.getSnapshot?.()?.activePanelId;
                if (activePanel !== undefined && activePanel !== panelId)
                    throw err;
                const filePath = parseResourceFilePath(address);
                if (!filePath)
                    return;
                const remote = scopedCtx.get('remote', false);
                const opener = remote?.desktopFiles?.open;
                if (typeof opener === 'function') {
                    void opener.call(remote.desktopFiles, { path: filePath }).catch(() => undefined);
                }
            }
        };
        scopedCtx.effect(() => {
            sidebarRight.openResource = wrapped;
            return () => {
                if (sidebarRight.openResource === wrapped) {
                    sidebarRight.openResource = original;
                }
            };
        }, 'dsh-matrix-studio: sidebarRight file-open fallback');
        return true;
    };
    if (!attach(ctx)) {
        ctx.inject(['sidebarRight'], (scopedCtx) => {
            attach(scopedCtx);
        });
    }
}
//# sourceMappingURL=sidebar-file-fallback.js.map