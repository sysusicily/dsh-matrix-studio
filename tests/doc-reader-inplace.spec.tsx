// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { describe, expect, it, vi } from 'vitest'
import { DocReader, patchIframeDocument } from '../src/shell/doc-reader.tsx'
import { parseHtml, renderDocument } from '../src/shared/doc-sanitize.ts'
import type { StudioApi } from '../src/shell/api.ts'
import type { DocDocument } from '../src/shared/doc.ts'

function makeDoc(workId: string, revision: number, html: string): DocDocument {
  const now = new Date().toISOString()
  return {
    schemaVersion: 1,
    workId,
    format: 'html',
    lang: 'zh-CN',
    revision,
    epoch: 1,
    updatedAt: now,
    blocks: parseHtml(html).map((body, index) => ({
      ...body,
      id: `b${index + 1}`,
      revision,
      author: 'agent' as const,
      updatedAt: now,
    })),
  }
}

const stubApi = {
  getDocThumbnail: vi.fn(async () => ''),
} as unknown as StudioApi

describe('DocReader flicker-free in-place updates', () => {
  it('patches changed blocks in place without flashing loading skeleton or reloading iframe', async () => {
    const host = document.createElement('div')
    document.body.append(host)
    const root = createRoot(host)
    try {
      const doc1 = makeDoc('w1', 1, '<h1>文档标题</h1><p>第一段保持不变</p><p>第二段待修改</p>')
      await act(async () => {
        root.render(<DocReader api={stubApi} doc={doc1} title="测试文档" zh={true} />)
      })
      await vi.waitFor(() => {
        expect(host.querySelector('iframe.ms-doc-reader-frame')).not.toBeNull()
      })
      const iframe = host.querySelector<HTMLIFrameElement>('iframe.ms-doc-reader-frame')!
      const initialSrcDoc = iframe.getAttribute('srcdoc') ?? ''
      expect(initialSrcDoc).toContain('第二段待修改')

      // Ensure iframe contentDocument is populated (happy-dom loads srcdoc into contentDocument).
      const idoc = iframe.contentDocument!
      if (!idoc.querySelector('.doc-shell')) {
        idoc.open()
        idoc.write(initialSrcDoc)
        idoc.close()
      }

      const unchangedBlockBefore = idoc.querySelector<HTMLElement>('[data-block="b2"]')!
      expect(unchangedBlockBefore.textContent).toContain('第一段保持不变')

      // Simulate user scrolled down to y=420 viewing block b2.
      const win = idoc.defaultView!
      Object.defineProperty(win, 'scrollX', { value: 0, configurable: true })
      Object.defineProperty(win, 'scrollY', { value: 420, configurable: true })
      const scrollToSpy = vi.spyOn(win, 'scrollTo').mockImplementation(() => {})

      const doc2: DocDocument = {
        ...doc1,
        revision: 2,
        blocks: [
          doc1.blocks[0]!,
          doc1.blocks[1]!,
          { ...makeDoc('w1', 2, '<p>第二段已通过对话更新</p>').blocks[0]!, id: 'b3' },
        ],
      }
      await act(async () => {
        root.render(<DocReader api={stubApi} doc={doc2} title="测试文档" zh={true} />)
      })

      // Never unmounted to loading skeleton and never reloaded srcDoc.
      expect(host.querySelector('[data-reader="loading"]')).toBeNull()
      expect(host.querySelector('iframe.ms-doc-reader-frame')).toBe(iframe)
      expect(iframe.getAttribute('srcdoc')).toBe(initialSrcDoc)

      await vi.waitFor(() => {
        expect(idoc.querySelector('[data-block="b3"]')?.textContent).toContain('第二段已通过对话更新')
      })

      // Unchanged block node is preserved by identity (zero flicker / no image re-decode).
      expect(idoc.querySelector('[data-block="b2"]')).toBe(unchangedBlockBefore)
      // Did not jump back to top.
      for (const call of scrollToSpy.mock.calls) {
        expect(call[1]).not.toBe(0)
      }
    } finally {
      act(() => root.unmount())
      host.remove()
    }
  })

  it('keeps the topmost visible block anchored when content above changes height', () => {
    const initialHtml =
      '<!doctype html><html lang="zh"><head><title>T</title><style>body{margin:0}</style></head>'
      + '<body><div class="doc-shell" data-toc="false"><article class="doc-sheet">'
      + '<header class="doc-meta"><span>HTML</span></header>'
      + '<div class="doc-content">'
      + '<p data-block="b1">顶部段落</p>'
      + '<p data-block="b2">当前视口锚点段落</p>'
      + '</div></article></div></body></html>'

    const idoc = new DOMParser().parseFromString(initialHtml, 'text/html')
    const scrollToSpy = vi.fn()
    Object.defineProperty(idoc, 'defaultView', {
      value: { scrollX: 0, scrollY: 500, scrollTo: scrollToSpy },
      configurable: true,
    })

    const b1 = idoc.querySelector<HTMLElement>('[data-block="b1"]')!
    const b2 = idoc.querySelector<HTMLElement>('[data-block="b2"]')!
    vi.spyOn(b1, 'getBoundingClientRect').mockReturnValue({
      top: -300, bottom: -100, left: 0, right: 600, width: 600, height: 200, x: 0, y: -300, toJSON() { return {} },
    })
    // Before patch b2 is at viewport top=40; after patch b1 grew by +120px so b2 moved to top=160.
    const b2Rect = vi.spyOn(b2, 'getBoundingClientRect')
      .mockReturnValueOnce({ top: 40, bottom: 120, left: 0, right: 600, width: 600, height: 80, x: 0, y: 40, toJSON() { return {} } })
      .mockReturnValueOnce({ top: 160, bottom: 240, left: 0, right: 600, width: 600, height: 80, x: 0, y: 160, toJSON() { return {} } })

    const nextHtml =
      '<!doctype html><html lang="zh"><head><title>T</title><style>body{margin:0}</style></head>'
      + '<body><div class="doc-shell" data-toc="false"><article class="doc-sheet">'
      + '<header class="doc-meta"><span>HTML</span></header>'
      + '<div class="doc-content">'
      + '<p data-block="b1">顶部段落变高了</p>'
      + '<p data-block="b2">当前视口锚点段落</p>'
      + '</div></article></div></body></html>'

    expect(patchIframeDocument(idoc, nextHtml)).toBe(true)
    expect(b2Rect).toHaveBeenCalledTimes(2)
    // scrollY compensated by +120px (500 + 120 = 620) so b2 remains at viewport top=40.
    expect(scrollToSpy).toHaveBeenCalledWith(0, 620)
    // Patching class is cleaned up after restoring scroll.
    expect(idoc.documentElement.classList.contains('ms-patching')).toBe(false)
  })

  it('restores the reader scroll after content-visibility clamping when patching ends', async () => {
    const initialHtml =
      '<!doctype html><html lang="zh"><head><title>T</title><style>body{margin:0}</style></head>'
      + '<body><div class="doc-shell" data-toc="false"><article class="doc-sheet">'
      + '<header class="doc-meta"><span>HTML</span></header>'
      + '<div class="doc-content">'
      + '<div data-block="b1">打开的 HTML 引用原文</div>'
      + '</div></article></div></body></html>'
    const nextHtml = initialHtml.replace('引用原文', '引用已改')
    const idoc = new DOMParser().parseFromString(initialHtml, 'text/html')
    let y = 800
    const scrollTo = vi.fn((_x: number, nextY: number) => { y = nextY })
    Object.defineProperty(idoc, 'defaultView', {
      value: {
        scrollX: 0,
        get scrollY() { return y },
        scrollTo,
        requestAnimationFrame: (cb: FrameRequestCallback) => setTimeout(() => cb(0), 0) as unknown as number,
        addEventListener() {},
        removeEventListener() {},
      },
      configurable: true,
    })
    const origRemove = idoc.documentElement.classList.remove.bind(idoc.documentElement.classList)
    vi.spyOn(idoc.documentElement.classList, 'remove').mockImplementation((...tokens: string[]) => {
      origRemove(...tokens)
      // Re-enabling content-visibility:auto can clamp a replaced HTML block to the top.
      if (tokens.includes('ms-patching')) y = 0
    })

    expect(patchIframeDocument(idoc, nextHtml)).toBe(true)
    await vi.waitFor(() => {
      expect(y).toBe(800)
      expect(idoc.documentElement.classList.contains('ms-patching')).toBe(false)
    })
    expect(idoc.querySelector('[data-block="b1"]')?.textContent).toContain('引用已改')
  })

  it('keeps the reader scrolled after a quoted sentence is restyled in place', async () => {
    const host = document.createElement('div')
    document.body.append(host)
    const root = createRoot(host)
    try {
      const doc1 = makeDoc('w-jump', 1, '<h1>标题</h1><p>第一段</p><p style="color:#2563eb">会员活动：转付费率 6.0% → 9.1%<br>新手改版：D1激活率 28.1% → 35.5%</p>')
      await act(async () => {
        root.render(<DocReader api={stubApi} doc={doc1} title="指标" zh={true} />)
      })
      await vi.waitFor(() => expect(host.querySelector('iframe.ms-doc-reader-frame')).not.toBeNull())
      const iframe = host.querySelector<HTMLIFrameElement>('iframe.ms-doc-reader-frame')!
      const initialSrcDoc = iframe.getAttribute('srcdoc') ?? ''
      const idoc = iframe.contentDocument!
      if (!idoc.querySelector('.doc-shell')) {
        idoc.open(); idoc.write(initialSrcDoc); idoc.close()
      }
      const win = idoc.defaultView!
      let y = 640
      Object.defineProperty(win, 'scrollX', { get: () => 0, configurable: true })
      Object.defineProperty(win, 'scrollY', { get: () => y, configurable: true })
      win.scrollTo = ((...args: unknown[]) => {
        const next = typeof args[0] === 'object' && args[0] !== null && 'top' in (args[0] as { top?: number })
          ? Number((args[0] as { top?: number }).top)
          : Number(args[1])
        if (Number.isFinite(next)) y = next
      }) as typeof win.scrollTo

      const edited = doc1.blocks.map(block => {
        if (block.kind !== 'html' || !block.html.includes('会员活动')) return block
        return { ...block, revision: 2, html: block.html.replace('会员活动', '<span style="color:#000000">会员活动</span>') }
      })
      await act(async () => {
        root.render(<DocReader api={stubApi} doc={{ ...doc1, revision: 2, blocks: edited }} title="指标" zh={true} />)
      })
      await vi.waitFor(() => {
        expect(idoc.querySelector('.doc-content')?.innerHTML).toContain('color:#000000')
      })
      expect(host.querySelector('[data-reader="loading"]')).toBeNull()
      expect(iframe.getAttribute('srcdoc')).toBe(initialSrcDoc)
      expect(idoc.querySelector('.doc-content')?.textContent).toContain('新手改版：D1激活率 28.1% → 35.5%')
      expect(y).toBeGreaterThan(100)
    } finally {
      act(() => root.unmount())
      host.remove()
    }
  })

  it('replaces blank placeholder when a Markdown doc gains a leading H1 and inline TOC in place', () => {
    const blankDoc: DocDocument = {
      schemaVersion: 1,
      workId: 'w-md-blank',
      format: 'markdown',
      lang: 'zh-CN',
      epoch: 1,
      revision: 1,
      updatedAt: '2026-12-26T00:00:00.000Z',
      blocks: [
        { id: 'b0', revision: 1, kind: 'paragraph', leaf: { id: 'l0', runs: [{ text: '', marks: [] }] } },
      ],
    }
    const filledDoc: DocDocument = {
      ...blankDoc,
      revision: 2,
      blocks: [
        { id: 'b1', revision: 2, kind: 'heading', level: 1, leaf: { id: 'l1', runs: [{ text: 'DeepSeek Harness 介绍', marks: [] }] } },
        { id: 'b2', revision: 2, kind: 'heading', level: 2, leaf: { id: 'l2', runs: [{ text: '核心架构', marks: [] }] } },
        { id: 'b3', revision: 2, kind: 'paragraph', leaf: { id: 'l3', runs: [{ text: '一切皆插件的架构设计。', marks: [] }] } },
      ],
    }
    const initialHtml = renderDocument(blankDoc, '测试文档', undefined, { annotate: true, trusted: true })
      .replace('<div class="doc-content">', '<div class="doc-content"><div class="doc-empty-hint"><strong>准备开始创作</strong></div>')
    const nextHtml = renderDocument(filledDoc, '测试文档', undefined, { annotate: true, trusted: true })
    const idoc = new DOMParser().parseFromString(initialHtml, 'text/html')

    expect(idoc.querySelector('.doc-doc-title')).not.toBeNull()
    expect(idoc.querySelector('.doc-empty-hint')).not.toBeNull()

    expect(patchIframeDocument(idoc, nextHtml)).toBe(true)
    expect(idoc.querySelector('.doc-doc-title')).toBeNull()
    expect(idoc.querySelector('.doc-empty-hint')).toBeNull()
    expect(idoc.querySelector('.doc-toc-inline')).not.toBeNull()
    expect(idoc.querySelector('.doc-content')?.textContent).toContain('DeepSeek Harness 介绍')
    expect(idoc.querySelector('.doc-content')?.textContent).toContain('一切皆插件的架构设计。')
    // Inline TOC must be placed before .doc-content, not appended after it.
    const sheetChildren = Array.from(idoc.querySelector('.doc-sheet')!.children).map(el => el.className)
    expect(sheetChildren.indexOf('doc-toc-inline')).toBeLessThan(sheetChildren.indexOf('doc-content'))
  })
})
