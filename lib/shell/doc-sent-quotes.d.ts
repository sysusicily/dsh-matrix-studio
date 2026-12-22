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
import { type Anchor, type ImageRef } from '../shared/doc.js';
import { type MirrorEntry } from './session-mirror.js';
export type QuoteKind = 'text' | 'image' | 'table' | 'table-row' | 'table-col' | 'table-cell' | 'svg' | 'card' | 'grid' | 'callout' | 'hero' | 'code' | 'block';
export type SentQuoteItem = {
    kind: 'text';
    rangeId: string;
    quote: string;
    objectKind?: Exclude<QuoteKind, 'image'>;
} | {
    kind: 'image';
    refId: string;
    ordinal: number;
    alt: string;
};
export declare function quoteKindMeta(kind: QuoteKind, zh: boolean): {
    icon: string;
    label: string;
};
export declare function inferAnchorKind(anchor: Anchor, explicit?: QuoteKind): Exclude<QuoteKind, 'image'>;
export interface SentQuoteRecord {
    id: string;
    messageId?: string;
    messageText: string;
    items: SentQuoteItem[];
}
export declare function loadSentQuotes(sessionId: string | undefined): SentQuoteRecord[];
export declare function saveSentQuotes(sessionId: string | undefined, records: readonly SentQuoteRecord[]): void;
/**
 * Reconstruct historical sent quote records from persisted session mirror events
 * (e.g. after a plugin restart or storage clear).
 */
export declare function recoverSentQuotesFromEntries(entries: readonly MirrorEntry[], sessionId: string): SentQuoteRecord[];
/** Merge recovered historical quote records into existing records without duplicates. */
export declare function mergeSentQuotes(existing: readonly SentQuoteRecord[], recovered: readonly SentQuoteRecord[]): SentQuoteRecord[];
export declare function quoteItemsOf(ranges: readonly Anchor[], images: readonly ImageRef[], anchorKinds?: ReadonlyMap<string, QuoteKind>): SentQuoteItem[];
/** Extract message id and plain text from a `user/message` mirror entry, if present. */
export declare function extractUserMessageMeta(entries: readonly MirrorEntry[], fromIndex: number): {
    messageId?: string;
    messageText: string;
};
/**
 * Portal Cursor-style inline quote chips directly into the start of each
 * matching user message bubble in the native chat transcript.
 */
export declare const SentQuotesOverlay: import("react").MemoExoticComponent<({ stageRef, records, zh, onLocate }: {
    stageRef: RefObject<HTMLDivElement | null>;
    records: readonly SentQuoteRecord[];
    zh: boolean;
    onLocate?: (item: SentQuoteItem) => void;
}) => import("react").JSX.Element>;
//# sourceMappingURL=doc-sent-quotes.d.ts.map