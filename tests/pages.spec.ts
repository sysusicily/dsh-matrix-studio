import { describe, expect, it } from 'vitest'
import { pagesFor, PAGES, type PageId } from '../src/shared/domain.ts'

describe('channel pages after the pipeline change', () => {
  it('gives the official account four pages in a fixed order', () => {
    expect(pagesFor('wx')).toEqual<PageId[]>(['config', 'create', 'sources', 'board'])
  })

  it('leaves Xiaohongshu on its two pages', () => {
    expect(pagesFor('xhs')).toEqual<PageId[]>(['config', 'create'])
    expect(PAGES).toEqual<PageId[]>(['config', 'create'])
  })

  it('puts sources after create and before the board', () => {
    const pages = pagesFor('wx')
    expect(pages.indexOf('sources')).toBe(pages.indexOf('create') + 1)
    expect(pages.indexOf('board')).toBe(pages.indexOf('sources') + 1)
  })

  it('never gives a page twice', () => {
    for (const channel of ['wx', 'xhs'] as const) {
      const pages = pagesFor(channel)
      expect(new Set(pages).size).toBe(pages.length)
    }
  })

  it('keeps the sources page out of other channels', () => {
    expect(pagesFor('xhs').includes('sources')).toBe(false)
  })
})
