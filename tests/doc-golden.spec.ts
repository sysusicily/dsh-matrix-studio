import { createHash } from 'node:crypto'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { afterEach, describe, expect, it } from 'vitest'
import { createDocToolDefinition } from '../src/host/doc-tool.js'
import { createDocxToolDefinition } from '../src/host/docx-tool.js'
import { unpackDocx, MAX_DOCX_BYTES } from '../src/host/docx/docx-ooxml.js'
import { createPptxToolDefinition } from '../src/host/pptx-tool.js'
import { listSlides, unpackPptx } from '../src/host/pptx/pptx-ooxml.js'
import { WorkStore } from '../src/host/store.js'
import { DOC_BYTES, leafText, leaves, type DocDocument } from '../src/shared/doc.js'
import { htmlBlockText, manualTextChange } from '../src/shared/doc-sanitize.js'

const fixtureDir = join(dirname(fileURLToPath(import.meta.url)), 'fixtures/office')
const dirs: string[] = []

afterEach(async () => {
  await Promise.all(dirs.splice(0).map(dir => rm(dir, { recursive: true, force: true })))
})

async function makeStore() {
  const dir = await mkdtemp(join(tmpdir(), 'dsh-office-golden-'))
  dirs.push(dir)
  return new WorkStore(join(dir, 'works'))
}

function fingerprint(value: string): string {
  return createHash('sha256').update(value).digest('hex')
}

function blockPlain(doc: DocDocument): string {
  return doc.blocks.map(block => {
    if (block.kind === 'html') return htmlBlockText(block.html)
    return leaves(block).map(leafText).join('\n')
  }).join('\n')
}

function partBytes(parts: Record<string, Uint8Array>, name: string): string {
  const bytes = parts[name]
  if (!bytes) throw new Error(`missing part ${name}`)
  return Buffer.from(bytes).toString('base64')
}

describe('office golden fixtures', () => {
  it('keeps the four read-only fixtures on disk', async () => {
    for (const name of ['static.html', 'interactive.html', 'complex.docx', 'multi-slide.pptx']) {
      const bytes = await readFile(join(fixtureDir, name))
      expect(bytes.byteLength).toBeGreaterThan(20)
    }
  })
})

