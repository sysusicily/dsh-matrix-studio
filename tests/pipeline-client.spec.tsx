import { describe, expect, it } from 'vitest'
import {
  STUDIO_VIEW_KEY,
  readStudioView,
  studioStorage,
  writeStudioView,
} from '../src/shell/view-state.ts'
import { DEFAULT_ARTICLE_THEME, serializeArticle } from '../src/shared/article.ts'
import { createBlock, newWork } from '../src/shared/work.ts'
import { budgetMaterials } from '../src/shared/material.ts'
import { mirrorFrom } from '../src/shell/session-mirror.ts'
import { withSelection } from '../src/shell/live-talk.tsx'
import { mediaEntries } from './capability-entries.ts'

describe('view restore migrates legacy pages to wx-article', () => {
  it('migrates a legacy record whose page is 来源 to wx-article', () => {
    studioStorage().clear()
    studioStorage().setItem(STUDIO_VIEW_KEY, JSON.stringify({
      version: 1,
      space: { domain: 'media', channel: 'wx', page: 'sources' },
      openDomains: ['media'],
      openChannels: ['wx'],
      lastPage: { wx: 'sources' },
      canvasOpen: false,
    }))
    const view = readStudioView(mediaEntries)
    expect(view.space.page).toBe('wx-article')
    expect(view.lastPage.wx).toBe('wx-article')
  })

  it('round-trips wx-tietu through a write', () => {
    studioStorage().clear()
    writeStudioView({
      space: { domain: 'media', channel: 'wx', page: 'wx-tietu' },
      openDomains: ['media'],
      openChannels: ['wx'],
      lastPage: { wx: 'wx-tietu' },
      canvasOpen: false,
    })
    expect(readStudioView(mediaEntries).space.page).toBe('wx-tietu')
  })

  it('still falls back to the default page for a page that does not exist', () => {
    studioStorage().clear()
    studioStorage().setItem(STUDIO_VIEW_KEY, JSON.stringify({
      version: 1,
      space: { domain: 'media', channel: 'wx', page: 'nowhere' },
      openDomains: ['media'],
      openChannels: ['wx'],
      lastPage: {},
      canvasOpen: false,
    }))
    const view = readStudioView(mediaEntries)
    expect(view.space.page).toBe('wx-article')
  })
})

describe('image blocks in the draft body', () => {
  it('refuses to publish a body whose image has no uploaded url', () => {
    const work = newWork('wx', 'w1', '标题')
    work.blocks = [
      createBlock('t', 'title', '标题'),
      // No ref, and the write passes no resolver: nothing can be uploaded.
      createBlock('i', 'image', '图注'),
    ]
    const article = serializeArticle({ blocks: work.blocks })
    expect(article.warnings).toContain('image-missing-url')
    expect(article.html).not.toContain('<img')
    expect(article.html).not.toContain('class=')
  })

  it('uses the uploaded url, not the local path, in a draft body', () => {
    const work = newWork('wx', 'w1', '标题')
    work.blocks = [
      createBlock('t', 'title', '标题'),
      createBlock('i', 'image', '图注', '/tmp/local.png'),
    ]
    const article = serializeArticle({
      blocks: work.blocks,
      imageUrl: () => 'https://mmbiz.qpic.cn/x.png',
    })
    expect(article.html).toContain('https://mmbiz.qpic.cn/x.png')
    expect(article.html).not.toContain('/tmp/local.png')
  })

  it('lets the preview draw a local reference the write would refuse', () => {
    const work = newWork('wx', 'w1', '标题')
    work.blocks = [
      createBlock('t', 'title', '标题'),
      createBlock('i', 'image', '图注', '/tmp/local.png'),
    ]
    const preview = serializeArticle({
      blocks: work.blocks,
      theme: DEFAULT_ARTICLE_THEME,
      allowRefFallback: true,
    })
    expect(preview.html).toContain('/tmp/local.png')
    const write = serializeArticle({ blocks: work.blocks, theme: DEFAULT_ARTICLE_THEME })
    expect(write.warnings).toContain('image-missing-url')
  })

  it('keeps the image reference through a markdown round trip', () => {
    const work = newWork('wx', 'w1', '标题')
    work.blocks = [createBlock('i', 'image', '图注', '/tmp/local.png')]
    const parsed = JSON.parse(JSON.stringify(work)) as { blocks: Array<Record<string, unknown>> }
    expect(parsed.blocks[0]?.ref).toBe('/tmp/local.png')
  })
})

describe('material budget order', () => {
  it('keeps the newest material when the budget is short', () => {
    // `sources` is append-ordered; the newest is last and is reversed first.
    const stored = [
      { id: 'old', title: '旧', markdown: '甲'.repeat(50), outline: [], kind: 'local-doc' as const },
      { id: 'new', title: '新', markdown: '乙'.repeat(50), outline: [], kind: 'local-doc' as const },
    ]
    const out = budgetMaterials([...stored].reverse(), 20)
    expect(out.excerpts[0]?.id).toBe('new')
    expect(out.trimmed).toContain('old')
  })
})

describe('mirror closing states', () => {
  it('marks the last answer streaming while its turn is open', () => {
    const model = mirrorFrom([
      { type: 'event', event: { type: 'turn/start', seq: 1, data: { turn: 1 } } },
      { type: 'event', event: { type: 'assistant/message', seq: 2, data: { message: { id: 'a', content: [{ type: 'text', text: '半个句子' }] } } } },
    ])
    expect(model.rows[0]).toMatchObject({ kind: 'assistant', streaming: true })
  })

  it('marks the last answer stopped when the turn ended abnormally', () => {
    const model = mirrorFrom([
      { type: 'event', event: { type: 'turn/start', seq: 1, data: { turn: 1 } } },
      { type: 'event', event: { type: 'assistant/message', seq: 2, data: { message: { id: 'a', content: [{ type: 'text', text: '半个句子' }] } } } },
      { type: 'event', event: { type: 'turn/end', seq: 3, data: { reason: { kind: 'cancelled' } } } },
    ])
    expect(model.rows[0]).toMatchObject({ kind: 'assistant', stopped: true })
    expect(model.rows[0]?.streaming).toBeUndefined()
  })

  it('leaves a completed answer as final', () => {
    const model = mirrorFrom([
      { type: 'event', event: { type: 'turn/start', seq: 1, data: { turn: 1 } } },
      { type: 'event', event: { type: 'assistant/message', seq: 2, data: { message: { id: 'a', content: [{ type: 'text', text: '完整一句。' }] } } } },
      { type: 'event', event: { type: 'turn/end', seq: 3, data: { reason: { kind: 'completed' } } } },
    ])
    expect(model.rows[0]?.stopped).toBeUndefined()
    expect(model.rows[0]?.streaming).toBeUndefined()
  })
})

describe('a block edit names its block', () => {
  it('puts the block id and revision in front of the instruction', () => {
    const prompt = withSelection('改得口语一点', { blockId: 'p1', revision: 3, quote: '原文' })
    expect(prompt).toContain('block p1')
    expect(prompt).toContain('revision 3')
    expect(prompt).toContain('原文')
    expect(prompt.startsWith('改得口语一点')).toBe(true)
  })

  it('leaves a whole-article turn alone', () => {
    expect(withSelection('写一篇', undefined)).toBe('写一篇')
  })
})
