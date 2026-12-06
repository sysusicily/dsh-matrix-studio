import { PATCH_TOOL_NAME } from '../shared/patch.js';
import { assertSessionId, WorkStoreError } from '../shared/work.js';
import { turnFromPayload } from './turn.js';
const REGISTRY_NAMES = ['tools', 'toolRegistry', 'agentTools'];
/** Read the host session service when it is installed. A missing service is not an error. */
export function harnessSessions(ctx) {
    const candidate = ctx.get('sessions', false);
    if (candidate === null || typeof candidate !== 'object')
        return undefined;
    if (typeof candidate.create !== 'function')
        return undefined;
    return candidate;
}
/**
 * Open one harness session and return its id.
 * When the host has no session service, this throws and the caller must not invent an id.
 */
export function openSession(ctx) {
    const sessions = harnessSessions(ctx);
    if (sessions === undefined)
        throw new WorkStoreError('no-session');
    try {
        return assertSessionId(sessions.create()?.id ?? '');
    }
    catch {
        throw new WorkStoreError('no-session');
    }
}
/**
 * The same mint, for a host that no longer offers it.
 *
 * Current hosts create a conversation through the Client Session service and
 * hand the id to the work; the store-side `sessions.create()` shortcut is gone
 * from the store service. This asks for that shortcut when it still exists and
 * answers nothing otherwise, so a work is never refused for want of a session.
 */
export function tryOpenSession(ctx) {
    try {
        return openSession(ctx);
    }
    catch {
        return undefined;
    }
}
/**
 * Register 提出块编辑 when a tool registry is already on the context.
 * The handler parses the same object `interpretTurn` parses. Nothing is registered when no registry exists.
 */
export function registerPatchTool(ctx) {
    const registry = findRegistry(ctx);
    if (registry === undefined)
        return false;
    registry.register(PATCH_TOOL_NAME, input => turnFromPayload(input));
    return true;
}
function findRegistry(ctx) {
    for (const name of REGISTRY_NAMES) {
        const candidate = ctx.get(name, false);
        if (candidate === null || typeof candidate !== 'object')
            continue;
        if (typeof candidate.register !== 'function')
            continue;
        return candidate;
    }
    return undefined;
}
//# sourceMappingURL=session.js.map