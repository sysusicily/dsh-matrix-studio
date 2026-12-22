import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { WorkStore } from '../src/host/store.js'
import { createBlankDocx, DOCX_MIME } from '../src/host/docx/docx-template.js'
import { unpackDocx } from '../src/host/docx/docx-ooxml.js'
import { manualTextChange } from '../src/shared/doc-sanitize.js'
import { leafText } from '../src/shared/doc.js'

const dirs: string[] = []
afterEach(async () => {
  await Promise.all(dirs.splice(0).map(d => rm(d, { recursive: true, force: true })))
})

async function makeStore() {
  const dir = await mkdtemp(join(tmpdir(), 'dsh-docx-store-'))
  dirs.push(dir)
  return new WorkStore(join(dir, 'works'))
}

describe('DocStore Word (.docx) persistence, inline edit, restore, and export', () => {
  it('creates, reads, edits inline, restores, and exports real .docx binaries', async () => {
    const store = await makeStore()
    const { work, document } = await store.docs.createDocWork('op-create', 'docx', '季度复盘', 'sess-1')
    expect(work.docFormat).toBe('docx')
    expect(document.format).toBe('docx')
    expect(document.revision).toBe(1)

    // Import a .docx with initial content
    const importedBytes = createBlankDocx('第三季度自然流量增长明显')
    const imp = await store.docs.importDocxWork('op-imp', '渠道分析', importedBytes, 'sess-2')
    expect(imp.work.docFormat).toBe('docx')
    expect(imp.document.format).toBe('docx')
    const para = imp.document.blocks[0]!
    expect(para.kind).toBe('paragraph')
    if (para.kind !== 'paragraph') throw new Error('expected paragraph')
    expect(leafText(para.leaf)).toBe('第三季度自然流量增长明显')

    // Human inline edit ("自然流量" -> "内容矩阵")
    const changes = manualTextChange(imp.document, {
      rangeId: 'r1',
      blockId: para.id,
      leafId: para.leaf.id,
      baseRevision: para.revision,
      start: 4,
      end: 8,
      quote: '自然流量',
    }, '内容矩阵')
    const saved = await store.docs.saveDocBlocks(imp.work.id, {
      opId: 'human-1',
      epoch: imp.document.epoch,
      baseDocRevision: imp.document.revision,
      changes,
    })
    expect(saved.status).toBe('accepted')
    if (saved.status !== 'accepted') throw new Error('expected accepted')
    expect(saved.revision).toBe(2)
    expect(saved.document.blocks[0]?.kind === 'paragraph' && leafText(saved.document.blocks[0].leaf)).toBe('第三季度内容矩阵增长明显')

    // Export v2 returns real .docx binary with updated text
    const exported = await store.docs.exportDoc(imp.work.id, 2)
    expect(exported.filename).toBe('渠道分析.docx')
    expect(exported.mime).toBe(DOCX_MIME)
    expect(exported.base64).toBeTruthy()
    const outBytes = new Uint8Array(Buffer.from(exported.base64!, 'base64'))
    const outXml = new TextDecoder().decode(unpackDocx(outBytes)['word/document.xml'])
    expect(outXml).toContain('内容矩阵')
    expect(outXml).not.toContain('自然流量')

    // Restore v1 as v3 restores original .docx binary
    const restored = await store.docs.restoreDocVersion(imp.work.id, 1, 2, 'restore-1')
    expect(restored.status).toBe('accepted')
    if (restored.status !== 'accepted') throw new Error('expected accepted')
    expect(restored.revision).toBe(3)
    const exportedV3 = await store.docs.exportDoc(imp.work.id, 3)
    const v3Xml = new TextDecoder().decode(unpackDocx(new Uint8Array(Buffer.from(exportedV3.base64!, 'base64')))['word/document.xml'])
    expect(v3Xml).toContain('自然流量')
  })
})
