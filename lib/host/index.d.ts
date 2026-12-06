/**
 * Host plugin. The center panel is not tied to a chat session, so this plugin
 * does not wait on the session services.
 */
import type { Context } from '@deepseek-ai/cordis';
import { StudioRemote } from './remote.js';
export declare const name = "dsh-matrix-studio";
export declare const inject: readonly [];
/**
 * Mount the work remote. A missing profile still lets the plugin activate;
 * the shell then shows its empty state.
 */
export declare function apply(ctx: Context, config?: unknown): StudioRemote;
export default class StudioPlugin {
    static inject: readonly [];
    private readonly remote;
    constructor(ctx: Context, config?: unknown);
}
//# sourceMappingURL=index.d.ts.map