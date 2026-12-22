import type { PptxSlideInput, PptxTheme } from '../../shared/pptx-proposal.js';
export declare const SLIDE_W = 12192000;
export declare const SLIDE_H = 6858000;
export interface PptxThemePalette {
    bg: string;
    coverBg: string;
    coverInk: string;
    coverSub: string;
    accent: string;
    accent2: string;
    ink: string;
    inkSoft: string;
    cardBg: string;
    tableHeaderBg: string;
    tableHeaderInk: string;
    tableStripeBg: string;
    border: string;
}
export declare const PPTX_THEMES: Record<PptxTheme, PptxThemePalette>;
export declare function escXml(text: string): string;
export declare function layoutIndexFor(layout: PptxSlideInput['layout']): number;
/** Build a clean 16:9 DrawingML slide XML from structured slide input. */
export declare function buildSlideXml(input: PptxSlideInput, themeName?: PptxTheme, options?: {
    imageRId?: string;
    imageCx?: number;
    imageCy?: number;
}): string;
export declare function buildNotesSlideXml(notesText: string): string;
export declare function buildSlideRelsXml(layoutIndex?: number, extras?: Array<{
    id: string;
    type: string;
    target: string;
}>): string;
/** Build all in-memory OPC parts for a 16:9 Chinese widescreen `.pptx` package without zipping. */
export declare function createBlankPptxParts(title?: string, theme?: PptxTheme): Record<string, Uint8Array>;
/** Create a complete, valid 16:9 Chinese widescreen `.pptx` package in memory. */
export declare function createBlankPptx(title?: string, theme?: PptxTheme): Uint8Array;
//# sourceMappingURL=pptx-template.d.ts.map