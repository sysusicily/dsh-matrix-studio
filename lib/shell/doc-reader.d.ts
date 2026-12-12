/**
 * The reading face of a document: the same page the export writes, drawn in a
 * real browser document inside a scriptless iframe.
 *
 * The sandbox keeps the document inert (`allow-scripts` is never granted),
 * while `allow-same-origin` lets this shell read the user's text selection so
 * any passage — inside headings, cards, callouts, tables, or custom HTML — can
 * be quoted directly into the conversation.
 */
import React from 'react';
import { type Anchor, type DocDocument, type ImageRef } from '../shared/doc.js';
import type { StudioApi } from './api.js';
export interface DocReaderHandle {
    reveal(id: string): void;
}
interface Props {
    api: StudioApi;
    doc: DocDocument;
    title: string;
    zh: boolean;
    zoom?: number;
    ranges?: Anchor[];
    images?: ImageRef[];
    onAppend?: (ranges: Anchor[], images: ImageRef[], inlineImageUrls?: ReadonlyMap<string, string>) => void;
}
/** Render the whole standalone page, with stored images inlined. */
export declare function documentHtml(api: StudioApi, doc: DocDocument, title: string, options?: {
    annotate?: boolean;
}): Promise<string>;
/**
 * Open the page in a browser tab, the way an editor's “Open in browser” does.
 * The blob URL is kept alive long enough for the new tab to load it.
 */
export declare function openDocument(html: string): void;
export declare const DocReader: React.ForwardRefExoticComponent<Props & React.RefAttributes<DocReaderHandle>>;
export {};
//# sourceMappingURL=doc-reader.d.ts.map