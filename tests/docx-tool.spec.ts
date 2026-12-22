import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { WorkStore } from '../src/host/store.js'
import { createDocxToolDefinition, DOCX_TOOL_NAME } from '../src/host/docx-tool.js'
import { unpackDocx } from '../src/host/docx/docx-ooxml.js'
import { docContextText, leafText } from '../src/shared/doc.js'
import { renderDocument } from '../src/shared/doc-sanitize.js'

const dirs: string[] = []
afterEach(async () => {
  await Promise.all(dirs.splice(0).map(d => rm(d, { recursive: true, force: true })))
})

async function makeStore() {
  const dir = await mkdtemp(join(tmpdir(), 'dsh-docx-tool-'))
  dirs.push(dir)
  return new WorkStore(join(dir, 'works'))
}

async function seededDocx() {
  const store = await makeStore()
  const tool = createDocxToolDefinition(store.docs)
  const { work, document: v1 } = await store.docs.createDocWork('op-1', 'docx', '项目报告', 'sess-docx')
  await store.docs.prepareDocTurn({
    workId: work.id,
    sessionId: 'sess-docx',
    requestId: 'req-doc',
    scope: { mode: 'document', baseDocRevision: v1.revision, epoch: v1.epoch },
  })
  await tool.execute({
    mode: 'document',
    baseDocRevision: 1,
    blocks: [
      { kind: 'heading', level: 1, text: '项目总结' },
      { kind: 'paragraph', runs: [{ text: '核心指标：', bold: true }, { text: '留存率达到 42%。' }] },
      { kind: 'table', headers: ['渠道', '预算'], rows: [['公众号', '15 万'], ['小红书', '12 万']] },
    ],
  }, { sessionId: 'sess-docx' })
  return { store, tool, work }
}

