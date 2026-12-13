/**
 * Bind one harness session to a work, and register the tool the model calls to
 * write back into the document.
 *
 * The tool is registered as a full definition — the host registry validates the
 * shape and rejects a bare `(name, handler)` pair, which is what this plugin
 * used to pass. A host without a registry still parses the same object, and the
 * conversation prompt keeps a fenced fallback for those hosts.
 *
 * This module does not submit a turn and does not call a model.
 */
import type { Context } from '@deepseek-ai/cordis';
import { type HostToolDefinition } from './doc-tool.js';
import type { DocStore } from './doc-store.js';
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
/** The block-patch tool the article channels use. Its answer is plain JSON. */
export declare const PATCH_TOOL_DEFINITION: HostToolDefinition;
/**
 * Register 提出块编辑 and 提出文档编辑 when a tool registry is already on the context.
 *
 * A registry that rejects a definition must not take the host down with it: the
 * plugin still serves the workspace and hand editing, so a failed registration
 * only loses the write-back path and is reported by the return value.
 * @param ctx - host context.
 * @returns true when the document tool is installed.
 */
export declare function registerPatchTool(ctx: Context, docs?: DocStore): boolean;
//# sourceMappingURL=session.d.ts.map