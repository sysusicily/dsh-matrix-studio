import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Context } from '@deepseek-ai/cordis'
import { apply } from '../src/host/index.js'
import { WorkStore } from '../src/host/store.js'
import { worksDirectory } from '../src/host/profile.js'
import { createBlankPptx } from '../src/host/pptx/pptx-template.js'
import { unpackPptx } from '../src/host/pptx/pptx-ooxml.js'

const dirs: string[] = []
async function tempStore() {
  const dir = await mkdtemp(join(tmpdir(), 'dsh-matrix-studio-pptx-store-'))
  dirs.push(dir)
  return new WorkStore(worksDirectory(dir))
}

afterEach(async () => {
  await Promise.all(dirs.splice(0).map(d => rm(d, { recursive: true, force: true })))
})

describe('DocStore PowerPoint (.pptx) persistence, inline edit, restore, and export', () => {
  it('creates, imports, edits inline, restores, and exports real .pptx binaries', async () => {
    const store = await tempStore()
    const { work, document: v1 } = await store.docs.createDocWork('op-create-ppt', 'pptx', '季度汇报', 'sess-ppt')
    expect(work.docFormat).toBe('pptx')
    expect(v1.format).toBe('pptx')
    expect(v1.blocks[0]?.kind).toBe('slide')

    const titleBlock = v1.blocks.find(b => b.kind === 'heading' && b.level === 1)!
    expect(titleBlock).toBeTruthy()
    const leaf = titleBlock.kind === 'heading' ? titleBlock.leaf : undefined!

    // Inline manual edit writes surgically into slide1.xml
    const editRes = await store.docs.saveDocBlocks(work.id, {
      opId: 'op-inline-ppt',
      epoch: v1.epoch,
      baseDocRevision: v1.revision,
      changes: [{
        blockId: titleBlock.id,
        baseRevision: titleBlock.revision,
        body: {
          kind: 'heading',
          level: 1,
          leaf: { id: leaf.id, runs: [{ text: 'Q4 季度经营复盘', marks: [] }] },
        },
      }],
    })
    expect(editRes.status).toBe('accepted')
    expect(editRes.revision).toBe(2)

    const { bytes: v2Bytes } = await store.docs.readPptxBytes(work.id, 2)
    const v2Xml = new TextDecoder().decode(unpackPptx(v2Bytes)['ppt/slides/slide1.xml']!)
    expect(v2Xml).toContain('Q4 季度经营复盘')

    // Reject inline edit targeting slide header block
    const slideHeader = v1.blocks.find(b => b.kind === 'slide')!
    const badRes = await store.docs.saveDocBlocks(work.id, {
      opId: 'op-bad-slide',
      epoch: v1.epoch,
      baseDocRevision: 2,
      changes: [{ blockId: slideHeader.id, baseRevision: slideHeader.revision, body: slideHeader }],
    })
    expect(badRes.status).toBe('invalid')

    // Restore v1 as v3
    const restored = await store.docs.restoreDocVersion(work.id, 1, 2, 'op-restore-ppt')
    expect(restored.status).toBe('accepted')
    expect(restored.revision).toBe(3)

    // Export lossless .pptx binary matching v3 snapshot
    const exported = await store.docs.exportDoc(work.id, 3)
    expect(exported.filename).toBe('季度汇报.pptx')
    expect(exported.mime).toBe('application/vnd.openxmlformats-officedocument.presentationml.presentation')
    expect(exported.base64).toBeTruthy()
    const expBytes = new Uint8Array(Buffer.from(exported.base64!, 'base64'))
    expect(new TextDecoder().decode(unpackPptx(expBytes)['ppt/slides/slide1.xml']!)).toContain('季度汇报')

    // Import an external .pptx
    const imported = await store.docs.importPptxWork('op-import-ppt', '外部导入PPT', createBlankPptx('外部主题', 'dark'), 'sess-ppt-2')
    expect(imported.work.docFormat).toBe('pptx')
    expect(imported.document.blocks.some(b => b.kind === 'slide')).toBe(true)
  })

  it('handles .ppt upgrade via officeKit.convertTo, rejects without officeKit, and falls back to PDF preview', async () => {
    const profile = await mkdtemp(join(tmpdir(), 'dsh-matrix-studio-pptx-remote-'))
    dirs.push(profile)
    const fakePptBytes = new Uint8Array([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1])
    const fakePdfBytes = new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x34])

    // 1. Without officeKit: importing .ppt throws ppt-requires-officekit and leaves no work
    const remoteNoKit = apply(new Context(), { profileDir: profile })
    const h1 = await remoteNoKit.uploadDocFileChunk('', Buffer.from(fakePptBytes).toString('base64'))
    await expect(remoteNoKit.importPptxWork('op-ppt-nokit', '旧版PPT', h1, '.ppt', '')).rejects.toThrow('ppt-requires-officekit')
    expect((await remoteNoKit.listWorks()).works).toHaveLength(0)

    // 2. With officeKit providing convertTo & convert (no renderImages)
    const ctx = new Context()
    const upgradedPath = join(profile, 'upgraded.pptx')
    const convertTo = vi.fn(async () => {
      await writeFile(upgradedPath, createBlankPptx('升级演示'))
      return { path: upgradedPath }
    })
    const convert = vi.fn(async () => ({ pdf: fakePdfBytes, missingFonts: ['KaiTi'] }))
    ctx.provide('officeKit')
    ctx.set('officeKit', { convertTo, convert })

    const remoteWithKit = apply(ctx, { profileDir: profile })
    const h2 = await remoteWithKit.uploadDocFileChunk('', Buffer.from(fakePptBytes).toString('base64'))
    const imported = await remoteWithKit.importPptxWork('op-ppt-upgrade', '升级PPT', h2, '.ppt', '')
    expect(convertTo).toHaveBeenCalledTimes(1)
    expect(imported.work.docFormat).toBe('pptx')
    expect(imported.document.blocks.some(b => b.kind === 'slide')).toBe(true)

    // 3. renderPptxPreview falls back to PDF when renderImages is unavailable
    const preview = await remoteWithKit.renderPptxPreview(imported.work.id, imported.document.revision)
    expect(convert).toHaveBeenCalledTimes(1)
    expect(preview).toEqual({
      available: true,
      mode: 'pdf',
      pdfBase64: Buffer.from(fakePdfBytes).toString('base64'),
      missingFonts: ['KaiTi'],
    })
  })
})
