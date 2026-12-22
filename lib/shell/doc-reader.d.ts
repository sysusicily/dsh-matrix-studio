/**
 * The reading face of a document: the same page the export writes, drawn in a
 * real browser document inside a scriptless iframe.
 *
 * The sandbox keeps the document inert (`allow-scripts` is never granted),
 * while `allow-same-origin` lets this shell read the user's text selection so
 * any passage — inside headings, cards, callouts, tables, or custom HTML — can
 * be quoted directly into the conversation. A selection that stays inside one
 * text container (one paragraph, heading, cell, or inline-only box) can also
 * be rewritten by hand.
 */
import React from 'react';
import { type Anchor, type DocDocument, type ImageRef } from '../shared/doc.js';
import type { StudioApi } from './api.js';
import type { QuoteKind } from './doc-sent-quotes.js';
export interface DocReaderHandle {
    reveal(id: string): void;
}
export interface LayoutIssue {
    kind: 'overflow' | 'collapsed' | 'broken-image';
    blockId: string;
    message: string;
}
/** Lightweight visual layout probe run inside the rendered reader iframe. */
export declare function probeReaderLayout(root: HTMLElement, zh: boolean): LayoutIssue[];
interface Props {
    api: StudioApi;
    doc: DocDocument;
    title: string;
    zh: boolean;
    zoom?: number;
    ranges?: Anchor[];
    images?: ImageRef[];
    pickMode?: boolean;
    onPickModeChange?: (next: boolean) => void;
    onLayoutIssue?: (issues: LayoutIssue[]) => void;
    onAppend?: (ranges: Anchor[], images: ImageRef[], inlineImageUrls?: ReadonlyMap<string, string>, anchorKinds?: ReadonlyMap<string, QuoteKind>) => void;
    /** Commit a same-level text selection as a direct edit of those words. */
    onManualEdit?: (anchor: Anchor, text: string) => Promise<void> | void;
}
/** Fetch a document image thumbnail with content-addressed caching and in-flight coalescing. */
export declare function cachedDocThumbnail(api: StudioApi, workId: string, assetId: string): Promise<string>;
/** Clear client-side thumbnail cache (for tests). */
export declare function clearDocThumbnailCache(): void;
/** Render the whole standalone page, with stored images inlined. */
export declare function documentHtml(api: StudioApi, doc: DocDocument, title: string, options?: {
    annotate?: boolean;
    trusted?: boolean;
}): Promise<string>;
export declare function prepareInteractiveHtml(rawHtml: string, nonce?: string): string;
export interface DocInteractivePreviewHandle {
    reveal(selector: string): void;
}
/**
 * Isolated interactive preview for imported HTML pages that rely on `<script>`.
 *
 * Security boundary: `allow-scripts` is NEVER combined with `allow-same-origin`,
 * so scripts execute inside a unique opaque origin and cannot access the host
 * shell DOM, cookies, storage, or same-origin APIs.
 */
export declare const DocInteractivePreview: React.ForwardRefExoticComponent<{
    html: string;
    title: string;
    zh: boolean;
    zoom?: number;
    revision?: number;
    pickMode?: boolean;
    onPickModeChange?: (next: boolean) => void;
    onRuntimeError?: (message: string) => void;
    onAppend?: (ranges: Anchor[], images: ImageRef[], inlineImageUrls?: ReadonlyMap<string, string>, anchorKinds?: ReadonlyMap<string, QuoteKind>) => void;
} & React.RefAttributes<DocInteractivePreviewHandle>>;
/**
 * Open the page in a browser tab, the way an editor's “Open in browser” does.
 * The blob URL is kept alive long enough for the new tab to load it.
 */
export declare function openDocument(html: string): void;
export declare function patchIframeDocument(idoc: Document, nextHtml: string, prevBlockRevs?: ReadonlyMap<string, number>, nextBlockRevs?: ReadonlyMap<string, number>): boolean;
export declare const DocReader: React.MemoExoticComponent<React.ForwardRefExoticComponent<Props & React.RefAttributes<DocReaderHandle>>>;
export {};
//# sourceMappingURL=doc-reader.d.ts.map