import { type Document as XmlDocument, type Element as XmlElement, type Node as XmlNode } from '@xmldom/xmldom';
import type { PptxAlign } from '../../shared/pptx-proposal.js';
export declare const P_NS = "http://schemas.openxmlformats.org/presentationml/2006/main";
export declare const A_NS = "http://schemas.openxmlformats.org/drawingml/2006/main";
export declare const R_NS = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";
export declare const CT_NS = "http://schemas.openxmlformats.org/package/2006/content-types";
export declare const PKG_REL_NS = "http://schemas.openxmlformats.org/package/2006/relationships";
export declare const C_NS = "http://schemas.openxmlformats.org/drawingml/2006/chart";
export declare const DGM_NS = "http://schemas.openxmlformats.org/drawingml/2006/diagram";
export declare const REL_SLIDE = "http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide";
export declare const REL_LAYOUT = "http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideLayout";
export declare const REL_NOTES = "http://schemas.openxmlformats.org/officeDocument/2006/relationships/notesSlide";
export declare const REL_IMAGE = "http://schemas.openxmlformats.org/officeDocument/2006/relationships/image";
export declare class PptxError extends Error {
    readonly code: 'invalid' | 'too-large' | 'missing' | 'stale';
    constructor(code: 'invalid' | 'too-large' | 'missing' | 'stale', message: string);
}
export interface PptxSlideRef {
    slideId: string;
    rId: string;
    partPath: string;
    index: number;
}
/** Resolve an OPC relationship target relative to a part path (e.g. `ppt/slides/slide1.xml`). */
export declare function resolvePartTarget(basePartPath: string, target: string): string;
export declare function relsPathFor(partPath: string): string;
export declare function attr(el: XmlElement, ns: string, local: string, prefixed: string): string;
export declare function directChildren(parent: XmlNode, ns: string, localName: string): XmlElement[];
export declare function firstDirectChild(parent: XmlNode, ns: string, localName: string): XmlElement | undefined;
/** Parse XML strictly, rejecting DOCTYPE/ENTITY (XXE) and syntax errors. */
export declare function parseXmlStrict(xml: string, label?: string): XmlDocument;
export declare function unpackPptxAsync(bytes: Uint8Array): Promise<Record<string, Uint8Array>>;
export declare function serializeXml(doc: XmlDocument): string;
/** Safely unpack a `.pptx` ZIP archive with magic-byte and zip-bomb guards. */
export declare function unpackPptx(bytes: Uint8Array): Record<string, Uint8Array>;
export declare function rootOf(doc: XmlDocument): XmlElement;
/** Return ordered slides from `ppt/presentation.xml` `<p:sldIdLst>`. */
export declare function listSlides(parts: Record<string, Uint8Array>): PptxSlideRef[];
export declare function drawingParagraphFlatText(aP: XmlElement): string;
/**
 * Surgical cross-run text splice inside a DrawingML `<a:p>` while preserving
 * surrounding run `<a:rPr>` formatting (font size, color, bold, italic, CJK font).
 */
