import { type Document as XmlDocument, type Element as XmlElement, type Node as XmlNode } from '@xmldom/xmldom';
import type { DocxAlign, DocxBlockInput } from '../../shared/docx-proposal.js';
import { type DocxBuildHelpers } from './docx-template.js';
export declare const MAX_DOCX_BYTES: number;
export declare const MAX_UNZIPPED_BYTES: number;
export declare const MAX_ZIP_RATIO = 100;
export declare class DocxError extends Error {
    readonly code: 'invalid' | 'too-large' | 'stale' | 'missing' | 'unsafe';
    constructor(code: 'invalid' | 'too-large' | 'stale' | 'missing' | 'unsafe', message: string);
}
export declare function parseXmlStrict(xmlText: string, partName: string): XmlDocument;
export declare function serializeXml(doc: XmlDocument): string;
/** Safely unpack a `.docx` ZIP package with magic-byte, XXE, and zip-bomb checks. */
export declare function unpackDocx(bytes: Uint8Array): Record<string, Uint8Array>;
export declare function directChildren(parent: XmlNode, ns: string, localName: string): XmlElement[];
export declare function firstDirectChild(parent: XmlNode, ns: string, localName: string): XmlElement | undefined;
export declare function getParaId(el: XmlElement): string | undefined;
/** Ensure `xmlns:w14` is declared and every `<w:p>` has a unique 8-hex `w14:paraId`. */
export declare function ensureParaIds(xmlDoc: XmlDocument): Set<string>;
export declare function getBody(xmlDoc: XmlDocument): XmlElement;
export declare function unpackDocxAsync(bytes: Uint8Array): Promise<Record<string, Uint8Array>>;
export interface ValidateDocxOptions {
    /** Pre-parsed `word/document.xml` DOM to avoid re-parsing after surgical edits. */
    docXml?: XmlDocument;
    /** When true on an already-validated package, skip re-parsing untouched `[Content_Types].xml` / `_rels/.rels`. */
    incremental?: boolean;
}
/**
 * Run the 5 pre-commit OOXML integrity gates before packing:
 * 1. XML well-formedness on core parts
 * 2. Required OPC parts present
 * 3. `word/_rels/document.xml.rels` internal media targets exist in package
 * 4. Unique 8-hex non-zero `w14:paraId` on all paragraphs
 * 5. Size <= 20 MB, no NUL bytes, `xml:space="preserve"` normalized
 */
export declare function validateAndPackDocx(parts: Record<string, Uint8Array>, options?: ValidateDocxOptions): Uint8Array;
/** Async variant of `validateAndPackDocx` using non-blocking `fflate.zip` for large archives. */
export declare function validateAndPackDocxAsync(parts: Record<string, Uint8Array>, options?: ValidateDocxOptions): Promise<Uint8Array>;
/** Extract visible flat text of a `<w:p>` (matching projection offsets: `<w:br/>` -> `\n`, `<w:tab/>` -> `\t`). */
export declare function paragraphFlatText(para: XmlElement): string;
/**
 * Surgical cross-run UTF-16 text splice on a single `<w:p>`.
 * Preserves `<w:pPr>`, untouched runs, boundary run `<w:rPr>`, and inherits the
 * first matched run's `<w:rPr>` onto the replacement run.
 */
export declare function spliceParagraphText(xmlDoc: XmlDocument, para: XmlElement, start: number, end: number, expectedQuote: string, replacement: string): void;
/** Replace the entire visible text of a paragraph while keeping its `<w:pPr>` and first run's `<w:rPr>`. */
export declare function replaceParagraphText(xmlDoc: XmlDocument, para: XmlElement, replacement: string): void;
/** Build a `paraId -> <w:p>` index map once for O(1) lookup across multi-edit turns. */
export declare function indexParagraphsById(xmlDoc: XmlDocument): Map<string, XmlElement>;
/** Find a `<w:p>` anywhere inside `word/document.xml` by its `w14:paraId`. */
export declare function findParagraphById(xmlDoc: XmlDocument, paraId: string, index?: ReadonlyMap<string, XmlElement>): XmlElement | undefined;
/** Deterministic table ID derived from its first cell's `w14:paraId`. */
export declare function tableBlockId(tbl: XmlElement, fallbackIndex: number): string;
export declare function findTableById(xmlDoc: XmlDocument, tblId: string): XmlElement | undefined;
/** Update a row, column, or single cell in a `<w:tbl>` while preserving `<w:tcPr>` borders & shading. */
export declare function updateTableCells(xmlDoc: XmlDocument, tbl: XmlElement, scope: 'cell' | 'row' | 'col', coords: {
    rowIndex?: number;
    colIndex?: number;
}, values: string[]): void;
/** Apply paragraph & run style tweaks in-place on a `<w:p>`. */
export declare function applyStyleToParagraph(xmlDoc: XmlDocument, para: XmlElement, style: {
    headingLevel?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
    align?: DocxAlign;
    bold?: boolean;
    italic?: boolean;
    underline?: boolean;
    color?: string;
    background?: string;
    highlight?: string;
    fontSize?: number;
}, range?: {
    start: number;
    end: number;
    quote: string;
}): void;
/** Apply cell shading (`background`) and paragraph/run styles to a table cell, row, column, or whole table. */
export declare function applyStyleToTableCells(xmlDoc: XmlDocument, tbl: XmlElement, scope: 'cell' | 'row' | 'col' | 'table', coords: {
    rowIndex?: number;
    colIndex?: number;
}, style: {
    align?: DocxAlign;
    bold?: boolean;
    italic?: boolean;
    underline?: boolean;
    color?: string;
    background?: string;
    highlight?: string;
    fontSize?: number;
}): void;
/** Add an image binary into `word/media/*` and wire its relationship + Content_Types entry. */
export declare function registerImageInPackage(parts: Record<string, Uint8Array>, imageBytes: Uint8Array, mime: 'image/png' | 'image/jpeg' | 'image/webp'): {
    rId: string;
    target: string;
};
/** Replace the image binary & alt inside an existing image paragraph without disturbing surrounding layout. */
export declare function replaceImageInParagraph(parts: Record<string, Uint8Array>, para: XmlElement, imageBytes: Uint8Array, mime: 'image/png' | 'image/jpeg' | 'image/webp', options?: {
    alt?: string;
    widthPx?: number;
    heightPx?: number;
}): void;
/** Insert structured blocks before/after a target node or at the end of `<w:body>` (before `<w:sectPr>`). */
export declare function insertBlocksInBody(xmlDoc: XmlDocument, position: 'before' | 'after' | 'end', anchorNode: XmlElement | undefined, blocks: DocxBlockInput[], helpers: DocxBuildHelpers): Promise<void>;
/** Replace the entire `<w:body>` content (preserving `<w:sectPr>` page setup & headers/footers). */
export declare function replaceBodyWithBlocks(xmlDoc: XmlDocument, blocks: DocxBlockInput[], helpers: DocxBuildHelpers): Promise<void>;
//# sourceMappingURL=docx-ooxml.d.ts.map