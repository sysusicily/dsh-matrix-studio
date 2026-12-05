/**
 * Channel layouts read a work's blocks and return those same blocks.
 * They do not copy the text into another store and they do not write the work.
 */

import type { ChannelId } from './domain.js'
import type { Block } from './work.js'

/** Kinds that appear inside the article body, in the order they were written. */
export const BODY_KINDS: readonly string[] = ['paragraph', 'heading', 'quote', 'list', 'image']

export interface ArrangedBlocks {
  cover: Block | undefined
  title: Block | undefined
  digest: Block | undefined
  /** Per-article source URL. Absent when the work uses the channel default. */
  source: Block | undefined
  /** Body blocks in document order, including headings, quotes, lists, and images. */
  body: Block[]
  /** Paragraphs only, kept for callers that need plain text. */
  paragraphs: Block[]
  tags: Block | undefined
}

/** Place blocks into one channel's layout. Xiaohongshu has tags. WeChat has a digest. */
export function arrangeBlocks(channel: ChannelId, blocks: readonly Block[]): ArrangedBlocks {
  const arranged: ArrangedBlocks = {
    cover: undefined,
    title: undefined,
    digest: undefined,
    source: undefined,
    body: [],
    paragraphs: [],
    tags: undefined,
  }
  for (const block of blocks) {
    if (block.kind === 'cover' && arranged.cover === undefined) arranged.cover = block
    else if (block.kind === 'title' && arranged.title === undefined) arranged.title = block
    else if (block.kind === 'paragraph') {
      arranged.paragraphs.push(block)
      arranged.body.push(block)
    } else if (channel === 'wx' && BODY_KINDS.includes(block.kind)) arranged.body.push(block)
    else if (channel === 'wx' && block.kind === 'digest' && arranged.digest === undefined) arranged.digest = block
    else if (channel === 'wx' && block.kind === 'source' && arranged.source === undefined) arranged.source = block
    else if (channel === 'xhs' && block.kind === 'tags' && arranged.tags === undefined) arranged.tags = block
  }
  return arranged
}
