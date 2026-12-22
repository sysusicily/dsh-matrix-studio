// @vitest-environment happy-dom
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { WorkStore } from '../src/host/store.js'
import { worksDirectory } from '../src/host/profile.js'
import { createBlankPptxParts, buildSlideXml, layoutIndexFor } from '../src/host/pptx/pptx-template.js'
import { addSlidesBatchToDeck, listSlides, validateAndPackPptx } from '../src/host/pptx/pptx-ooxml.js'
import { projectPptx } from '../src/host/pptx/pptx-project.js'
import { createBlankDocxParts } from '../src/host/docx/docx-template.js'
import { ensureParaIds, findParagraphById, indexParagraphsById, parseXmlStrict } from '../src/host/docx/docx-ooxml.js'
import { projectDocx } from '../src/host/docx/docx-project.js'
import { renderDocument } from '../src/shared/doc-sanitize.js'
import { patchIframeDocument } from '../src/shell/doc-reader.js'
import type { DocDocument } from '../src/shared/doc.js'

const dirs: string[] = []
afterEach(async () => {
  await Promise.all(dirs.splice(0).map(d => rm(d, { recursive: true, force: true })))
})

describe('office-doc-perf-2: OOXML fast-path, LRU/lock-free store, and deep slide DOM patch', () => {
  it('supports in-memory parts projection, batch slide insertion, and DOCX paraId indexing', async () => {
    const pptParts = createBlankPptxParts('批量测试', 'business')
    const added = addSlidesBatchToDeck(pptParts, 'end', undefined, [
      { slideXml: buildSlideXml({ layout: 'bullets', title: '第2页', bullets: ['条目A'] }, 'business'), layoutIndex: layoutIndexFor('bullets') },
      { slideXml: buildSlideXml({ layout: 'bullets', title: '第3页', bullets: ['条目B'] }, 'business'), layoutIndex: layoutIndexFor('bullets') },
    ])
    expect(added).toHaveLength(2)
    expect(listSlides(pptParts)).toHaveLength(3)
    const packed = validateAndPackPptx(pptParts)
    expect(packed.byteLength).toBeGreaterThan(0)
    // Direct in-memory parts projection (no extra unzip)
    const pptBlocks = await projectPptx(pptParts)
    expect(pptBlocks.filter(b => b.kind === 'slide')).toHaveLength(3)

    // DOCX direct parts + single-parse xmlDoc + paraId index
    const docxParts = createBlankDocxParts('第一段正文')
    const xmlDoc = parseXmlStrict(new TextDecoder().decode(docxParts['word/document.xml']), 'word/document.xml')
    ensureParaIds(xmlDoc)
    const index = indexParagraphsById(xmlDoc)
    expect(index.size).toBe(1)
    const [onlyId] = index.keys()
    expect(findParagraphById(xmlDoc, onlyId!, index)).toBeTruthy()
    const docxBlocks = await projectDocx(docxParts, { xmlDoc })
    expect(docxBlocks).toHaveLength(1)
  })

  it('invalidates LRU cache on cross-process writes and enforces bounded parts cache eviction', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'dsh-perf2-store-'))
    dirs.push(dir)
    const worksDir = worksDirectory(dir)
    const storeA = new WorkStore(worksDir)
    const storeB = new WorkStore(worksDir)

    const { work } = await storeA.docs.createDocWork('op-xproc', 'docx', '跨进程缓存测试', 'sess-xproc')
    const v1 = await storeA.docs.readDoc(work.id)
    expect(v1.revision).toBe(1)
    expect(storeA.docs.cacheStats().docCacheSize).toBe(1)

    // Separate store instance (simulating another process) commits v2
    const editRes = await storeB.docs.applyDocxToolEdit({
      mode: 'document',
      blocks: [{ kind: 'paragraph', text: '另一进程写入的内容' }],
    }, 'sess-xproc')
    expect(editRes.ok).toBe(true)

    // storeA detects HEAD.json mtime/size change and returns fresh v2
    const v2 = await storeA.docs.readDoc(work.id)
    expect(v2.revision).toBe(2)

    // Create 4 PPTX works and edit each to verify bounded partsCache (max 3 docs)
    for (let i = 1; i <= 4; i++) {
      const { work: pw } = await storeA.docs.createDocWork(`op-lru-${i}`, 'pptx', `PPT-${i}`, `sess-lru-${i}`)
      const res = await storeA.docs.applyPptxToolEdit({
        mode: 'deck',
        theme: 'business',
        slides: [{ layout: 'title', title: `Deck ${i}` }],
      }, `sess-lru-${i}`)
      expect(res.ok).toBe(true)
      expect(pw.id).toBeTruthy()
    }
    expect(storeA.docs.cacheStats().partsCacheSize).toBeLessThanOrEqual(3)
  })

  it('patches inside .doc-slide-card without replacing untouched blocks/images or rebuilding slides on add/delete', () => {
    const baseDoc: DocDocument = {
      schemaVersion: 1,
      workId: 'w-slide-patch',
      format: 'pptx',
      lang: 'zh-CN',
      epoch: 1,
      revision: 1,
      updatedAt: '2026-12-22T00:00:00.000Z',
      blocks: [
        { id: 'sld-256', revision: 1, author: 'agent', updatedAt: '2026-12-22T00:00:00.000Z', kind: 'slide', slideId: '256', index: 1, layout: 'Title' },
        { id: 's256-sp2-p0', revision: 1, author: 'agent', updatedAt: '2026-12-22T00:00:00.000Z', kind: 'heading', level: 1, leaf: { id: 's256-sp2-p0', runs: [{ text: '原标题', marks: [] }] } },
        { id: 's256-pic3', revision: 1, author: 'agent', updatedAt: '2026-12-22T00:00:00.000Z', kind: 'image', assetId: 'a'.repeat(64), alt: '配图', caption: { id: 'cap1', runs: [] } },
      ],
    }

    const htmlV1 = renderDocument(baseDoc, '测试PPT', id => `data:image/webp;base64,${id.slice(0, 8)}`, { annotate: true, trusted: true })
    // PPTX skips HTML componentCss (.hero-grid etc.)
    expect(htmlV1).not.toContain('.hero-grid')

    const idoc = new DOMParser().parseFromString(htmlV1, 'text/html')
    const slide1CardBefore = idoc.querySelector<HTMLElement>('[data-slide-frame="sld-256"]')!
    const imgBefore = slide1CardBefore.querySelector<HTMLImageElement>('img')!
    const titleBefore = slide1CardBefore.querySelector<HTMLElement>('[data-block="s256-sp2-p0"]')!
    expect(slide1CardBefore).toBeTruthy()
    expect(imgBefore).toBeTruthy()
    // Mark transient highlight attribute on image
    imgBefore.dataset.attached = ''

    // Edit ONLY the title on Slide 1 and ADD Slide 2
    const nextDoc: DocDocument = {
      ...baseDoc,
      revision: 2,
      blocks: [
        baseDoc.blocks[0]!,
        { id: 's256-sp2-p0', revision: 2, author: 'agent', updatedAt: '2026-12-22T00:00:01.000Z', kind: 'heading', level: 1, leaf: { id: 's256-sp2-p0', runs: [{ text: '更新后的标题', marks: [] }] } },
        baseDoc.blocks[2]!,
        { id: 'sld-257', revision: 1, author: 'agent', updatedAt: '2026-12-22T00:00:01.000Z', kind: 'slide', slideId: '257', index: 2, layout: 'Bullets' },
        { id: 's257-sp2-p0', revision: 1, author: 'agent', updatedAt: '2026-12-22T00:00:01.000Z', kind: 'paragraph', leaf: { id: 's257-sp2-p0', runs: [{ text: '第二页内容', marks: [] }] } },
      ],
    }
    const htmlV2 = renderDocument(nextDoc, '测试PPT', id => `data:image/webp;base64,${id.slice(0, 8)}`, { annotate: true, trusted: true })
    const prevRevs = new Map(baseDoc.blocks.map(b => [b.id, b.revision]))
    const nextRevs = new Map(nextDoc.blocks.map(b => [b.id, b.revision]))

    expect(patchIframeDocument(idoc, htmlV2, prevRevs, nextRevs)).toBe(true)

    const slide1CardAfter = idoc.querySelector<HTMLElement>('[data-slide-frame="sld-256"]')!
    const imgAfter = slide1CardAfter.querySelector<HTMLImageElement>('img')!
    const titleAfter = slide1CardAfter.querySelector<HTMLElement>('[data-block="s256-sp2-p0"]')!
    // Slide 1 card and untouched image DOM node are preserved verbatim (zero teardown!)
    expect(slide1CardAfter).toBe(slide1CardBefore)
    expect(imgAfter).toBe(imgBefore)
    expect(imgAfter.hasAttribute('data-attached')).toBe(true)
    // Slide 1 number updated in place from 01 / 01 -> 01 / 02
    expect(slide1CardAfter.querySelector('.doc-slide-num')?.textContent).toContain('02')
    // Only the changed title block was updated
    expect(titleAfter).not.toBe(titleBefore)
    expect(titleAfter.textContent).toContain('更新后的标题')
    // Slide 2 was appended
    expect(idoc.querySelector('[data-slide-frame="sld-257"]')).toBeTruthy()
  })
})
