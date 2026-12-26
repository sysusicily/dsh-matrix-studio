/**
 * Turn an assistant's Markdown answer into document bodies.
 *
 * This is the bridge that makes a conversation write into the document: the
 * model answers in Markdown, the host converts it once, and the result is
 * stored as ordinary blocks with the same sanitizing every other write goes
 * through. Degradations are deliberate and fixed:
 *
 * - `#` … `###` become headings; a setext underline does the same.
 * - Bullet and numbered runs become one list block per run.
 * - Fenced code becomes a `code` block, keeping the body and dropping the fence.
 * - A standalone image line becomes a paragraph holding its alt text, because a
 *   remote image would have to be fetched and re-encoded to become an asset.
 * - Anything else that is not blank is a paragraph.
 */
import { type Body, type Run } from './doc.js';
/**
 * Split one line into runs, keeping the marks a reader would see.
 * Unclosed markers stay as characters rather than eating the rest of the line.
 */
export declare function inlineRuns(source: string): Run[];
/**
 * Convert one Markdown answer into bodies.
 *
 * Each body is validated as it is produced. A block the sanitizer refuses is
 * dropped and the rest of the answer still lands, because losing one paragraph
 * is better than losing the whole reply to a single oversized line.
 * @param markdown - the assistant's answer, as written.
 * @returns bodies in reading order; empty when the answer had no words.
 */
export declare function markdownToBodies(markdown: string): Body[];
/** Serialize inline runs back to clean Markdown syntax. */
export declare function runsToMarkdown(runs: readonly Run[]): string;
/** Serialize document bodies/blocks into standard Markdown text. */
export declare function bodiesToMarkdown(blocks: readonly Body[], resolveImage?: (assetId: string) => string): string;
//# sourceMappingURL=doc-markdown.d.ts.map