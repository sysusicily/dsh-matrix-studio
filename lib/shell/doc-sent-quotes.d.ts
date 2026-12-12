/**
 * Cursor-style inline quote chips prepended inside each sent user message
 * bubble in the native chat transcript.
 *
 * When the user quotes passages or images from the reading view and sends a
 * prompt (e.g. "解释下"), the host injects the full protocol silently on
 * `agent/pre-step`. This module pairs that sent turn with its quoted items and
 * portals compact inline chips (`≡ 摘录… #1  ≡ 摘录… #2  解释下`) directly at
 * the start of that exact user message bubble.
 */
import { type RefObject } from 'react';
import type { Anchor, ImageRef } from '../shared/doc.js';
import { type MirrorEntry } from './session-mirror.js';
export type SentQuoteItem = {
    kind: 'text';
    rangeId: string;
    quote: string;
} | {
    kind: 'image';
    refId: string;
    ordinal: number;
    alt: string;
};
export interface SentQuoteRecord {
    id: string;
    messageId?: string;
    messageText: string;
    items: SentQuoteItem[];
}
export declare function loadSentQuotes(sessionId: string | undefined): SentQuoteRecord[];
export declare function saveSentQuotes(sessionId: string | undefined, records: readonly SentQuoteRecord[]): void;
export declare function quoteItemsOf(ranges: readonly Anchor[], images: readonly ImageRef[]): SentQuoteItem[];
/** Extract message id and plain text from a `user/message` mirror entry, if present. */
export declare function extractUserMessageMeta(entries: readonly MirrorEntry[], fromIndex: number): {
    messageId?: string;
    messageText: string;
};
/**
 * Portal Cursor-style inline quote chips directly into the start of each
 * matching user message bubble in the native chat transcript.
 */
export declare function SentQuotesOverlay({ stageRef, records, zh, onLocate }: {
    stageRef: RefObject<HTMLDivElement | null>;
    records: readonly SentQuoteRecord[];
    zh: boolean;
    onLocate?: (item: SentQuoteItem) => void;
}): import("react").JSX.Element;
//# sourceMappingURL=doc-sent-quotes.d.ts.map