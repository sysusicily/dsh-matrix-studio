/**
 * Reusable quoting & pick-to-edit toolkit for WeChat Article and Tietu studios.
 * Reuses the pure selection/table/sent-quote primitives from "工作台/创作"
 * (`doc-selection.ts`, `doc-sent-quotes.tsx`, `doc-chat-bridge.ts`) so WeChat
 * creation shares the same surgical quoting workflow without touching `DocCanvas`.
 */
import { type RefObject, type ReactNode } from 'react';
import { type WxQuoteItem, type WxQuoteKind } from '../shared/wx-quote.js';
import type { StudioApi } from './api.js';
import { type SentQuoteItem, type SentQuoteRecord } from './doc-sent-quotes.js';
export declare function cleanOuterHtml(el: Element): string;
export interface WxPickedTable {
    table: HTMLTableElement;
    rowIndex: number;
    colIndex: number;
    rowCount: number;
    colCount: number;
    scope: 'cell' | 'row' | 'col' | 'table';
}
export interface WxPickedBlock {
    element: HTMLElement;
    kind: Exclude<WxQuoteKind, 'text' | 'image' | 'table-row' | 'table-col' | 'table-cell'>;
    parents: HTMLElement[];
    history: HTMLElement[];
    /** Optional override for non-body sheet blocks such as article title or digest. */
    fieldOverride?: 'title' | 'digest';
    textOverride?: string;
}
export interface WxPickedImage {
    element: HTMLImageElement;
    src: string;
    alt: string;
    isCover?: boolean;
}
export declare function classifyWxObject(el: HTMLElement): WxPickedBlock['kind'];
/** Collect selectable elements from innermost to outermost within `root`. */
export declare function findWxObjectChain(target: Element, root: HTMLElement): HTMLElement[];
/**
 * Collect rich object blocks clickable even outside Pick Block mode
 * (blockquotes/callouts, code blocks, figures, SVGs, nested styled cards).
 */
export declare function findWxDirectObjectChain(target: Element, root: HTMLElement): HTMLElement[];
export declare function wxHoverLabel(el: HTMLElement, zh: boolean): string;
export declare function wxObjectButtonLabel(kind: WxPickedBlock['kind'], zh: boolean): string;
export declare function wxTableScopeLabel(picked: WxPickedTable, zh: boolean): string;
export declare function buildWxTableQuote(root: HTMLElement, picked: WxPickedTable, zh: boolean): Omit<WxQuoteItem, 'id'> | undefined;
export declare function buildWxBlockQuote(root: HTMLElement, picked: WxPickedBlock, zh: boolean): Omit<WxQuoteItem, 'id'> | undefined;
export interface UseWxQuotesOptions {
    api: StudioApi;
    workId: string;
    sessionId: string | undefined;
    mode: 'article' | 'tietu';
    zh: boolean;
}
export interface UseWxQuotesResult {
    quotes: readonly WxQuoteItem[];
    sentQuotes: readonly SentQuoteRecord[];
    notice: string;
    clearNotice: () => void;
    addQuote: (item: Omit<WxQuoteItem, 'id'>, imageDataUrl?: string) => Promise<boolean>;
    removeQuote: (id: string) => Promise<void>;
    clearQuotes: () => Promise<void>;
    /** Prefix an instruction with staged quotes (for quick pills / offline fallback) and clear staged quotes. */
    buildPromptWithQuotes: (instruction: string) => {
        message: string;
        usedStaged: boolean;
    };
    /** Resolve a sent quote item back to its original WxQuoteItem metadata (if from this session). */
    lookupQuoteMeta: (id: string) => WxQuoteItem | undefined;
}
export declare function useWxQuotes({ api, workId, sessionId, mode, zh }: UseWxQuotesOptions): UseWxQuotesResult;
/**
 * Floating quote dock above the native composer + Cursor-style inline sent quote chips.
 */
export declare function WxQuoteDock({ stageRef, quotes, sentQuotes, zh, onLocateStaged, onLocateSent, onRemove, onClear, }: {
    stageRef: RefObject<HTMLDivElement | null>;
    quotes: readonly WxQuoteItem[];
    sentQuotes: readonly SentQuoteRecord[];
    zh: boolean;
    onLocateStaged: (item: WxQuoteItem) => void;
    onLocateSent: (item: SentQuoteItem) => void;
    onRemove: (id: string) => void;
    onClear: () => void;
}): ReactNode;
/**
 * Floating pill selection/pick bar mirroring `DocReader`'s `.ms-doc-reader-bar`.
 */
export declare function WxFloatingQuoteBar({ pos, zh, pickedTable, pickedBlock, pickedImage, onAdd, onTableScopeChange, onPickParent, onPickInner, }: {
    pos: {
        top: number;
        left: number;
    };
    zh: boolean;
    pickedTable?: WxPickedTable;
    pickedBlock?: WxPickedBlock;
    pickedImage?: WxPickedImage;
    onAdd: () => void;
    onTableScopeChange: (scope: WxPickedTable['scope']) => void;
    onPickParent: () => void;
    onPickInner: () => void;
}): ReactNode;
/**
 * Fullscreen image preview lightbox (double-click any image in article canvas).
 */
export declare function WxImageLightbox({ image, zh, onToggleActual, onClose, }: {
    image: {
        src: string;
        alt: string;
        actual: boolean;
    };
    zh: boolean;
    onToggleActual: () => void;
    onClose: () => void;
}): ReactNode;
//# sourceMappingURL=wx-quote-kit.d.ts.map