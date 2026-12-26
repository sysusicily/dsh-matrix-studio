export interface MarkdownReplaceEdit {
    target?: number;
    text?: string;
    markdown?: string;
    cells?: string[];
    imageSrc?: string;
    alt?: string;
    caption?: string;
}
export type MarkdownProposal = {
    mode: 'document';
    requestId?: string;
    baseDocRevision?: number;
    markdown: string;
} | {
    mode: 'regenerate';
    requestId?: string;
    reason: string;
    markdown: string;
} | {
    mode: 'replace';
    requestId?: string;
    edits: MarkdownReplaceEdit[];
};
export declare function parseMarkdownProposalResult(value: unknown): {
    ok: true;
    proposal: MarkdownProposal;
} | {
    ok: false;
    reason: string;
};
export declare function parseMarkdownProposal(value: unknown): MarkdownProposal | null;
//# sourceMappingURL=markdown-proposal.d.ts.map