describe('matrix_studio_edit_docx tool and Word context routing', () => {
  it('routes Word context to matrix_studio_edit_docx', async () => {
    const store = await makeStore()
    const tool = createDocxToolDefinition(store.docs)
    expect(tool.name).toBe(DOCX_TOOL_NAME)
    const { work, document: v1 } = await store.docs.createDocWork('op-1', 'docx', '项目报告', 'sess-docx')
    const turnDoc = {
      workId: work.id,
      sessionId: 'sess-docx',
      requestId: 'req-doc',
      scope: { mode: 'document' as const, baseDocRevision: v1.revision, epoch: v1.epoch },
    }
    await store.docs.prepareDocTurn(turnDoc)
    expect(docContextText(turnDoc, v1)).toContain('matrix_studio_edit_docx')
  })

  it('writes a whole Word document in mode=document', async () => {
    const { store, work } = await seededDocx()
    const v2 = await store.docs.readDoc(work.id)
    expect(v2.revision).toBe(2)
    expect(v2.blocks.map(b => b.kind)).toEqual(['heading', 'paragraph', 'table'])
  })

  it('replaces selected text and a table column in mode=replace', async () => {
    const { store, tool, work } = await seededDocx()
    const v2 = await store.docs.readDoc(work.id)
    const para = v2.blocks[1]!
    const tbl = v2.blocks[2]!
    if (para.kind !== 'paragraph' || tbl.kind !== 'table') throw new Error('unexpected blocks')
    await store.docs.prepareDocTurn({
      workId: work.id,
      sessionId: 'sess-docx',
      requestId: 'req-rep',
      scope: {
        mode: 'ranges',
        selection: {
          id: 'sel-1',
          workId: work.id,
          epoch: v2.epoch,
          revisionSnapshot: v2.revision,
          createdAt: new Date().toISOString(),
          images: [],
          ranges: [
            {
              rangeId: 'r-text',
              blockId: para.id,
              leafId: para.leaf.id,
              baseRevision: para.revision,
              start: 5,
              end: 14,
              quote: '留存率达到 42%',
            },
            {
              rangeId: 'r-col',
              blockId: tbl.id,
              leafId: tbl.id,
              baseRevision: tbl.revision,
              start: 0,
              end: 2,
              quote: '预算',
              table: { scope: 'col', colIndex: 1, rowCount: 3, colCount: 2 },
            },
          ],
        },
      },
    })
    const res2 = await tool.execute({
      mode: 'replace',
      edits: [
        { target: 1, text: '留存率提升至 50%' },
        { target: 2, cells: ['调整后预算', '18 万', '14 万'] },
      ],
    }, { sessionId: 'sess-docx' }) as { applied: boolean; revision: number }
    expect(res2.applied).toBe(true)
    const v3 = await store.docs.readDoc(work.id)
    expect(v3.blocks[0]?.kind === 'heading' && leafText(v3.blocks[0].leaf)).toBe('项目总结')
    expect(v3.blocks[1]?.kind === 'paragraph' && leafText(v3.blocks[1].leaf)).toBe('核心指标：留存率提升至 50%。')
    expect(v3.blocks[2]?.kind === 'table' && leafText(v3.blocks[2].rows[1]![1]!)).toBe('18 万')
  })

  it('inserts blocks at the end in mode=insert', async () => {
    const { store, tool, work } = await seededDocx()
    const v2 = await store.docs.readDoc(work.id)
    await store.docs.prepareDocTurn({
      workId: work.id,
      sessionId: 'sess-docx',
      requestId: 'req-ins',
      scope: { mode: 'document', baseDocRevision: v2.revision, epoch: v2.epoch },
    })
    const res3 = await tool.execute({
      mode: 'insert',
      position: 'end',
      blocks: [{ kind: 'paragraph', text: '附注：以上数据经财务复核。' }],
    }, { sessionId: 'sess-docx' }) as { applied: boolean; revision: number }
    expect(res3.revision).toBe(3)
    const { bytes } = await store.docs.readDocxBytes(work.id)
    expect(new TextDecoder().decode(unpackDocx(bytes)['word/document.xml'])).toContain('附注：以上数据经财务复核。')
  })

  it('styles a heading in mode=style', async () => {
    const { store, tool, work } = await seededDocx()
    const v2 = await store.docs.readDoc(work.id)
    const h1 = v2.blocks[0]!
    if (h1.kind !== 'heading') throw new Error('expected heading')
    await store.docs.prepareDocTurn({
      workId: work.id,
      sessionId: 'sess-docx',
      requestId: 'req-style',
      scope: {
        mode: 'ranges',
        selection: {
          id: 'sel-style',
          workId: work.id,
          epoch: v2.epoch,
          revisionSnapshot: v2.revision,
          createdAt: new Date().toISOString(),
          images: [],
          ranges: [{
            rangeId: 'r-h1', blockId: h1.id, leafId: h1.leaf.id, baseRevision: h1.revision,
            start: 0, end: 4, quote: '项目总结',
          }],
        },
      },
    })
    await tool.execute({ mode: 'style', target: 1, align: 'center', color: '185ABD' }, { sessionId: 'sess-docx' })
    const xml = new TextDecoder().decode(unpackDocx((await store.docs.readDocxBytes(work.id)).bytes)['word/document.xml'])
    expect(xml).toContain('w:val="center"')
    expect(xml).toContain('w:val="185ABD"')
  })

  it('styles a selected table row background in mode=style', async () => {
    const { store, tool, work } = await seededDocx()
    const v2 = await store.docs.readDoc(work.id)
    const tbl = v2.blocks[2]!
    if (tbl.kind !== 'table') throw new Error('expected table')
    await store.docs.prepareDocTurn({
      workId: work.id,
      sessionId: 'sess-docx',
      requestId: 'req-row-bg',
      scope: {
        mode: 'ranges',
        selection: {
          id: 'sel-row-bg',
          workId: work.id,
          epoch: v2.epoch,
          revisionSnapshot: v2.revision,
          createdAt: new Date().toISOString(),
          images: [],
          ranges: [{
            rangeId: 'r-row', blockId: tbl.id, leafId: tbl.id, baseRevision: tbl.revision,
            start: 0, end: 3, quote: '公众号',
            table: { scope: 'row', rowIndex: 1, rowCount: 3, colCount: 2 },
          }],
        },
      },
    })
    await tool.execute({ mode: 'style', target: 1, background: 'yellow' }, { sessionId: 'sess-docx' })
    const xml = new TextDecoder().decode(unpackDocx((await store.docs.readDocxBytes(work.id)).bytes)['word/document.xml'])
    expect(xml).toContain('w:fill="FFF2CC"')
    expect(renderDocument(await store.docs.readDoc(work.id), '项目报告', undefined, { annotate: true })).toContain('style="background:#FFF2CC"')
  })

  it('styles a table row by blockId and Chinese color name', async () => {
    const { store, tool, work } = await seededDocx()
    const v2 = await store.docs.readDoc(work.id)
    const tbl = v2.blocks[2]!
    if (tbl.kind !== 'table') throw new Error('expected table')
    await store.docs.prepareDocTurn({
      workId: work.id,
      sessionId: 'sess-docx',
      requestId: 'req-row-direct',
      scope: { mode: 'document', baseDocRevision: v2.revision, epoch: v2.epoch },
    })
    const directRes = await tool.execute(
      { mode: 'style', blockId: tbl.id, rowIndex: 2, background: '黄色' },
      { sessionId: 'sess-docx' },
    ) as { applied: boolean; revision: number }
    expect(directRes.applied).toBe(true)
    const tblAfter = (await store.docs.readDoc(work.id)).blocks.find(b => b.kind === 'table')!
    expect(tblAfter.kind === 'table' && tblAfter.rows[2]!.every(c => c.bg === 'FFF2CC')).toBe(true)
  })

  it('deletes a targeted block in mode=delete', async () => {
    const { store, tool, work } = await seededDocx()
    const v2 = await store.docs.readDoc(work.id)
    await store.docs.prepareDocTurn({
      workId: work.id,
      sessionId: 'sess-docx',
      requestId: 'req-del',
      scope: {
        mode: 'ranges',
        selection: {
          id: 'sel-del',
          workId: work.id,
          epoch: v2.epoch,
          revisionSnapshot: v2.revision,
          createdAt: new Date().toISOString(),
          images: [],
          ranges: [{
            rangeId: 'r-del',
            blockId: v2.blocks[1]!.id,
            leafId: v2.blocks[1]!.kind === 'paragraph' ? v2.blocks[1].leaf.id : v2.blocks[1]!.id,
            baseRevision: v2.blocks[1]!.revision,
            start: 0,
            end: 4,
            quote: '核心指标',
          }],
        },
      },
    })
    await tool.execute({ mode: 'delete', targets: [1] }, { sessionId: 'sess-docx' })
    const after = await store.docs.readDoc(work.id)
    expect(after.blocks.some(block => block.kind === 'paragraph' && leafText(block.leaf).includes('留存率'))).toBe(false)
    expect(after.blocks[0]?.kind === 'heading' && leafText(after.blocks[0].leaf)).toBe('项目总结')
  })

  it('rejects a stale baseDocRevision without writing', async () => {
    const { store, tool, work } = await seededDocx()
    const v2 = await store.docs.readDoc(work.id)
    await store.docs.prepareDocTurn({
      workId: work.id,
      sessionId: 'sess-docx',
      requestId: 'req-stale',
      scope: { mode: 'document', baseDocRevision: v2.revision, epoch: v2.epoch },
    })
    await expect(tool.execute({
      mode: 'document',
      baseDocRevision: 1,
      blocks: [{ kind: 'paragraph', text: '旧基线覆盖' }],
    }, { sessionId: 'sess-docx' })).rejects.toThrow()
    expect((await store.docs.readDoc(work.id)).revision).toBe(2)
  })
})
