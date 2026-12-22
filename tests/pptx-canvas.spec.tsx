// @vitest-environment happy-dom
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { DocCanvas } from '../src/shell/doc-canvas.js'
import { DocReader, patchIframeDocument } from '../src/shell/doc-reader.js'
import { SentQuotesOverlay, type SentQuoteRecord } from '../src/shell/doc-sent-quotes.js'
import { captureRanges, captureTableScopeAnchor, sameLevelTextHost } from '../src/shell/doc-selection.js'
import { latestWrite } from '../src/shell/chat-proposals.js'
import { DocList, NewDocDialog } from '../src/shell/doc-list.js'
import { docFormats } from '../src/modules/office/channels/doc/adapters.js'
import { newWork, withDocFormat } from '../src/shared/work.js'
import { zh, type StudioKey } from '../src/shell/locales.js'
import type { StudioApi } from '../src/shell/api.js'
import type { DocDocument } from '../src/shared/doc.js'

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true
let root: Root | undefined
afterEach(() => {
  if (root) act(() => root?.unmount())
  root = undefined
  document.body.replaceChildren()
  vi.restoreAllMocks()
})

const TINY_PNG_B64 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=='

describe('PowerPoint (.pptx) UI: dialog, list badge, canvas switcher, and slide preview', () => {
  it('allows creating a PPT presentation from NewDocDialog and shows PPTX badge in DocList', async () => {
    const work = withDocFormat(newWork('doc', 'doc-p1', '季度总结'), 'pptx')
    const createDocWork = vi.fn(async (_opId, format, title, sessionId) => ({
      work: withDocFormat({ ...newWork('doc', 'doc-p1', title), sessionId }, format),
      document: { schemaVersion: 1 as const, workId: 'doc-p1', format, lang: 'zh-CN', epoch: 1, revision: 1, updatedAt: new Date().toISOString(), blocks: [] },
    }))
    const api = {
      listDocFormats: vi.fn(async () => docFormats),
      createSession: vi.fn(async () => 'sess-p1'),
      createDocWork,
    } as unknown as StudioApi

    const onCreated = vi.fn()
    root = createRoot(document.body.appendChild(document.createElement('div')))
    await act(async () => {
      root!.render(<NewDocDialog t={(k: StudioKey) => zh[k]} api={api} works={[]} onCancel={() => {}} onCreated={onCreated} />)
    })

    const pptRadio = document.querySelector<HTMLInputElement>('label[data-format="pptx"] input[type="radio"]')!
    expect(pptRadio.disabled).toBe(false)
    await act(async () => { pptRadio.click() })
    const submitBtn = [...document.querySelectorAll('button[type="submit"]')][0]!
    expect(submitBtn.textContent?.trim()).toBe('创建 PPT')

    await act(async () => {
      document.querySelector('form')!.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }))
    })
    expect(createDocWork).toHaveBeenCalledWith(expect.any(String), 'pptx', '未命名文档', 'sess-p1')
    expect(onCreated).toHaveBeenCalled()

    await act(async () => {
      root!.render(
        <DocList
          t={(k: StudioKey) => zh[k]}
          works={[work]}
          controls={{
            editingId: undefined, draftTitle: '', confirmId: undefined,
            onEdit: () => {}, onDraftTitle: () => {}, onSaveTitle: () => {},
            onCancelEdit: () => {}, onAskDelete: () => {}, onConfirmDelete: () => {}, onCancelDelete: () => {},
          }}
          canvas={false}
          loading={false}
          failed={false}
          onOpen={() => {}}
          onCopy={async () => {}}
          onReload={() => {}}
        />,
      )
    })
    expect(document.querySelector('[data-format="pptx"]')?.textContent).toBe('PPTX')
  })

  it('renders PPTX badge, Edit/Slides switcher, PNG slide gallery, and graceful degradation without officeKit', async () => {
    const work = withDocFormat(newWork('doc', 'doc-p2', '发布会演示'), 'pptx')
    const doc: DocDocument = {
      schemaVersion: 1, workId: work.id, format: 'pptx', lang: 'zh-CN', epoch: 1, revision: 1,
      updatedAt: new Date().toISOString(),
      blocks: [
        { id: 'sld-256', kind: 'slide', slideId: '256', index: 1, layout: 'Title Slide', revision: 1, author: 'human', updatedAt: new Date().toISOString() },
        { id: 's256-sp2-p0', kind: 'heading', level: 1, leaf: { id: 's256-sp2-p0-L', runs: [{ text: '标题页', marks: [] }] }, revision: 1, author: 'human', updatedAt: new Date().toISOString() },
      ],
    }
    const renderPptxPreview = vi.fn(async () => ({
      available: true,
      mode: 'images' as const,
      pageCount: 2,
      missingFonts: ['SimSun'],
      slides: [
        { page: 1, pngBase64: TINY_PNG_B64, width: 1280, height: 720 },
        { page: 2, pngBase64: TINY_PNG_B64, width: 1280, height: 720 },
      ],
    }))
    const api = {
      readDoc: vi.fn(async () => doc),
      listDocVersions: vi.fn(async () => []),
      renderPptxPreview,
      exportDoc: vi.fn(async () => ({ filename: '发布会演示.pptx', html: '', mime: 'application/vnd.openxmlformats-officedocument.presentationml.presentation', base64: TINY_PNG_B64 })),
    } as unknown as StudioApi

    root = createRoot(document.body.appendChild(document.createElement('div')))
    await act(async () => {
      root!.render(<DocCanvas api={api} work={work} zh={true} onBack={() => {}} onWork={() => {}} />)
    })

    expect(document.querySelector('.ms-doc-format')?.textContent).toBe('PPTX')
    const tabs = [...document.querySelectorAll<HTMLButtonElement>('[role=tab]')].map(el => el.textContent?.trim())
    expect(tabs).toEqual(['协作编辑', '幻灯片预览'])
    expect(document.querySelector('.ms-doc-open')).toBeNull()

    const slidesTab = [...document.querySelectorAll<HTMLButtonElement>('[role=tab]')].find(el => el.textContent?.trim() === '幻灯片预览')!
    await act(async () => { slidesTab.click() })
    expect(renderPptxPreview).toHaveBeenCalledWith(work.id, 1)
    expect(document.body.textContent).toContain('第 1 / 2 页')
    expect(document.body.textContent).toContain('SimSun')

    const nextBtn = [...document.querySelectorAll('button')].find(el => el.textContent?.trim() === '下一页')!
    await act(async () => { nextBtn.click() })
    expect(document.body.textContent).toContain('第 2 / 2 页')

    // Graceful degradation when officeKit is absent
    const apiNoKit = {
      readDoc: vi.fn(async () => doc),
      listDocVersions: vi.fn(async () => []),
      renderPptxPreview: vi.fn(async () => ({ available: false })),
    } as unknown as StudioApi
    await act(async () => {
      root!.render(<DocCanvas api={apiNoKit} work={{ ...work, id: 'doc-p3' }} zh={true} onBack={() => {}} onWork={() => {}} />)
    })
    const tab2 = [...document.querySelectorAll<HTMLButtonElement>('[role=tab]')].find(el => el.textContent?.trim() === '幻灯片预览')!
    await act(async () => { tab2.click() })
    expect(document.body.textContent).toContain('未启用幻灯片渲染引擎')
  })

  it('recognizes matrix_studio_edit_pptx applied results directly without manual write confirmation', () => {
    const entries = [
      { type: 'event' as const, event: { type: 'turn/start', sessionId: 's1', seq: 1 } },
      { type: 'event' as const, event: { type: 'tool/call', sessionId: 's1', seq: 2, data: { callId: 'c1', toolName: 'matrix_studio_edit_pptx' } } },
      { type: 'event' as const, event: { type: 'tool/result', sessionId: 's1', seq: 3, data: { callId: 'c1', meta: { mode: 'deck', applied: true, revision: 2, workId: 'doc-p1' } } } },
      { type: 'event' as const, event: { type: 'assistant/message', sessionId: 's1', seq: 4, data: { message: { id: 'm1', content: '已生成 3 页演示文稿。' } } } },
      { type: 'event' as const, event: { type: 'turn/end', sessionId: 's1', seq: 5, data: { reason: { kind: 'completed' } } } },
    ]
    expect(latestWrite(entries, 's1')).toEqual({ kind: 'applied', key: 'seq:3', revision: 2, workId: 'doc-p1' })
  })

  it('supports PDF fallback iframe, keyboard slide nav, and revokes object URLs on unmount', async () => {
    const createdUrls: string[] = []
    let urlSeq = 0
    vi.spyOn(URL, 'createObjectURL').mockImplementation(() => {
      const url = `blob:mock-${++urlSeq}`
      createdUrls.push(url)
      return url
    })
    const revokeSpy = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {})

    const work = withDocFormat(newWork('doc', 'doc-p4', '键盘与回收测试'), 'pptx')
    const doc: DocDocument = {
      schemaVersion: 1, workId: work.id, format: 'pptx', lang: 'zh-CN', epoch: 1, revision: 1,
      updatedAt: new Date().toISOString(),
      blocks: [
        { id: 'sld-256', kind: 'slide', slideId: '256', index: 1, layout: 'Title Slide', revision: 1, author: 'human', updatedAt: new Date().toISOString() },
        { id: 's256-sp2-p0', kind: 'heading', level: 1, leaf: { id: 's256-sp2-p0-L', runs: [{ text: '第一页', marks: [] }] }, revision: 1, author: 'human', updatedAt: new Date().toISOString() },
      ],
    }

    // 1. Image gallery + ArrowRight / ArrowLeft keyboard navigation + unmount URL revocation
    const apiImages = {
      readDoc: vi.fn(async () => doc),
      listDocVersions: vi.fn(async () => []),
      renderPptxPreview: vi.fn(async () => ({
        available: true,
        mode: 'images' as const,
        pageCount: 2,
        slides: [
          { page: 1, pngBase64: TINY_PNG_B64, width: 1280, height: 720 },
          { page: 2, pngBase64: TINY_PNG_B64, width: 1280, height: 720 },
        ],
      })),
    } as unknown as StudioApi

    root = createRoot(document.body.appendChild(document.createElement('div')))
    await act(async () => {
      root!.render(<DocCanvas api={apiImages} work={work} zh={true} onBack={() => {}} onWork={() => {}} />)
    })
    const slidesTab1 = [...document.querySelectorAll<HTMLButtonElement>('[role=tab]')].find(el => el.textContent?.trim() === '幻灯片预览')!
    await act(async () => { slidesTab1.click() })
    const previewEl = document.querySelector<HTMLElement>('.ms-pptx-preview')!
    expect(document.activeElement).toBe(previewEl)
    expect(document.body.textContent).toContain('第 1 / 2 页')
    await act(async () => {
      previewEl.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }))
    })
    expect(document.body.textContent).toContain('第 2 / 2 页')
    await act(async () => {
      previewEl.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true, cancelable: true }))
    })
    expect(document.body.textContent).toContain('第 1 / 2 页')

    const slideUrls = [...createdUrls]
    expect(slideUrls).toHaveLength(2)
    act(() => root!.unmount())
    for (const u of slideUrls) expect(revokeSpy).toHaveBeenCalledWith(u)

    // 2. PDF fallback iframe when renderPptxPreview returns mode: 'pdf'
    const apiPdf = {
      readDoc: vi.fn(async () => doc),
      listDocVersions: vi.fn(async () => []),
      renderPptxPreview: vi.fn(async () => ({
        available: true,
        mode: 'pdf' as const,
        pdfBase64: TINY_PNG_B64,
        missingFonts: ['SimHei'],
      })),
    } as unknown as StudioApi

    root = createRoot(document.body.appendChild(document.createElement('div')))
    await act(async () => {
      root!.render(<DocCanvas api={apiPdf} work={{ ...work, id: 'doc-p5' }} zh={true} onBack={() => {}} onWork={() => {}} />)
    })
    const slidesTab2 = [...document.querySelectorAll<HTMLButtonElement>('[role=tab]')].find(el => el.textContent?.trim() === '幻灯片预览')!
    await act(async () => { slidesTab2.click() })
    const pdfFrame = document.querySelector<HTMLIFrameElement>('iframe[title="PPT 分页预览"]')
    expect(pdfFrame).not.toBeNull()
    expect(document.body.textContent).toContain('SimHei')
  })

  it('ignores [data-slide] headers in DocReader pickMode so they cannot be picked for quote', async () => {
    const doc: DocDocument = {
      schemaVersion: 1, workId: 'doc-p6', format: 'pptx', lang: 'zh-CN', epoch: 1, revision: 1,
      updatedAt: new Date().toISOString(),
      blocks: [
        { id: 'sld-256', kind: 'slide', slideId: '256', index: 1, layout: 'Title Slide', revision: 1, author: 'human', updatedAt: new Date().toISOString() },
        { id: 's256-sp2-p0', kind: 'heading', level: 1, leaf: { id: 's256-sp2-p0-L', runs: [{ text: '标题正文', marks: [] }] }, revision: 1, author: 'human', updatedAt: new Date().toISOString() },
      ],
    }
    const stubApi = { getDocThumbnail: vi.fn(async () => '') } as unknown as StudioApi
    root = createRoot(document.body.appendChild(document.createElement('div')))
    await act(async () => {
      root!.render(<DocReader api={stubApi} doc={doc} title="拾取测试" zh={true} pickMode={true} onAppend={() => {}} />)
    })
    await vi.waitFor(() => {
      expect(document.querySelector('iframe.ms-doc-reader-frame')).not.toBeNull()
    })
    const iframe = document.querySelector<HTMLIFrameElement>('iframe.ms-doc-reader-frame')!
    const idoc = iframe.contentDocument!
    if (!idoc.querySelector('.doc-shell')) {
      idoc.open()
      idoc.write(iframe.getAttribute('srcdoc') ?? '')
      idoc.close()
    }
    await act(async () => {
      iframe.dispatchEvent(new Event('load'))
    })
    const slideEl = idoc.querySelector<HTMLElement>('[data-slide]')!
    expect(slideEl).not.toBeNull()
    await act(async () => {
      slideEl.dispatchEvent(new MouseEvent('mousemove', { bubbles: true }))
      slideEl.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }))
    })
    const overlay = idoc.querySelector<HTMLElement>('.ms-pick-overlay')
    expect(overlay?.style.display ?? 'none').not.toBe('block')
    expect(document.querySelector('.ms-doc-bar')).toBeNull()
  })

  it('renders collaborative PPTX slides as 16:9 cards with selection, table picking, in-place diff, and flow fallback', async () => {
    const now = new Date().toISOString()
    const slideDoc: DocDocument = {
      schemaVersion: 1,
      workId: 'doc-slides',
      format: 'pptx',
      lang: 'zh-CN',
      epoch: 1,
      revision: 1,
      updatedAt: now,
      blocks: [
        {
          id: 'sld-256',
          kind: 'slide',
          slideId: '256',
          index: 1,
          layout: 'Title Slide',
          bg: '102A43',
          notes: '开场说明',
          ratio: 1.7778,
          boxes: [
            { id: 'bx-deco', x: 6.25, y: 31.35, w: 9.02, h: 1.02, fill: '2B7CD3', blockIds: [] },
            { id: 'bx-title', x: 6.25, y: 34.7, w: 87.5, h: 19.68, valign: 'ctr', blockIds: ['s256-sp3-p0'], paraMeta: [{ fontPt: 40 }] },
          ],
          revision: 1,
          author: 'import',
          updatedAt: now,
        },
        {
          id: 's256-sp3-p0',
          kind: 'heading',
          level: 1,
          leaf: { id: 's256-sp3-p0-L', runs: [{ text: '2026 产品战略', marks: [{ type: 'color', hex: 'FFFFFF' }] }] },
          revision: 1,
          author: 'import',
          updatedAt: now,
        },
        {
          id: 'sld-257',
          kind: 'slide',
          slideId: '257',
          index: 2,
          layout: 'Title and Content',
          bg: 'FFFFFF',
          ratio: 1.7778,
          boxes: [
            { id: 'bx-tbl', x: 6.25, y: 22.75, w: 87.5, h: 62.7, blockIds: ['s257-tbl4'] },
          ],
          revision: 1,
          author: 'import',
          updatedAt: now,
        },
        {
          id: 's257-tbl4',
          kind: 'table',
          headers: true,
          rows: [
            [{ id: 'c00', runs: [{ text: '指标', marks: [] }] }, { id: 'c01', runs: [{ text: '数值', marks: [] }] }],
            [{ id: 'c10', runs: [{ text: '收入', marks: [] }] }, { id: 'c11', runs: [{ text: '100万', marks: [] }] }],
          ],
          revision: 1,
          author: 'import',
          updatedAt: now,
        },
      ],
    }

    const stubApi = { getDocThumbnail: vi.fn(async () => '') } as unknown as StudioApi
    root = createRoot(document.body.appendChild(document.createElement('div')))
    await act(async () => {
      root!.render(<DocReader api={stubApi} doc={slideDoc} title="战略演示" zh={true} />)
    })
    await vi.waitFor(() => {
      expect(document.querySelector('iframe.ms-doc-reader-frame')).not.toBeNull()
    })
    const iframe = document.querySelector<HTMLIFrameElement>('iframe.ms-doc-reader-frame')!
    const idoc = iframe.contentDocument!
    if (!idoc.querySelector('.doc-slide-stage')) {
      idoc.open()
      idoc.write(iframe.getAttribute('srcdoc') ?? '')
      idoc.close()
    }

    const cards = idoc.querySelectorAll<HTMLElement>('.doc-slide-card')
    expect(cards).toHaveLength(2)
    const stage1 = idoc.querySelector<HTMLElement>('[data-slide-stage="256"]')!
    expect(stage1.dataset.tone).toBe('dark')
    expect(stage1.getAttribute('style')).toContain('--slide-bg:#102A43')
    expect(stage1.querySelector('.doc-slide-deco')).not.toBeNull()
    expect(cards[0]!.querySelector('.doc-slide-notes')?.textContent).toContain('开场说明')

    // Selection & same-level manual editing work inside positioned slide boxes
    const contentRoot = idoc.querySelector<HTMLElement>('.doc-content')!
    const titleEl = idoc.querySelector<HTMLElement>('[data-block="s256-sp3-p0"]')!
    const titleTextNode = titleEl.querySelector('span')!.firstChild!
    const selRange = idoc.createRange()
    selRange.setStart(titleTextNode, 0)
    selRange.setEnd(titleTextNode, 4)
    expect(sameLevelTextHost(contentRoot, selRange)).toBe(titleEl)
    const captured = captureRanges(contentRoot, slideDoc.blocks, selRange, [], true)
    expect(captured).toHaveLength(1)
    expect(captured[0]?.quote).toBe('2026')

    // Table row picking works inside slide box
    const tblEl = idoc.querySelector<HTMLTableElement>('[data-block="s257-tbl4"]')!
    const rowAnchor = captureTableScopeAnchor(contentRoot, slideDoc.blocks[3]!, tblEl, 'row', 1, 0, [], true)
    expect(rowAnchor?.quote).toBe('收入 | 100万')

    // In-place diff preserves untouched slide 1 card identity when slide 2 updates
    const slide1Before = cards[0]!
    const nextDoc: DocDocument = {
      ...slideDoc,
      revision: 2,
      blocks: slideDoc.blocks.map(b => b.id === 's257-tbl4' && b.kind === 'table'
        ? {
            ...b,
            revision: 2,
            rows: [
              b.rows[0]!,
              [{ id: 'c10', runs: [{ text: '收入', marks: [] }] }, { id: 'c11', runs: [{ text: '200万', marks: [] }] }],
            ],
          }
        : b),
    }
    const { renderDocument } = await import('../src/shared/doc-sanitize.js')
    const nextHtml = renderDocument(nextDoc, '战略演示', undefined, { annotate: true })
    expect(patchIframeDocument(idoc, nextHtml)).toBe(true)
    expect(idoc.querySelectorAll('.doc-slide-card')[0]).toBe(slide1Before)
    expect(idoc.querySelector('[data-block="s257-tbl4"]')?.textContent).toContain('200万')

    // Legacy PPTX block without boxes falls back to .doc-slide-flow inside 16:9 stage
    const legacyDoc: DocDocument = {
      ...slideDoc,
      blocks: [
        { id: 'sld-old', kind: 'slide', slideId: '300', index: 1, layout: 'Title Slide', revision: 1, author: 'import', updatedAt: now },
        { id: 'old-h1', kind: 'heading', level: 1, leaf: { id: 'old-h1-L', runs: [{ text: '旧版标题', marks: [] }] }, revision: 1, author: 'import', updatedAt: now },
      ],
    }
    const legacyHtml = renderDocument(legacyDoc, '旧版演示', undefined, { annotate: true })
    expect(legacyHtml).toContain('class="doc-slide-flow" data-slide-cover="true"')
    expect(legacyHtml).toContain('旧版标题')
  })

  it('quotes newly inserted PPTX paragraph, heading, and image blocks in pickMode and ignores opaque blocks', async () => {
    const { renderDocument, validateSelection } = await import('../src/shared/doc-sanitize.js')
    const now = new Date().toISOString()
    const sha = 'a'.repeat(64)
    const initialDoc: DocDocument = {
      schemaVersion: 1,
      workId: 'doc-pick',
      format: 'pptx',
      lang: 'zh-CN',
      epoch: 1,
      revision: 1,
      updatedAt: now,
      blocks: [
        { id: 'sld-1', kind: 'slide', slideId: '1', index: 1, layout: 'Title Slide', ratio: 1.7778, boxes: [], revision: 1, author: 'import', updatedAt: now },
        { id: 's1-h1', kind: 'heading', level: 1, leaf: { id: 's1-h1-L', runs: [{ text: '封面', marks: [] }] }, revision: 1, author: 'import', updatedAt: now },
      ],
    }
    const insertedDoc: DocDocument = {
      ...initialDoc,
      revision: 2,
      blocks: [
        ...initialDoc.blocks,
        {
          id: 'sld-4',
          kind: 'slide',
          slideId: '4',
          index: 2,
          layout: 'Title and Content',
          ratio: 1.7778,
          boxes: [
            { id: 'bx-h', x: 6, y: 8, w: 88, h: 12, blockIds: ['s4-h1'] },
            { id: 'bx-p', x: 6, y: 24, w: 40, h: 45, blockIds: ['s4-p1'] },
            { id: 'bx-img', x: 50, y: 24, w: 80, h: 45, blockIds: ['s4-img1'] },
            { id: 'bx-op', x: 6, y: 74, w: 88, h: 14, blockIds: ['s4-op1'] },
          ],
          revision: 2,
          author: 'agent',
          updatedAt: now,
        },
        { id: 's4-h1', kind: 'heading', level: 1, leaf: { id: 's4-h1-L', runs: [{ text: '关键指标前后对比', marks: [] }] }, revision: 2, author: 'agent', updatedAt: now },
        { id: 's4-p1', kind: 'paragraph', leaf: { id: 's4-p1-L', runs: [{ text: '读图：会员活动周试用转付费率 6.0%→9.1%。', marks: [] }] }, revision: 2, author: 'agent', updatedAt: now },
        { id: 's4-img1', kind: 'image', assetId: sha, alt: '幻灯片对比图', caption: { id: 's4-img1-cap', runs: [] }, revision: 2, author: 'agent', updatedAt: now },
        { id: 's4-op1', kind: 'opaque', ooxmlKind: 'chart', summary: '原生图表', revision: 2, author: 'agent', updatedAt: now },
      ],
    }

    const imgBoxHtml = renderDocument(insertedDoc, '测试', () => `data:image/png;base64,${TINY_PNG_B64}`, { annotate: true })
    // Box width is clamped to 100 - x (100 - 50 = 50%) so wide images do not clip off the right edge
    expect(imgBoxHtml).toContain('left:50%;top:24%;width:50%;height:45%')

    const onAppend = vi.fn()
    const stubApi = {
      getDocThumbnail: vi.fn(async () => `data:image/png;base64,${TINY_PNG_B64}`),
      getDocAsset: vi.fn(async () => ({
        assetId: sha, sha256: sha, mime: 'image/png' as const, width: 1, height: 1, alt: '',
      })),
    } as unknown as StudioApi

    root = createRoot(document.body.appendChild(document.createElement('div')))
    await act(async () => {
      root!.render(<DocReader api={stubApi} doc={initialDoc} title="测试" zh={true} pickMode={true} onAppend={onAppend} />)
    })
    await vi.waitFor(() => {
      expect(document.querySelector('iframe.ms-doc-reader-frame')).not.toBeNull()
    })
    const iframe = document.querySelector<HTMLIFrameElement>('iframe.ms-doc-reader-frame')!
    const idoc = iframe.contentDocument!
    if (!idoc.querySelector('.doc-slide-stage')) {
      idoc.open()
      idoc.write(iframe.getAttribute('srcdoc') ?? '')
      idoc.close()
    }
    await act(async () => {
      iframe.dispatchEvent(new Event('load'))
    })

    // Simulate live AI insertion of slide 4 via DocReader re-render + patchIframeDocument
    await act(async () => {
      root!.render(<DocReader api={stubApi} doc={insertedDoc} title="测试" zh={true} pickMode={true} onAppend={onAppend} />)
    })
    await vi.waitFor(() => {
      expect(idoc.querySelector('[data-block="s4-p1"]')).not.toBeNull()
    })

    const mockRect = { top: 80, left: 20, bottom: 180, right: 320, width: 300, height: 100, x: 20, y: 80, toJSON() { return {} } } as DOMRect

    // 1. Pick newly inserted paragraph and add to chat
    const pEl = idoc.querySelector<HTMLElement>('[data-block="s4-p1"]')!
    pEl.getBoundingClientRect = () => mockRect
    await act(async () => {
      pEl.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }))
    })
    const addParaBtn = document.querySelector<HTMLButtonElement>('.ms-doc-reader-bar-add')!
    expect(addParaBtn).not.toBeNull()
    await act(async () => {
      addParaBtn.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true }))
    })
    expect(onAppend).toHaveBeenCalledTimes(1)
    const [paraRanges] = onAppend.mock.calls[0]!
    expect(paraRanges).toHaveLength(1)
    expect(paraRanges[0]).toMatchObject({ blockId: 's4-p1', leafId: 's4-p1-L', quote: '读图：会员活动周试用转付费率 6.0%→9.1%。' })
    expect(() => validateSelection(insertedDoc, {
      id: 'sel-p', workId: 'doc-pick', epoch: 1, revisionSnapshot: 2,
      ranges: paraRanges, images: [], createdAt: now,
    })).not.toThrow()

    // 2. Pick heading and add to chat
    const hEl = idoc.querySelector<HTMLElement>('[data-block="s4-h1"]')!
    hEl.getBoundingClientRect = () => mockRect
    await act(async () => {
      hEl.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }))
    })
    const addHeadBtn = document.querySelector<HTMLButtonElement>('.ms-doc-reader-bar-add')!
    await act(async () => {
      addHeadBtn.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true }))
    })
    expect(onAppend).toHaveBeenCalledTimes(2)
    const [headRanges] = onAppend.mock.calls[1]!
    expect(headRanges[0]).toMatchObject({ blockId: 's4-h1', leafId: 's4-h1-L', quote: '关键指标前后对比' })
    expect(() => validateSelection(insertedDoc, {
      id: 'sel-h', workId: 'doc-pick', epoch: 1, revisionSnapshot: 2,
      ranges: headRanges, images: [], createdAt: now,
    })).not.toThrow()

    // 3. Pick image via <figure> wrapper; alt must come from block.alt (not empty asset.alt)
    const figEl = idoc.querySelector<HTMLElement>('figure[data-block="s4-img1"]')!
    const imgEl = figEl.querySelector<HTMLImageElement>('img')!
    imgEl.getBoundingClientRect = () => mockRect
    await act(async () => {
      figEl.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }))
    })
    const addImgBtn = document.querySelector<HTMLButtonElement>('.ms-doc-reader-bar-add')!
    await act(async () => {
      addImgBtn.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true }))
    })
    await vi.waitFor(() => {
      expect(onAppend).toHaveBeenCalledTimes(3)
    })
    const [, pickedImages] = onAppend.mock.calls[2]!
    expect(pickedImages[0]).toMatchObject({ blockId: 's4-img1', assetId: sha, alt: '幻灯片对比图' })
    expect(() => validateSelection(insertedDoc, {
      id: 'sel-i', workId: 'doc-pick', epoch: 1, revisionSnapshot: 2,
      ranges: [], images: pickedImages, createdAt: now,
    })).not.toThrow()

    // 4. Opaque block click is ignored in pickMode
    const opEl = idoc.querySelector<HTMLElement>('[data-block="s4-op1"]')!
    opEl.getBoundingClientRect = () => mockRect
    await act(async () => {
      opEl.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }))
    })
    expect(document.querySelector('.ms-doc-reader-bar')).toBeNull()
  })

  it('syncs DocCanvas from DocStore when a quoted mode="replace" tool result omits meta.applied', async () => {
    const now = new Date().toISOString()
    const work = withDocFormat({ ...newWork('doc', 'doc-sync-1', '同步测试'), sessionId: 'sess-sync' }, 'pptx')
    const v1: DocDocument = {
      schemaVersion: 1, workId: work.id, format: 'pptx', lang: 'zh-CN', epoch: 1, revision: 1, updatedAt: now,
      blocks: [
        { id: 'sld-4', kind: 'slide', slideId: '4', index: 1, layout: 'Title and Content', ratio: 1.7778, boxes: [{ id: 'bx-p', x: 6, y: 20, w: 50, h: 40, blockIds: ['s4-p1'] }], revision: 1, author: 'import', updatedAt: now },
        { id: 's4-p1', kind: 'paragraph', leaf: { id: 's4-p1-L', runs: [{ text: '旧版排版文字', marks: [] }] }, revision: 1, author: 'import', updatedAt: now },
      ],
    }
    const v2: DocDocument = {
      ...v1, revision: 2, updatedAt: new Date(Date.now() + 1000).toISOString(),
      blocks: [
        v1.blocks[0]!,
        { id: 's4-p1', kind: 'paragraph', leaf: { id: 's4-p1-L', runs: [{ text: '优化后的竖向排版结论', marks: [] }] }, revision: 2, author: 'agent', updatedAt: new Date(Date.now() + 1000).toISOString() },
      ],
    }

    let listener: (() => void) | undefined
    const entries: Array<{ type: 'event'; event: Record<string, unknown> }> = []
    const readDoc = vi.fn(async () => entries.length > 0 ? v2 : v1)
    const mirror = {
      window: () => ({ entries }),
      subscribe: (_sid: string, cb: () => void) => { listener = cb; return () => { listener = undefined } },
      prompt: vi.fn(async () => {}),
    }
    const api = {
      readDoc,
      listDocVersions: vi.fn(async () => []),
      getDocThumbnail: vi.fn(async () => ''),
      mirror,
    } as unknown as StudioApi

    root = createRoot(document.body.appendChild(document.createElement('div')))
    await act(async () => {
      root!.render(<DocCanvas api={api} work={work} zh={true} onBack={() => {}} onWork={() => {}} />)
    })
    await vi.waitFor(() => {
      expect(document.querySelector('iframe.ms-doc-reader-frame')).not.toBeNull()
    })
    const iframe = document.querySelector<HTMLIFrameElement>('iframe.ms-doc-reader-frame')!
    const idoc = iframe.contentDocument!
    if (!idoc.querySelector('[data-block="s4-p1"]')) {
      idoc.open()
      idoc.write(iframe.getAttribute('srcdoc') ?? '')
      idoc.close()
    }
    expect(idoc.querySelector('[data-block="s4-p1"]')?.textContent).toBe('旧版排版文字')

    // Emit a quoted tool/call (mode: "replace") + tool/result WITHOUT meta.applied
    entries.push(
      { type: 'event', event: { type: 'turn/start', sessionId: 'sess-sync', seq: 1 } },
      { type: 'event', event: { type: 'tool/call', sessionId: 'sess-sync', seq: 2, data: { callId: 'c1', toolName: 'matrix_studio_edit_pptx', arguments: { mode: 'replace', edits: [{ target: 1, text: '优化后的竖向排版结论' }] } } } },
      { type: 'event', event: { type: 'tool/result', sessionId: 'sess-sync', seq: 3, data: { callId: 'c1', toolName: 'matrix_studio_edit_pptx', content: [{ type: 'text', text: '已完成修改' }] } } },
      { type: 'event', event: { type: 'turn/end', sessionId: 'sess-sync', seq: 4, data: { reason: { kind: 'completed' } } } },
    )
    await act(async () => {
      listener?.()
    })
    await vi.waitFor(() => {
      expect(idoc.querySelector('[data-block="s4-p1"]')?.textContent).toBe('优化后的竖向排版结论')
    })
    expect(document.querySelector('.ms-doc-history')?.textContent?.trim()).toBe('v2')
  })

  it('prevents SentQuotesOverlay MutationObserver loops on empty/duplicate prompts and streaming characterData', async () => {
    const stage = document.createElement('div')
    const native = document.createElement('div')
    native.className = 'ms-doc-chat-native'
    const userBubble1 = document.createElement('div')
    userBubble1.dataset.role = 'user'
    userBubble1.textContent = '优化下排版'
    const userBubble2 = document.createElement('div')
    userBubble2.dataset.role = 'user'
    userBubble2.textContent = '优化下排版'
    const assistantBubble = document.createElement('div')
    assistantBubble.dataset.role = 'assistant'
    const streamText = document.createTextNode('正在思考')
    assistantBubble.appendChild(streamText)
    native.append(userBubble1, userBubble2, assistantBubble)
    stage.appendChild(native)
    document.body.appendChild(stage)

    const records: SentQuoteRecord[] = [
      { id: 'rec-empty-1', messageText: '', items: [{ kind: 'text', rangeId: 'r1', quote: '引用1' }] },
      { id: 'rec-empty-2', messageText: '', items: [{ kind: 'text', rangeId: 'r2', quote: '引用2' }] },
      { id: 'rec-dup-1', messageText: '优化下排版', items: [{ kind: 'text', rangeId: 'r3', quote: '摘录A' }] },
      { id: 'rec-dup-2', messageText: '优化下排版', items: [{ kind: 'text', rangeId: 'r4', quote: '摘录B' }] },
    ]
    const stageRef = { current: stage }

    let observedMutations = 0
    const spyObserver = new MutationObserver(list => { observedMutations += list.length })
    spyObserver.observe(native, { childList: true, subtree: true })

    const mountDiv = document.createElement('div')
    document.body.appendChild(mountDiv)
    root = createRoot(mountDiv)
    await act(async () => {
      root!.render(<SentQuotesOverlay stageRef={stageRef} records={records} zh={true} />)
    })

    // Simulate rapid streaming characterData updates
    for (let i = 0; i < 20; i++) {
      streamText.nodeValue = `正在生成第 ${i} 段文字…`
    }
    await new Promise(resolve => setTimeout(resolve, 40))
    const mutationsAfterSettle = observedMutations
    await new Promise(resolve => setTimeout(resolve, 40))
    spyObserver.disconnect()

    // No runaway MutationObserver loop after settling
    expect(observedMutations).toBe(mutationsAfterSettle)
    expect(userBubble1.querySelectorAll('.ms-doc-inline-quotes').length).toBeLessThanOrEqual(1)
    expect(userBubble2.querySelectorAll('.ms-doc-inline-quotes').length).toBeLessThanOrEqual(1)
  })
})
