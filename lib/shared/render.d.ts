/**
 * Channel layouts read a work's blocks and return those same blocks.
 * They do not copy the text into another store and they do not write the work.
 */
import type { ChannelId } from './domain.js';
import type { Block } from './work.js';
/** Kinds that appear inside the article body, in the order they were written. */
export declare const BODY_KINDS: readonly string[];
export interface ArrangedBlocks {
    cover: Block | undefined;
    title: Block | undefined;
    digest: Block | undefined;
    /** Per-article source URL. Absent when the work uses the channel default. */
    source: Block | undefined;
    /** Body blocks in document order, including headings, quotes, lists, and images. */
    body: Block[];
    /** Paragraphs only, kept for callers that need plain text. */
    paragraphs: Block[];
    tags: Block | undefined;
}
/** Place blocks into one channel's layout. Xiaohongshu has tags. WeChat has a digest. */
export declare function arrangeBlocks(channel: ChannelId, blocks: readonly Block[]): ArrangedBlocks;
//# sourceMappingURL=render.d.ts.map