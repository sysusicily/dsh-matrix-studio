/**
 * Inline marks on a WeChat text block.
 * `text` on the block is the plain concatenation. Marks are optional.
 */
export type InlineRun = {
    kind: 'text';
    text: string;
} | {
    kind: 'strong';
    text: string;
} | {
    kind: 'em';
    text: string;
} | {
    kind: 'link';
    text: string;
    href: string;
};
/** WeChat body blocks may carry marks. Titles, covers, and Xiaohongshu blocks may not. */
export declare function runsAllowed(channel: string, kind: string): boolean;
/** An http(s) URL with a host. Anything else stays ordinary text. */
export declare function isHttpUrl(value: string): boolean;
/**
 * Read marks stored on a work file.
 * Throws `invalid runs` when the shape, the link, or the concatenation is wrong.
 */
export declare function parseStoredRuns(value: unknown, text: string): InlineRun[];
export interface ParsedInline {
    text: string;
    /** Absent when the source has no bold, italic, or link. */
    runs?: InlineRun[];
}
/**
 * Split one block's Markdown into plain text and marks.
 * Unclosed markers stay as characters. A non-http link keeps its label and address as text.
 */
export declare function parseInline(source: string): ParsedInline;
/** Write marks back to Markdown. A block without marks returns its plain text. */
export declare function renderInline(runs: readonly InlineRun[] | undefined, text: string): string;
//# sourceMappingURL=inline-runs.d.ts.map