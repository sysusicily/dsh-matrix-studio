import { describe, expect, it } from 'vitest'
import { isPlaceholderChannel, pagesFor, PAGES, type PageId } from '../src/shared/domain.ts'

describe('channel pages after the WeChat creation redesign', () => {
  it('gives the official account two creation entries (articles and tietu) with no outer config or board', () => {
    expect(pagesFor('wx')).toEqual<PageId[]>(['wx-article', 'wx-tietu'])
    expect(pagesFor('wx')).not.toContain('config')
    expect(pagesFor('wx')).not.toContain('board')
    expect(pagesFor('wx')).not.toContain('sources')
  })

  it('keeps Xiaohongshu as a single-level placeholder with no child pages', () => {
    expect(pagesFor('xhs')).toEqual<PageId[]>([])
    expect(isPlaceholderChannel('xhs')).toBe(true)
    expect(PAGES).toEqual<PageId[]>(['create'])
  })

  it('never gives a page twice', () => {
    for (const channel of ['wx', 'xhs', 'doc'] as const) {
      const pages = pagesFor(channel)
      expect(new Set(pages).size).toBe(pages.length)
    }
  })

  it('keeps the sources page out of all sidebar channels', () => {
    expect(pagesFor('wx').includes('sources')).toBe(false)
    expect(pagesFor('xhs').includes('sources')).toBe(false)
  })
})
