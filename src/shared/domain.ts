/** Domain contract. Each level-1 module registers a descriptor; this file keeps the shared types. */

export type DomainId = 'media' | 'commerce' | 'office' | 'stock'

export type MediaChannelId = 'xhs' | 'wx'
export type ChannelId = MediaChannelId | 'doc'

export type PageId = 'config' | 'create' | 'board' | 'sources'

export const PAGES: readonly PageId[] = ['config', 'create']

/**
 * 公众号 has a data board and a sources page; documents have no account configuration.
 * `sources` was added with the creation pipeline: it lists the material tools and
 * belongs to the channel, not to one account or one work.
 */
export function pagesFor(channel: ChannelId): readonly PageId[] {
  if (channel === 'wx') return ['config', 'create', 'sources', 'board']
  if (channel === 'doc') return ['create']
  return PAGES
}

export interface Domain {
  id: DomainId
  enabled: boolean
  /** Locale keys for future station names. Empty when the domain has channels. */
  stages: readonly string[]
  channels: readonly ChannelId[]
}
