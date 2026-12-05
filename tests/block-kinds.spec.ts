import { describe, expect, it } from 'vitest'
import {
  createBlock,
  newWork,
  parseWork,
  withAccount,
  WorkStoreError,
  type Work,
} from '../src/shared/work.ts'

function wxWork(blocks: Array<[string, string]>): Work {
  const work = newWork('wx', 'wx1', '标题')
  work.blocks = blocks.map(([kind, text], index) => createBlock(`b${index}`, kind, text))
  return work
}

describe('block kinds after the pipeline change', () => {
  it('accepts every legacy WeChat kind', () => {
    const work = wxWork([
      ['cover', ''],
      ['title', '标题'],
      ['digest', '摘要'],
      ['paragraph', '正文'],
      ['source', 'https://example.com'],
    ])
    const parsed = parseWork(JSON.parse(JSON.stringify(work)) as unknown)
    expect(parsed.blocks.map(block => block.kind)).toEqual(['cover', 'title', 'digest', 'paragraph', 'source'])
  })

  it('accepts the four new WeChat kinds', () => {
    const work = wxWork([
      ['title', '标题'],
      ['heading', '一、肩线'],
      ['quote', '原话'],
      ['list', '一\n二'],
      ['image', '图注'],
      ['paragraph', '正文'],
    ])
    const parsed = parseWork(JSON.parse(JSON.stringify(work)) as unknown)
    expect(parsed.blocks.map(block => block.kind)).toEqual([
      'title', 'heading', 'quote', 'list', 'image', 'paragraph',
    ])
    expect(parsed.blocks.every(block => block.revision === 1)).toBe(true)
  })

  it('rejects a new kind on a Xiaohongshu work', () => {
    const work = newWork('xhs', 'xhs1', '笔记')
    work.blocks = [createBlock('h', 'heading', '不该出现')]
    expect(() => parseWork(JSON.parse(JSON.stringify(work)) as unknown)).toThrow(WorkStoreError)
  })

  it('rejects a kind that belongs to neither channel', () => {
    const work = wxWork([['title', '标题']])
    const raw = JSON.parse(JSON.stringify(work)) as { blocks: Array<Record<string, unknown>> }
    raw.blocks[0].kind = 'video'
    expect(() => parseWork(raw)).toThrow('invalid block kind')
  })

  it('keeps a per-block revision that is already above one', () => {
    const work = wxWork([['heading', '小标题']])
    work.blocks[0].revision = 4
    const parsed = parseWork(JSON.parse(JSON.stringify(work)) as unknown)
    expect(parsed.blocks[0].revision).toBe(4)
  })

  it('still rejects a duplicate block id', () => {
    const work = wxWork([['title', '标题'], ['paragraph', '正文']])
    work.blocks[1].id = work.blocks[0].id
    expect(() => parseWork(JSON.parse(JSON.stringify(work)) as unknown)).toThrow('duplicate block id')
  })
})

describe('account ownership is untouched', () => {
  it('keeps the account id through a round trip with new block kinds', () => {
    const work = withAccount(wxWork([['heading', '小标题']]), 'acc1')
    const parsed = parseWork(JSON.parse(JSON.stringify(work)) as unknown)
    expect(parsed.accountId).toBe('acc1')
  })

  it('refuses an account id on a Xiaohongshu work', () => {
    const work = newWork('xhs', 'xhs1', '笔记')
    const raw = JSON.parse(JSON.stringify(work)) as Record<string, unknown>
    raw.accountId = 'acc1'
    expect(() => parseWork(raw)).toThrow('invalid account')
  })
})
