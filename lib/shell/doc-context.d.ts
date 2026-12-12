/**
 * The context the canvas puts in front of the model when the user points at
 * something, plus the helpers that read a draft back.
 *
 * The chat column is the host's own Conversation, so the only way to tell the
 * model which passage the user pointed at is to put it in the message, next to
 * the user's own words. That text is ordinary conversation content: the model
 * reads it, and the registered `提出文档编辑` tool answers with the same ids.
 *
 * The host also appends this context to every turn of a document's
 * conversation, so a turn sent without touching the canvas still knows which
 * document it is about. Both sides render it through {@link docContextText}.
 *
 * Nothing here sends anything. The user still presses Send in the composer.
 */
import { type Anchor, type DocDocument, type ImageRef, type TurnContext } from '../shared/doc.js';
/** One request id per published selection, so a reply is matched to what was sent. */
export declare function selectionTurn(doc: DocDocument, workId: string, sessionId: string, ranges: readonly Anchor[], images: readonly ImageRef[]): TurnContext;
/**
 * The whole-document turn for a message sent with no selection.
 * This is the shape that lets a plain "写一篇关于……的文章" land in the body.
 */
export declare function documentTurn(doc: DocDocument, workId: string, sessionId: string): TurnContext;
/**
 * Render the turn as message text the model can act on.
 * @param turn - the prepared turn this text refers to.
 * @param doc - the document the turn was frozen against.
 * @returns the context block appended after the user's words.
 */
export declare function selectionContext(turn: TurnContext, doc?: DocDocument): string;
//# sourceMappingURL=doc-context.d.ts.map