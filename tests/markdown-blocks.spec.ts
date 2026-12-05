import { describe, expect, it } from 'vitest'
import { blocksToMarkdown, diffBlocks, markdownToBlocks } from '../src/shared/markdown-blocks.ts'
import { createBlock } from '../src/shared/work.ts'

describe('markdownToBlocks', () => {
  it('promotes a short first line to the title', () => {
    const blocks = markdownToBlocks('春季上新，先看这三个细节\n\n然后正文。')
    expect(blocks[0]?.kind).toBe('title')
    expect(blocks[0]?.text).toBe('春季上新，先看这三个细节')
    expect(blocks[1]?.kind).toBe('paragraph')
  })

  it('does not promote a first line that reads as a sentence', () => {
    const blocks = markdownToBlocks('这一处最容易被忽略。\n\n第二段。')
    expect(blocks[0]?.kind).toBe('paragraph')
    expect(blocks[0]?.text).toBe('这一处最容易被忽略。')
  })

  it('does not promote when a title is already kept', () => {
    const blocks = markdownToBlocks('肩线低了八毫米\n\n正文。', { keepTitle: true })
    expect(blocks.every(block => block.kind !== 'title')).toBe(true)
  })

  it('turns an ATX level-one heading into the title on the first block', () => {
    const blocks = markdownToBlocks('# 春季上新\n\n## 一、肩线\n\n正文。')
    expect(blocks.map(block => block.kind)).toEqual(['title', 'heading', 'paragraph'])
    expect(blocks[1]?.text).toBe('一、肩线')
  })

  it('turns deeper ATX headings into heading blocks', () => {
    const blocks = markdownToBlocks('## 一、肩线\n\n### 细节\n\n正文。')
    expect(blocks.filter(block => block.kind === 'heading').map(block => block.text)).toEqual(['一、肩线', '细节'])
  })

  it('turns a setext underline into a title when it opens the answer', () => {
    const blocks = markdownToBlocks('一、肩线\n---\n\n正文。')
    expect(blocks.map(block => block.kind)).toEqual(['title', 'paragraph'])
    expect(blocks[0]?.text).toBe('一、肩线')
  })

  it('turns a later setext underline into a heading', () => {
    const blocks = markdownToBlocks('标题行\n\n一、肩线\n---\n\n正文。')
    expect(blocks.map(block => block.kind)).toEqual(['title', 'heading', 'paragraph'])
  })

  it('turns a quote into a quote block, joining its lines', () => {
    const blocks = markdownToBlocks('标题行\n\n> 第一行引\n> 第二行引\n\n正文。')
    const quote = blocks.find(block => block.kind === 'quote')
    expect(quote?.text).toBe('第一行引\n第二行引')
  })

  it('keeps one list block per item with its marker', () => {
    const blocks = markdownToBlocks('标题行\n\n- 一\n- 二\n\n1. 甲\n2. 乙')
    const items = blocks.filter(block => block.kind === 'list').map(block => block.text)
    expect(items).toEqual(['- 一', '- 二', '1. 甲', '2. 乙'])
  })

  it('turns a standalone image into an image block with the alt text', () => {
    const blocks = markdownToBlocks('标题行\n\n![陈列图](https://example.com/a.png)\n\n正文。')
    const image = blocks.find(block => block.kind === 'image')
    expect(image?.text).toBe('陈列图')
  })

  it('degrades a fenced code block to a paragraph', () => {
    const blocks = markdownToBlocks('标题行\n\n```ts\nconst a = 1\n```\n\n正文。')
    const paragraph = blocks.find(block => block.text.includes('const a = 1'))
    expect(paragraph?.kind).toBe('paragraph')
    expect(blocks.every(block => !block.text.includes('```'))).toBe(true)
  })

  it('keeps multi-line paragraphs together', () => {
    const blocks = markdownToBlocks('标题行\n\n第一行\n第二行')
    const paragraph = blocks.find(block => block.kind === 'paragraph')
    expect(paragraph?.text).toBe('第一行\n第二行')
  })

  it('assigns stable ids in order', () => {
    const blocks = markdownToBlocks('标题\n\n正文', { idPrefix: 'v3-' })
    expect(blocks.map(block => block.id)).toEqual(['v3-0', 'v3-1'])
  })

  it('returns no blocks for an empty answer', () => {
    expect(markdownToBlocks('   \n\n  ')).toEqual([])
  })

  it('keeps an unterminated fence as a paragraph rather than losing the text', () => {
    const blocks = markdownToBlocks('标题\n\n```\n未闭合')
    expect(blocks.some(block => block.text.includes('未闭合'))).toBe(true)
  })

  it('never mutates the source string', () => {
    const source = '# 标题\n\n- 一'
    markdownToBlocks(source)
    expect(source).toBe('# 标题\n\n- 一')
  })
})

describe('blocksToMarkdown', () => {
  it('round-trips the kinds that have a Markdown form', () => {
    const blocks = [
      createBlock('t', 'title', '标题'),
      createBlock('h', 'heading', '一、肩线'),
      createBlock('q', 'quote', '原话'),
      createBlock('l', 'list', '- 一'),
      createBlock('p', 'paragraph', '正文'),
    ]
    const markdown = blocksToMarkdown(blocks)
    expect(markdown).toContain('# 标题')
    expect(markdown).toContain('## 一、肩线')
    expect(markdown).toContain('> 原话')
    expect(markdown).toContain('- 一')
    expect(markdown).toContain('正文')
  })

  it('skips cover, digest, and source blocks', () => {
    const markdown = blocksToMarkdown([
      createBlock('c', 'cover', '封面'),
      createBlock('d', 'digest', '摘要'),
      createBlock('s', 'source', 'https://x'),
      createBlock('p', 'paragraph', '正文'),
    ])
    expect(markdown).toBe('正文')
  })
})

describe('diffBlocks', () => {
  it('marks an unchanged paragraph as same', () => {
    const one = [createBlock('a', 'paragraph', '一')]
    expect(diffBlocks(one, [createBlock('b', 'paragraph', '一')])).toEqual([{ kind: 'same', text: '一' }])
  })

  it('marks a replaced paragraph as removed plus added', () => {
    const before = [createBlock('a', 'paragraph', '旧')]
    const after = [createBlock('b', 'paragraph', '新')]
    expect(diffBlocks(before, after)).toEqual([
      { kind: 'removed', text: '旧' },
      { kind: 'added', text: '新' },
    ])
  })

  it('ignores the title block so a retitled version still compares by body', () => {
    const before = [createBlock('t', 'title', '旧标题'), createBlock('a', 'paragraph', '一')]
    const after = [createBlock('t2', 'title', '新标题'), createBlock('b', 'paragraph', '一')]
    expect(diffBlocks(before, after)).toEqual([{ kind: 'same', text: '一' }])
  })
})
