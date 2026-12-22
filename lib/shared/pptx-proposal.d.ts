export type PptxTheme = 'business' | 'dark' | 'warm' | 'minimal';
export type PptxSlideLayout = 'title' | 'section' | 'bullets' | 'twoColumn' | 'table' | 'imageText' | 'kpi' | 'blank';
export type PptxAlign = 'left' | 'center' | 'right' | 'justify';
export interface PptxKpiInput {
    value: string;
    label: string;
    note?: string;
}
export interface PptxSlideInput {
    layout?: PptxSlideLayout;
    title?: string;
    subtitle?: string;
    bullets?: string[];
    body?: string;
    leftTitle?: string;
    leftBullets?: string[];
    rightTitle?: string;
    rightBullets?: string[];
    headers?: string[];
    rows?: string[][];
    kpis?: PptxKpiInput[];
    imageSrc?: string;
    imageAlt?: string;
    background?: string;
    notes?: string;
}
export interface PptxStyleFields {
    align?: PptxAlign;
    bold?: boolean;
    italic?: boolean;
    underline?: boolean;
    color?: string;
    background?: string;
    highlight?: string;
    fontSize?: number;
}
export interface PptxReplaceEdit extends PptxStyleFields {
    target?: number;
    text?: string;
    cells?: string[];
    imageSrc?: string;
    alt?: string;
}
export interface PptxStyleEdit extends PptxStyleFields {
    target?: number;
    targets?: number[];
    blockId?: string;
    rowIndex?: number;
    slideNumber?: number;
}
export type PptxProposal = {
    mode: 'deck';
    requestId?: string;
    baseDocRevision?: number;
    theme?: PptxTheme;
    slides: PptxSlideInput[];
} | {
    mode: 'add_slide';
    requestId?: string;
    position: 'before' | 'after' | 'end';
    slideNumber?: number;
    theme?: PptxTheme;
    slides: PptxSlideInput[];
} | {
    mode: 'duplicate_slide';
    requestId?: string;
    slideNumber: number;
    position?: 'after' | 'end';
} | {
    mode: 'delete_slide';
    requestId?: string;
    slideNumbers: number[];
} | {
    mode: 'reorder_slides';
    requestId?: string;
    order?: number[];
    from?: number;
    to?: number;
} | {
    mode: 'update_slide';
    requestId?: string;
    slideNumber: number;
    background?: string;
    notes?: string;
    slide?: PptxSlideInput;
    theme?: PptxTheme;
} | {
    mode: 'replace';
    requestId?: string;
    edits: PptxReplaceEdit[];
} | ({
    mode: 'style';
    requestId?: string;
    target?: number;
    targets?: number[];
    edits?: PptxStyleEdit[];
    blockId?: string;
    rowIndex?: number;
    slideNumber?: number;
} & PptxStyleFields);
export declare function parsePptxProposalResult(value: unknown): {
    ok: true;
    proposal: PptxProposal;
} | {
    ok: false;
    reason: string;
};
//# sourceMappingURL=pptx-proposal.d.ts.map