describe('HTML golden invariants', () => {
  it('replaces one card, keeps siblings and the image, then restores and exports', async () => {
    const store = await makeStore()
    const html = await readFile(join(fixtureDir, 'static.html'), 'utf8')
    const opened = await store.docs.importDocWork('golden-html', '渠道对照页', html, 'sess-html')
    const before = opened.document
    const siblingPrint = fingerprint(blockPlain(before).replace('旧内容', ''))
    const card = before.blocks.find(block => block.kind === 'html' && block.html.includes('旧内容'))
      ?? before.blocks.find(block => leaves(block).some(leaf => leafText(leaf).includes('旧内容')))
    expect(card).toBeTruthy()
    if (!card) throw new Error('expected card block')

    let changes
    if (card.kind === 'html') {
      changes = [{
        blockId: card.id,
        baseRevision: card.revision,
        body: { kind: 'html' as const, html: card.html.replace('旧内容', '升级后的内容') },
      }]
    } else {
      const leaf = leaves(card).find(item => leafText(item).includes('旧内容'))
      if (!leaf) throw new Error('expected card text')
      const text = leafText(leaf)
      const start = text.indexOf('旧内容')
      changes = manualTextChange(before, {
        rangeId: 'r-card',
        blockId: card.id,
        leafId: leaf.id,
        baseRevision: card.revision,
        start,
        end: start + '旧内容'.length,
        quote: '旧内容',
      }, '升级后的内容')
    }

    const saved = await store.docs.saveDocBlocks(opened.work.id, {
      opId: 'golden-html-edit',
      epoch: before.epoch,
      baseDocRevision: before.revision,
      changes,
    })
    expect(saved.status).toBe('accepted')
    if (saved.status !== 'accepted') throw new Error('expected accepted')
    const after = await store.docs.readDoc(opened.work.id)
    const afterText = blockPlain(after)
    expect(afterText).toContain('升级后的内容')
    expect(afterText).toContain('保留原文一')
    expect(afterText).toContain('保留原文三')
    expect(afterText).toContain('封面说明保持不动')
    expect(afterText).toContain('利润')
    expect(afterText).toContain('金样点')
    expect(fingerprint(afterText.replace('升级后的内容', ''))).toBe(siblingPrint)

    const exported = await store.docs.exportDoc(opened.work.id, after.revision)
    expect(exported.html).toContain('升级后的内容')
    expect(exported.html).toContain('保留原文一')
    expect(exported.html).toContain('保留原文三')

    const restored = await store.docs.restoreDocVersion(opened.work.id, 1, after.revision, 'golden-html-restore')
    expect(restored.status).toBe('accepted')
    const back = await store.docs.readDoc(opened.work.id)
    expect(blockPlain(back)).toContain('旧内容')
    expect((await store.docs.exportDoc(opened.work.id, back.revision)).html).toContain('旧内容')
  })

  it('patches interactive HTML and keeps untouched siblings, then restores rawHtml', async () => {
    const store = await makeStore()
    const html = await readFile(join(fixtureDir, 'interactive.html'), 'utf8')
    const opened = await store.docs.importDocWork('golden-int', '核价器金样', html, 'sess-int')
    expect(opened.document.rawHtml).toContain('旁边的说明文字保持不动。')
    const tool = createDocToolDefinition(store.docs)
    await store.docs.prepareDocTurn({
      workId: opened.work.id,
      sessionId: 'sess-int',
      requestId: 'req-int',
      scope: { mode: 'document', baseDocRevision: opened.document.revision, epoch: opened.document.epoch },
    })
    await tool.execute({
      mode: 'replace',
      edits: [{ find: "textContent = '¥6.05'", replace: "textContent = '¥7.20'" }],
    }, { sessionId: 'sess-int' })
    const after = await store.docs.readDoc(opened.work.id)
    expect(after.rawHtml).toContain("textContent = '¥7.20'")
    expect(after.rawHtml).toContain('旁边的说明文字保持不动。')
    expect(after.rawHtml).toContain('页脚口径：满减不叠加。')
    expect((await store.docs.exportDoc(opened.work.id, after.revision)).html).toContain('¥7.20')

    const restored = await store.docs.restoreDocVersion(opened.work.id, 1, after.revision, 'golden-int-restore')
    expect(restored.status).toBe('accepted')
    expect((await store.docs.readDoc(opened.work.id)).rawHtml).toBe(html)
  })
})

describe('Word golden invariants', () => {
  it('edits one paragraph, keeps untouched OOXML parts, and exports the snapshot bytes', async () => {
    const store = await makeStore()
    const fixture = new Uint8Array(await readFile(join(fixtureDir, 'complex.docx')))
    const imported = await store.docs.importDocxWork('golden-docx', '复杂对象金样', fixture, 'sess-docx')
    const para = imported.document.blocks.find(block => block.kind === 'paragraph' && leafText(block.leaf) === '第一段原文')
    expect(para?.kind).toBe('paragraph')
    if (!para || para.kind !== 'paragraph') throw new Error('expected first paragraph')
    expect(imported.document.blocks.some(block => block.kind === 'opaque' && block.ooxmlKind === 'chart')).toBe(true)
    expect(imported.document.blocks.some(block => block.kind === 'opaque' && block.ooxmlKind === 'math')).toBe(true)

    const beforeParts = unpackDocx((await store.docs.readDocxBytes(imported.work.id, 1)).bytes)
    const saved = await store.docs.saveDocBlocks(imported.work.id, {
      opId: 'golden-docx-edit',
      epoch: imported.document.epoch,
      baseDocRevision: imported.document.revision,
      changes: manualTextChange(imported.document, {
        rangeId: 'r-p1',
        blockId: para.id,
        leafId: para.leaf.id,
        baseRevision: para.revision,
        start: 3,
        end: 5,
        quote: '原文',
      }, '新文'),
    })
    expect(saved.status).toBe('accepted')
    if (saved.status !== 'accepted') throw new Error('expected accepted')

    const snapshot = await store.docs.readDocxBytes(imported.work.id, saved.revision)
    const exported = await store.docs.exportDoc(imported.work.id, saved.revision)
    expect(exported.base64).toBe(Buffer.from(snapshot.bytes).toString('base64'))
    const afterParts = unpackDocx(snapshot.bytes)
    const documentXml = new TextDecoder().decode(afterParts['word/document.xml'])
    expect([...documentXml.matchAll(/<w:t[^>]*>([^<]*)<\/w:t>/g)].map(match => match[1]).join('')).toContain('第一段新文')
    expect(documentXml).toContain('第三段保持不动')
    expect(new TextDecoder().decode(afterParts['word/document.xml'])).toContain('c:chart')
    expect(new TextDecoder().decode(afterParts['word/document.xml'])).toContain('E=mc^2')
    for (const name of ['word/header1.xml', 'word/footer1.xml', 'word/comments.xml', 'word/styles.xml']) {
      expect(partBytes(afterParts, name)).toBe(partBytes(beforeParts, name))
    }
  })
})

