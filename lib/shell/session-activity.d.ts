import type { MirrorPort } from './mirror-port.js';
import type { MirrorWindow } from './session-mirror.js';
export type DocActivity = 'running' | 'waiting' | 'failed' | 'unread' | 'idle';
/** The slice of one host `SessionStatus` this list reads. */
export interface SessionStatusLike {
    readonly running?: boolean;
    readonly pendingInteraction?: unknown;
    readonly completionUnread?: boolean;
    readonly completionFailed?: boolean;
}
/** The slice of the host status table this list reads. */
export interface SessionStatusSource {
    getSnapshot(): ReadonlyMap<string, SessionStatusLike> | undefined;
    subscribe(listener: () => void): () => void;
}
/**
 * A stable source whose backing table may arrive, change, or leave after the
 * list mounted (optional injections settle asynchronously).
 */
export interface SwitchableStatusSource extends SessionStatusSource {
    set(next: SessionStatusSource | undefined): void;
}
export declare function createSwitchableStatusSource(): SwitchableStatusSource;
/** Whether the newest turn in a bound Session's window is still open. */
export declare function mirrorRunning(window: MirrorWindow | undefined): boolean | undefined;
export declare function activityFrom(status: SessionStatusLike | undefined, fallbackRunning?: boolean): DocActivity;
/**
 * Subscribe to the status table and to each listed Session's event window, and
 * answer the current activity per Session id.
 */
export declare function useDocActivities(sessionIds: readonly string[], source: SessionStatusSource | undefined, mirror: MirrorPort | undefined): (sessionId: string | undefined) => DocActivity;
//# sourceMappingURL=session-activity.d.ts.map