import type { Document as XmlDocument, Element as XmlElement } from '@xmldom/xmldom';
import type { DocxBlockInput, DocxRunInput } from '../../shared/docx-proposal.js';
export declare const W_NS = "http://schemas.openxmlformats.org/wordprocessingml/2006/main";
export declare const W14_NS = "http://schemas.microsoft.com/office/word/2010/wordml";
export declare const R_NS = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";
export declare const WP_NS = "http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing";
export declare const A_NS = "http://schemas.openxmlformats.org/drawingml/2006/main";
export declare const PIC_NS = "http://schemas.openxmlformats.org/drawingml/2006/picture";
export declare const XML_NS = "http://www.w3.org/XML/1998/namespace";
export declare const DOCX_MIME = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
/** Generate a non-zero 8-hex-digit Word `w14:paraId`. */
export declare function newParaId(used?: Set<string>): string;
/** Build in-memory OPC parts for a valid minimal `.docx` with one initial paragraph (no zip). */
export declare function createBlankDocxParts(initialText?: string): Record<string, Uint8Array>;
/** Create a valid minimal `.docx` binary with one initial paragraph. */
export declare function createBlankDocx(initialText?: string): Uint8Array;
export interface DocxBuildHelpers {
    allocateParaId: () => string;
    embedImage?: (imageSrc: string, alt?: string, widthPx?: number, heightPx?: number) => Promise<{
        rId: string;
        cx: number;
        cy: number;
        alt: string;
        docPrId: number;
    }>;
}
export declare function appendTextWithBreaks(xmlDoc: XmlDocument, runEl: XmlElement, text: string): void;
export declare function buildRunElement(xmlDoc: XmlDocument, input: DocxRunInput): XmlElement;
export declare function buildImageParagraph(xmlDoc: XmlDocument, paraId: string, info: {
    rId: string;
    cx: number;
    cy: number;
    alt: string;
    docPrId: number;
}): XmlElement;
/** Build one or more OOXML body nodes from a structured `DocxBlockInput`. */
export declare function buildOoxmlElements(xmlDoc: XmlDocument, block: DocxBlockInput, helpers: DocxBuildHelpers): Promise<XmlElement[]>;
//# sourceMappingURL=docx-template.d.ts.map