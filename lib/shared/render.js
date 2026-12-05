/**
 * Channel layouts read a work's blocks and return those same blocks.
 * They do not copy the text into another store and they do not write the work.
 */
/** Kinds that appear inside the article body, in the order they were written. */
export const BODY_KINDS = ['paragraph', 'heading', 'quote', 'list', 'image'];
/** Place blocks into one channel's layout. Xiaohongshu has tags. WeChat has a digest. */
export function arrangeBlocks(channel, blocks) {
    const arranged = {
        cover: undefined,
        title: undefined,
        digest: undefined,
        source: undefined,
        body: [],
        paragraphs: [],
        tags: undefined,
    };
    for (const block of blocks) {
        if (block.kind === 'cover' && arranged.cover === undefined)
            arranged.cover = block;
        else if (block.kind === 'title' && arranged.title === undefined)
            arranged.title = block;
        else if (block.kind === 'paragraph') {
            arranged.paragraphs.push(block);
            arranged.body.push(block);
        }
        else if (channel === 'wx' && BODY_KINDS.includes(block.kind))
            arranged.body.push(block);
        else if (channel === 'wx' && block.kind === 'digest' && arranged.digest === undefined)
            arranged.digest = block;
        else if (channel === 'wx' && block.kind === 'source' && arranged.source === undefined)
            arranged.source = block;
        else if (channel === 'xhs' && block.kind === 'tags' && arranged.tags === undefined)
            arranged.tags = block;
    }
    return arranged;
}
//# sourceMappingURL=render.js.map