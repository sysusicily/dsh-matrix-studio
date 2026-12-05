/**
 * Split one assistant Markdown answer into blocks, and render blocks back to
 * Markdown for a version comparison.
 *
 * Degradations are deliberate and fixed:
 * - ATX and setext headings become `heading`.
 * - Block quotes become `quote`.
 * - Each list item becomes its own `list` block, keeping its marker.
 * - A fenced code block becomes a paragraph (WeChat does not highlight code).
 * - A standalone image becomes `image` with its alt text as the caption.
 * - The first short line, with no sentence punctuation, becomes `title`.
 */
import { type Block } from './work.js';
export interface SplitOptions {
    /** Start the block ids here so a re-split does not collide with stored ids. */
    idPrefix?: string;
    /** Keep an existing title instead of promoting the first line. */
    keepTitle?: boolean;
}
/**
 * Split Markdown into blocks. The result is a plain list; nothing is written
 * until the caller decides to adopt it.
 */
export declare function markdownToBlocks(markdown: string, options?: SplitOptions): Block[];
/** Render blocks back to Markdown, for comparison and version diffs. */
export declare function blocksToMarkdown(blocks: readonly Block[]): string;
/** Paragraph-level diff for the version comparison view. */
export interface BlockDiff {
    kind: 'same' | 'added' | 'removed';
    text: string;
}
/** Compare two versions by body text, keeping order. */
export declare function diffBlocks(before: readonly Block[], after: readonly Block[]): BlockDiff[];
//# sourceMappingURL=markdown-blocks.d.ts.map