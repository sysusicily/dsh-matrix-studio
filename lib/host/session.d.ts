/**
 * Bind one harness session to a work, and register the patch tool when the host has a registry.
 * This module does not submit a turn and does not call a model.
 */
import type { Context } from '@deepseek-ai/cordis';
/** The subset of `ctx.sessions` this plugin uses. The host owns the transcript. */
export interface HarnessSessions {
    create(id?: string): {
        id: string;
    } | undefined;
    get?(id: string): {
        id: string;
    } | undefined;
}
/** Read the host session service when it is installed. A missing service is not an error. */
export declare function harnessSessions(ctx: Context): HarnessSessions | undefined;
/**
 * Open one harness session and return its id.
 * When the host has no session service, this throws and the caller must not invent an id.
 */
export declare function openSession(ctx: Context): string;
/**
 * The same mint, for a host that no longer offers it.
 *
 * Current hosts create a conversation through the Client Session service and
 * hand the id to the work; the store-side `sessions.create()` shortcut is gone
 * from the store service. This asks for that shortcut when it still exists and
 * answers nothing otherwise, so a work is never refused for want of a session.
 */
export declare function tryOpenSession(ctx: Context): string | undefined;
/**
 * Register 提出块编辑 when a tool registry is already on the context.
 * The handler parses the same object `interpretTurn` parses. Nothing is registered when no registry exists.
 */
export declare function registerPatchTool(ctx: Context): boolean;
//# sourceMappingURL=session.d.ts.map