describe('PPT golden invariants', () => {
  it('edits one slide title and keeps other slides, master, theme, and notes', async () => {
    const store = await makeStore()
    const fixture = new Uint8Array(await readFile(join(fixtureDir, 'multi-slide.pptx')))
    const imported = await store.docs.importPptxWork('golden-pptx', '多页金样', fixture, 'sess-pptx')
    const slides = imported.document.blocks.filter(block => block.kind === 'slide')
    expect(slides).toHaveLength(3)
    const title = imported.document.blocks.find(block => block.kind === 'heading' && leafText(block.leaf).includes('金样封面'))
    expect(title?.kind).toBe('heading')
    if (!title || title.kind !== 'heading') throw new Error('expected cover title')

    const beforeParts = unpackPptx((await store.docs.readPptxBytes(imported.work.id, 1)).bytes)
    const saved = await store.docs.saveDocBlocks(imported.work.id, {
      opId: 'golden-pptx-edit',
      epoch: imported.document.epoch,
      baseDocRevision: imported.document.revision,
      changes: manualTextChange(imported.document, {
        rangeId: 'r-title',
        blockId: title.id,
        leafId: title.leaf.id,
        baseRevision: title.revision,
        start: 2,
        end: 4,
        quote: '封面',
      }, '封面页'),
    })
    expect(saved.status).toBe('accepted')
    if (saved.status !== 'accepted') throw new Error('expected accepted')

    const snapshot = await store.docs.readPptxBytes(imported.work.id, saved.revision)
    const exported = await store.docs.exportDoc(imported.work.id, saved.revision)
    expect(exported.base64).toBe(Buffer.from(snapshot.bytes).toString('base64'))
    const afterParts = unpackPptx(snapshot.bytes)
    expect(listSlides(afterParts)).toHaveLength(3)
    const slide1 = new TextDecoder().decode(afterParts['ppt/slides/slide1.xml'])
    expect([...slide1.matchAll(/<a:t[^>]*>([^<]*)<\/a:t>/g)].map(match => match[1]).join('')).toContain('金样封面页')
    expect(partBytes(afterParts, 'ppt/slides/slide2.xml')).toBe(partBytes(beforeParts, 'ppt/slides/slide2.xml'))
    expect(partBytes(afterParts, 'ppt/slides/slide3.xml')).toBe(partBytes(beforeParts, 'ppt/slides/slide3.xml'))
    expect(partBytes(afterParts, 'ppt/slideMasters/slideMaster1.xml')).toBe(partBytes(beforeParts, 'ppt/slideMasters/slideMaster1.xml'))
    expect(partBytes(afterParts, 'ppt/theme/theme1.xml')).toBe(partBytes(beforeParts, 'ppt/theme/theme1.xml'))
    const notes = Object.keys(beforeParts).filter(name => name.startsWith('ppt/notesSlides/'))
    expect(notes.length).toBeGreaterThan(0)
    for (const name of notes) {
      expect(partBytes(afterParts, name)).toBe(partBytes(beforeParts, name))
    }
  })
})

