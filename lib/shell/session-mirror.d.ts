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
import type { MirrorPort } from './mirror-port.js';
/** Subscribe before reading so a turn cannot disappear in the mount gap. */
export declare function watchMirror(port: MirrorPort, id: string, read: () => void): () => void;
/** A durable or client-only event, as far as the mirror cares. */
export interface MirrorEvent {
    readonly type: string;
    readonly sessionId?: string;
    readonly requestId?: string;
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
    /** Tool rows only: the call reported an error. */
    failed?: boolean;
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
export declare function asRecord(value: unknown): Record<string, unknown> | undefined;
/** Join the text blocks of a message; ignore reasoning, images, and tool calls. */
export declare function messageText(content: unknown): string;
/**
 * The second half of a tool header: what the call actually came back with,
 * short enough to read at a glance. A bare JSON payload or an inline data URL
 * is summarised instead of echoed, which is the whole reason a wall of braces
 * no longer reaches the transcript.
 */
export declare function toolSummaryOf(row: MirrorRow): string | undefined;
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