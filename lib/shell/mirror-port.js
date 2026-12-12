/**
 * Optional bridge from the canvas to the host's Session service.
 *
 * The session-controller package is not a dependency of this plugin, so the
 * host surface is described structurally here. Every method degrades instead of
 * throwing: a host without a session service leaves the canvas on its offline
 * path rather than breaking the studio.
 */
function bindingOf(sessions, sessionId) {
    try {
        return sessions.binding?.(sessionId);
    }
    catch {
        return undefined;
    }
}
/**
 * Build the port over a host session service. Returns undefined when the
 * service is absent, which is how the canvas knows to use its offline path.
 */
export function createMirrorPort(sessions) {
    if (sessions === undefined)
        return undefined;
    return {
        exists(sessionId) {
            return bindingOf(sessions, sessionId) !== undefined;
        },
        window(sessionId) {
            const binding = bindingOf(sessions, sessionId);
            if (binding === undefined)
                return undefined;
            try {
                return binding.eventSource.getSnapshot();
            }
            catch {
                return undefined;
            }
        },
        subscribe(sessionId, listener) {
            const binding = bindingOf(sessions, sessionId);
            if (binding === undefined)
                return () => undefined;
            try {
                const release = binding.eventSource.subscribe(listener);
                return typeof release === 'function' ? release : () => undefined;
            }
            catch {
                return () => undefined;
            }
        },
        async prompt(sessionId, content, requestId) {
            const binding = bindingOf(sessions, sessionId);
            if (binding === undefined)
                throw new Error('dsh-matrix-studio: session is not bound');
            const blocks = typeof content === 'string' ? [{ type: 'text', text: content }] : content;
            const result = await binding.session.prompt(blocks, 'queue', undefined, requestId);
            if (result.ok !== true)
                throw new Error('dsh-matrix-studio: the turn was not accepted');
        },
        async cancel(sessionId) {
            const binding = bindingOf(sessions, sessionId);
            if (binding === undefined)
                return;
            await binding.session.cancel?.();
        },
        async loadOlder(sessionId) {
            const binding = bindingOf(sessions, sessionId);
            if (binding === undefined)
                return;
            await binding.session.loadOlder?.();
        },
        retain(sessionId) {
            const using = sessions.using;
            if (using === undefined)
                return () => undefined;
            let released = false;
            let release;
            // The reference is held for as long as the canvas is open; a failure to
            // acquire it only costs the host's eviction protection, never the page.
            void using.call(sessions, sessionId, { source: 'matrixStudio' }, () => new Promise(resolve => {
                if (released)
                    resolve();
                else
                    release = resolve;
            })).catch(() => undefined);
            return () => {
                if (released)
                    return;
                released = true;
                release?.();
            };
        },
    };
}
/** A request id that is stable for one attempt and unique across retries. */
export function newRequestId() {
    return globalThis.crypto.randomUUID();
}
//# sourceMappingURL=mirror-port.js.map