/**
 * Optional bridge from the canvas to the host's Session service.
 *
 * The session-controller package is not a dependency of this plugin, so the
 * host surface is described structurally here. Every method degrades instead of
 * throwing: a host without a session service leaves the canvas on its offline
 * path rather than breaking the studio.
 */
import type { MirrorWindow } from './session-mirror.js';
/** The slice of one Client Session the mirror uses. */
export interface SessionFaceLike {
    prompt(content: ReadonlyArray<{
        type: 'text';
        text: string;
    }>, mode: 'queue' | 'steer', signal?: AbortSignal, requestId?: string): Promise<{
        ok: boolean;
    }>;
    cancel?(): Promise<{
        ok: boolean;
    }>;
    loadOlder?(options?: {
        deferConsumption?: boolean;
    }): Promise<void>;
}
/** The slice of the Session binding the mirror uses. */
export interface SessionBindingLike {
    readonly sessionId: string;
    readonly session: SessionFaceLike;
    readonly eventSource: {
        getSnapshot(): MirrorWindow;
        subscribe(listener: () => void): () => void;
    };
}
/** The slice of `ctx.sessions` the mirror uses. */
export interface SessionsLike {
    binding?(sessionId: string): SessionBindingLike | undefined;
    using?<T>(target: string, options: {
        source: string;
    }, operation: (reference: {
        readonly binding: SessionBindingLike;
    }) => T | Promise<T>): Promise<T>;
}
/** What the canvas asks of the host session. Absent when the host has none. */
export interface MirrorPort {
    /** True when a binding exists for this id right now. */
    exists(sessionId: string): boolean;
    /** The current event window, or undefined when the session is not bound. */
    window(sessionId: string): MirrorWindow | undefined;
    /** Observe window changes. Returns a disposer. */
    subscribe(sessionId: string, listener: () => void): () => void;
    /** Append one text turn. `requestId` makes a retry idempotent. */
    prompt(sessionId: string, text: string, requestId: string): Promise<void>;
    /** Stop the running turn, keeping what already streamed. */
    cancel(sessionId: string): Promise<void>;
    /** Load one older page of history. */
    loadOlder(sessionId: string): Promise<void>;
    /**
     * Hold a reference on the session while the canvas is open, so the host does
     * not evict it from under the mirror. Returns a disposer. Optional: a port
     * without it still mirrors, it just cannot stop an eviction.
     */
    retain?(sessionId: string): () => void;
}
/**
 * Build the port over a host session service. Returns undefined when the
 * service is absent, which is how the canvas knows to use its offline path.
 */
export declare function createMirrorPort(sessions: SessionsLike | undefined): MirrorPort | undefined;
/** A request id that is stable for one attempt and unique across retries. */
export declare function newRequestId(): string;
//# sourceMappingURL=mirror-port.d.ts.map