/**
 * What the document canvas reads out of the native conversation.
 *
 * The chat column is the host's own Conversation, so a document write is not
 * tied to a request this plugin issued: the model answers, and its answer —
 * a tool call or plain prose — lands in the session's event window. This module
 * only reads that window; the canvas decides how to write it and the user still
 * gets an undo.
 *
 * The whole point of the reader is that a conversation in this workspace is a
 * document conversation: whatever the assistant produced belongs in the body.
 * So a closed turn yields exactly one thing to write — the tool proposal when
 * the model called the tool, otherwise the answer's own text.
 */
import { type Proposal } from '../shared/doc.js';
import { type MirrorEntry } from './session-mirror.js';
/** What one closed turn asked the document to become. */
export type LatestWrite = {
    kind: 'applied';
    key: string;
    revision?: number;
    workId?: string;
} | {
    kind: 'proposal';
    key: string;
    proposal: Proposal;
    applied?: boolean;
    revision?: number;
} | {
    kind: 'answer';
    key: string;
    text: string;
};
/**
 * The newest thing this conversation wants in the document.
 *
 * Only a turn that closed normally counts: a streaming turn is still being
 * written, and a stopped one was abandoned. A tool proposal inside the turn
 * wins over the answer's prose, because the model already said what it meant in
 * a shape the host can apply exactly.
 *
 * A reopened document reads this again — the window always holds the whole
 * history — so the caller must treat a repeated answer as already written. The
 * canvas compares it with the stored tail, and the host returns the first
 * receipt for the same turn.
 * @param entries - the window, oldest first.
 * @param sessionId - the conversation the canvas is showing.
 * @returns the write to perform, or undefined when the turn produced nothing.
 */
export declare function latestWrite(entries: readonly MirrorEntry[], sessionId: string): LatestWrite | undefined;
/**
 * The scope the newest closed turn was asked in, read from the context blocks
 * the workspace itself attached. A selection turn is the user pointing at a
 * passage, so its answer is not a whole-document write.
 * @param entries - the window, oldest first.
 * @param sessionId - the conversation the canvas is showing.
 * @returns `ranges`/`ask` when the turn carried a selection, else `document`.
 */
export declare function lastTurnScope(entries: readonly MirrorEntry[], sessionId: string): 'document' | 'ranges' | 'ask';
//# sourceMappingURL=chat-proposals.d.ts.map