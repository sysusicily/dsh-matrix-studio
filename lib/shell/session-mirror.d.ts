/**
 * A read-only projection of one work's harness session, for the canvas.
 *
 * The canvas does not keep its own transcript. It reads the same session the
 * chat panel shows, so the two cannot drift apart. This module only turns
 * events into rows; it holds no React state and performs no I/O.
 *
 * Types here describe the host surface structurally on purpose: the session
 * controller package is not a dependency of this plugin, and binding to it
 * would pull the host type graph into the browser bundle.
 */
/** A durable or client-only event, as far as the mirror cares. */
export interface MirrorEvent {
    readonly type: string;
    readonly seq?: number;
    readonly data?: unknown;
}
/** One entry of the client event window. */
export interface MirrorEntry {
    readonly type: 'event' | 'transient';
    readonly event: MirrorEvent;
}
/** The window the client event source publishes. */
export interface MirrorWindow {
    readonly entries: readonly MirrorEntry[];
    readonly hasMore: boolean;
    readonly revision: number;
}
export type MirrorRowKind = 'user' | 'assistant' | 'tool';
/** One rendered row in the canvas transcript. */
export interface MirrorRow {
    kind: MirrorRowKind;
    /** Stable key: the agent message id, else a sequence-derived key. */
    key: string;
    text: string;
    /** Tool rows only: the tool name, shown on the collapsed line. */
    tool?: string;
    /** True while the assistant text is still streaming. */
    streaming?: boolean;
    /** Set when the turn that produced this row ended abnormally. */
    stopped?: boolean;
}
/** What the mirror needs from one turn to show its closing state. */
export interface MirrorTurnState {
    /** Highest turn the window has opened. */
    turn: number | undefined;
    /** True once that turn has closed. */
    ended: boolean;
    /** Set when the closed turn ended for a reason other than completion. */
    endedWith?: string;
}
export interface MirrorModel {
    rows: MirrorRow[];
    state: MirrorTurnState;
}
/**
 * Turn the event window into rows. Unknown event types are skipped, and a
 * message the mirror cannot read becomes no row rather than an error.
 */
export declare function mirrorFrom(entries: readonly MirrorEntry[]): MirrorModel;
/** True when the mirror can show this work's conversation at all. */
export interface MirrorAvailability {
    available: boolean;
    reason?: 'no-session-id' | 'no-session-service' | 'missing-session';
}
export declare function mirrorAvailability(input: {
    sessionId: string | undefined;
    hasSessionService: boolean;
    sessionExists?: boolean;
}): MirrorAvailability;
//# sourceMappingURL=session-mirror.d.ts.map