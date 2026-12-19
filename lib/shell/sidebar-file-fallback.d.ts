/**
 * Fallback file-open bridge for embedded chats inside the Matrix Studio panel.
 *
 * When a plugin panel (`dsh-matrix-studio`) is active in the centre column,
 * `ui-sidebar-right` unmounts its session surface (`activePanelId !== null`).
 * Clicking a file card or file mention in the embedded conversation then calls
 * `sidebarRight.openResource("dsh-resource://file/session/<id>/<path>")` which
 * throws `sidebarRight: no session surface is mounted`.
 *
 * This bridge intercepts ONLY that exact error while Matrix Studio is active
 * and opens the file via the host's native `desktopFiles.open({ path })` RPC
 * (WPS / Word / default desktop app), restoring the original method on unload.
 */
import type { Context } from '@deepseek-ai/cordis';
/** Decode a host file path from a `dsh-resource://file/session/<sid>/<path>` URI. */
export declare function parseResourceFilePath(address: string): string | undefined;
export declare function installSidebarFileFallback(ctx: Context, panelId: string): void;
//# sourceMappingURL=sidebar-file-fallback.d.ts.map