export declare function spliceDrawingParagraphText(xmlDoc: XmlDocument, aP: XmlElement, start: number, end: number, expectedQuote: string, replacement: string): void;
export declare function replaceDrawingParagraphText(xmlDoc: XmlDocument, aP: XmlElement, replacement: string): void;
export declare function shapeIdOf(el: XmlElement): string;
export declare function findShapeById(slideDoc: XmlDocument, shapeId: string): XmlElement | undefined;
export declare function findTableByShapeId(slideDoc: XmlDocument, shapeId: string): XmlElement | undefined;
export declare function findPicByShapeId(slideDoc: XmlDocument, shapeId: string): XmlElement | undefined;
export declare function getShapeParagraphs(sp: XmlElement): XmlElement[];
export declare function updatePptxTableCells(xmlDoc: XmlDocument, tbl: XmlElement, scope: 'cell' | 'row' | 'col', coords: {
    rowIndex?: number;
    colIndex?: number;
}, values: string[]): void;
export interface PptxStyleInput {
    align?: PptxAlign;
    bold?: boolean;
    italic?: boolean;
    underline?: boolean;
    color?: string;
    background?: string;
    highlight?: string;
    fontSize?: number;
}
export interface PptxStyleRange {
    start: number;
    end: number;
    quote: string;
}
export declare function applyStyleToPptxParagraph(xmlDoc: XmlDocument, aP: XmlElement, style: PptxStyleInput, range?: PptxStyleRange): void;
export declare function applyStyleToPptxShape(xmlDoc: XmlDocument, sp: XmlElement, style: PptxStyleInput): void;
export declare function applyStyleToPptxTableCells(xmlDoc: XmlDocument, tbl: XmlElement, scope: 'cell' | 'row' | 'col' | 'table', coords: {
    rowIndex?: number;
    colIndex?: number;
}, style: PptxStyleInput): void;
export declare function setSlideBackground(slideDoc: XmlDocument, bgHex: string): void;
export declare function getSlideBackgroundHex(slideDoc: XmlDocument): string | undefined;
export declare function readSlideNotes(parts: Record<string, Uint8Array>, slidePartPath: string): string | undefined;
export declare function setSlideNotes(parts: Record<string, Uint8Array>, slidePartPath: string, notesText: string): void;
/** Add an image binary into `ppt/media/*` and register it on one slide's `.rels`. */
export declare function registerPptxImage(parts: Record<string, Uint8Array>, slidePartPath: string, imageBytes: Uint8Array, mime: 'image/png' | 'image/jpeg' | 'image/webp'): {
    rId: string;
    target: string;
};
/** Replace an embedded image in a `<p:pic>` while keeping its exact `<a:xfrm>` geometry. */
export declare function replacePptxImage(parts: Record<string, Uint8Array>, slidePartPath: string, picEl: XmlElement, imageBytes: Uint8Array, mime: 'image/png' | 'image/jpeg' | 'image/webp', alt?: string): void;
/** Batch-insert multiple slides in one pass, serializing presentation/rels/Content_Types once. */
export declare function addSlidesBatchToDeck(parts: Record<string, Uint8Array>, position: 'before' | 'after' | 'end', targetSlideIndex: number | undefined, items: Array<{
    slideXml: string;
    layoutIndex?: number;
    notes?: string;
    extraRels?: Array<{
        id: string;
        type: string;
        target: string;
    }>;
}>): Array<{
    slideId: string;
    partPath: string;
}>;
/** Insert a new slide XML part into the deck and update presentation/rels/Content_Types. */
export declare function addSlideToDeck(parts: Record<string, Uint8Array>, position: 'before' | 'after' | 'end', targetSlideIndex: number | undefined, slideXml: string, opts?: {
    layoutIndex?: number;
    notes?: string;
    extraRels?: Array<{
        id: string;
        type: string;
        target: string;
    }>;
}): {
    slideId: string;
    partPath: string;
};
/** Duplicate an existing slide (preserving its exact layout/master/media/chart rels, excluding notes). */
export declare function duplicateSlideInDeck(parts: Record<string, Uint8Array>, sourceSlideIndex: number, position?: 'after' | 'end'): {
    slideId: string;
    partPath: string;
};
/** Delete slides by 0-based indices, cleaning up rels, Content_Types, and unshared notesSlide parts. */
export declare function deleteSlideFromDeck(parts: Record<string, Uint8Array>, slideIndices: number[]): void;
/** Reorder `<p:sldId>` entries in `ppt/presentation.xml` using 1-based page numbers. */
export declare function reorderSlidesInDeck(parts: Record<string, Uint8Array>, opts: {
    order?: number[];
    from?: number;
    to?: number;
}): void;
export interface ValidatePptxOptions {
    /** Only re-parse these modified/added XML parts in Gate 2 & Gate 4 (imports omit this for full-archive validation). */
    dirtyParts?: ReadonlySet<string>;
    /** Shared DOM cache populated/reused across edit, gates, and projection. */
    domCache?: Map<string, XmlDocument>;
}
/**
 * 6-gate pre-commit OPC/XML integrity check before packing `.pptx`.
 * Throws `PptxError` on any violation so `HEAD.json` is never polluted.
 */
export declare function validateAndPackPptx(parts: Record<string, Uint8Array>, options?: ValidatePptxOptions): Uint8Array;
/** Async variant of `validateAndPackPptx` using non-blocking `fflate.zip` for large archives. */
export declare function validateAndPackPptxAsync(parts: Record<string, Uint8Array>, options?: ValidatePptxOptions): Promise<Uint8Array>;
//# sourceMappingURL=pptx-ooxml.d.ts.map