describe('cross-format negative gates', () => {
  it('rejects Word and PPT tools on an HTML session without advancing revision', async () => {
    const store = await makeStore()
    const html = await readFile(join(fixtureDir, 'static.html'), 'utf8')
    const opened = await store.docs.importDocWork('golden-wrong-tool', '渠道对照页', html, 'sess-wrong')
    await store.docs.prepareDocTurn({
      workId: opened.work.id,
      sessionId: 'sess-wrong',
      requestId: 'req-wrong',
      scope: { mode: 'document', baseDocRevision: 1, epoch: opened.document.epoch },
    })
    const docxTool = createDocxToolDefinition(store.docs)
    const pptxTool = createPptxToolDefinition(store.docs)
    await expect(docxTool.execute({
      mode: 'document',
      baseDocRevision: 1,
      blocks: [{ kind: 'paragraph', text: '不该写入' }],
    }, { sessionId: 'sess-wrong' })).rejects.toThrow()
    await expect(pptxTool.execute({
      mode: 'deck',
      baseDocRevision: 1,
      slides: [{ layout: 'title', title: '不该写入' }],
    }, { sessionId: 'sess-wrong' })).rejects.toThrow()
    const current = await store.docs.readDoc(opened.work.id)
    expect(current.revision).toBe(1)
    expect(blockPlain(current)).toContain('旧内容')
  })

  it('rejects a stale baseRevision and leaves content unchanged', async () => {
    const store = await makeStore()
    const { work, document } = await store.docs.createDocWork('golden-stale', 'docx', '过期基线', 'sess-stale')
    const tool = createDocxToolDefinition(store.docs)
    await store.docs.prepareDocTurn({
      workId: work.id,
      sessionId: 'sess-stale',
      requestId: 'req-stale-1',
      scope: { mode: 'document', baseDocRevision: document.revision, epoch: document.epoch },
    })
    await tool.execute({
      mode: 'document',
      baseDocRevision: 1,
      blocks: [{ kind: 'paragraph', text: '先写入一版' }],
    }, { sessionId: 'sess-stale' })
    const v2 = await store.docs.readDoc(work.id)
    await store.docs.prepareDocTurn({
      workId: work.id,
      sessionId: 'sess-stale',
      requestId: 'req-stale-2',
      scope: { mode: 'document', baseDocRevision: v2.revision, epoch: v2.epoch },
    })
    await expect(tool.execute({
      mode: 'document',
      baseDocRevision: 1,
      blocks: [{ kind: 'paragraph', text: '过期覆盖' }],
    }, { sessionId: 'sess-stale' })).rejects.toThrow()
    const current = await store.docs.readDoc(work.id)
    expect(current.revision).toBe(2)
    expect(leafText(current.blocks[0]!.kind === 'paragraph' ? current.blocks[0].leaf : { id: 'x', runs: [] })).toBe('先写入一版')
  })

  it('refuses corrupt or oversized imports without leaving a work behind', async () => {
    const store = await makeStore()
    await expect(store.docs.importDocxWork('bad-docx', '坏文件', new Uint8Array([1, 2, 3, 4]), 'sess-bad')).rejects.toThrow()
    await expect(store.docs.importPptxWork('bad-pptx', '坏文件', new Uint8Array([1, 2, 3, 4]), 'sess-bad')).rejects.toThrow()
    await expect(store.docs.importDocxWork('big-docx', '超限', new Uint8Array(MAX_DOCX_BYTES + 1), 'sess-bad')).rejects.toThrow()
    await expect(store.docs.importDocWork('big-html', '超限', `<p>${'字'.repeat(DOC_BYTES)}</p>`, 'sess-bad')).rejects.toThrow()
    expect((await store.list()).works).toHaveLength(0)
  })
})
