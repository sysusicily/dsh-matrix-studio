/**
 * Web client for the browser host and the Desktop shell.
 * One left-sidebar row opens the studio in the centre column. The panel is not
 * bound to a chat session, so it still mounts when no session is selected.
 */
import type { Context } from '@deepseek-ai/cordis';
import type { WorkList } from '../shared/work.js';
import './slots.js';
export declare const PANEL_ID = "dsh-matrix-studio";
/**
 * Cordis services this plugin waits for before `apply`.
 * `remote.studio` is not in this list: `apply` mounts it, then a child context injects it.
 */
export declare const inject: readonly ['slots', 'locale', 'remote'];
/**
 * Register the sidebar row and the centre panel.
 * @param ctx - browser plugin context.
 */
export declare function apply(ctx: Context): Promise<void>;
export type { WorkList };
//# sourceMappingURL=index.d.ts.map