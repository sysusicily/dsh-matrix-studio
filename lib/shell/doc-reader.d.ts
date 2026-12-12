/**
 * The reading face of a document: the same page the export writes, drawn in a
 * real browser document instead of in the editor.
 *
 * A styled `<div>` inherits the studio's chrome; an iframe does not. That is
 * the point. The page gets its own width, its own scroll, its own typography
 * and its own light/dark reading theme, so what is on screen is what the
 * reader receives when the file is opened in a browser. The sandbox keeps the
 * document inert: images and links work, scripts do not.
 */
import { type ReactNode } from 'react';
import type { DocDocument } from '../shared/doc.js';
import type { StudioApi } from './api.js';
/** Render the whole standalone page, with stored images inlined. */
export declare function documentHtml(api: StudioApi, doc: DocDocument, title: string): Promise<string>;
/**
 * Open the page in a browser tab, the way an editor's “Open in browser” does.
 * The blob URL is kept alive long enough for the new tab to load it.
 */
export declare function openDocument(html: string): void;
export declare function DocReader({ api, doc, title, zh }: {
    api: StudioApi;
    doc: DocDocument;
    title: string;
    zh: boolean;
}): ReactNode;
//# sourceMappingURL=doc-reader.d.ts.map