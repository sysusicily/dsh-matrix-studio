export interface DocxRunInput {
    text: string;
    bold?: boolean;
    italic?: boolean;
    underline?: boolean;
    strike?: boolean;
    color?: string;
    highlight?: string;
    fontSize?: number;
}
export type DocxBlockInput = {
    kind: 'heading';
    level: 1 | 2 | 3 | 4 | 5 | 6;
    text?: string;
    runs?: DocxRunInput[];
    align?: DocxAlign;
} | {
    kind: 'paragraph' | 'quote' | 'code';
    text?: string;
    runs?: DocxRunInput[];
    align?: DocxAlign;
} | {
    kind: 'list';
    ordered?: boolean;
    items: string[];
} | {
    kind: 'table';
    headers?: string[];
    rows: string[][];
} | {
    kind: 'pageBreak';
} | {
    kind: 'image';
    imageSrc: string;
    alt?: string;
    widthPx?: number;
    heightPx?: number;
};
export type DocxAlign = 'left' | 'center' | 'right' | 'justify';
export interface DocxStyleFields {
    headingLevel?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
    align?: DocxAlign;
    bold?: boolean;
    italic?: boolean;
    underline?: boolean;
    color?: string;
    background?: string;
    highlight?: string;
    fontSize?: number;
}
export interface DocxReplaceEdit extends DocxStyleFields {
    target?: number;
    text?: string;
    blocks?: DocxBlockInput[];
    cells?: string[];
    imageSrc?: string;
    alt?: string;
}
export interface DocxStyleEdit extends DocxStyleFields {
    target?: number;
    targets?: number[];
    blockId?: string;
    rowIndex?: number;
}
export type DocxProposal = {
    mode: 'replace';
    requestId?: string;
    edits: DocxReplaceEdit[];
} | {
    mode: 'insert';
    requestId?: string;
    position: 'before' | 'after' | 'end';
    target?: number;
    blocks: DocxBlockInput[];
} | {
    mode: 'delete';
    requestId?: string;
    targets: number[];
} | ({
    mode: 'style';
    requestId?: string;
    target?: number;
    targets?: number[];
    edits?: DocxStyleEdit[];
    blockId?: string;
    rowIndex?: number;
} & DocxStyleFields) | {
    mode: 'document';
    requestId?: string;
    baseDocRevision?: number;
    blocks: DocxBlockInput[];
};
export declare function parseDocxProposalResult(value: unknown): {
    ok: true;
    proposal: DocxProposal;
} | {
    ok: false;
    reason: string;
};
//# sourceMappingURL=docx-proposal.d.ts.map