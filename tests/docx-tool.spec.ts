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

describe('matrix_studio_edit_docx tool and Word context routing', () => {
  it('supports document, replace (text & table col), insert, style, delete, and stale protection', async () => {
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
    const ctxText = docContextText(turnDoc, v1)
    expect(ctxText).toContain('matrix_studio_edit_docx')

    // 1. mode="document"
    const res1 = await tool.execute({
      mode: 'document',
      baseDocRevision: 1,
      blocks: [
        { kind: 'heading', level: 1, text: '项目总结' },
        { kind: 'paragraph', runs: [{ text: '核心指标：', bold: true }, { text: '留存率达到 42%。' }] },
        { kind: 'table', headers: ['渠道', '预算'], rows: [['公众号', '15 万'], ['小红书', '12 万']] },
      ],
    }, { sessionId: 'sess-docx' }) as { applied: boolean; revision: number }
    expect(res1.applied).toBe(true)
    expect(res1.revision).toBe(2)

    const v2 = await store.docs.readDoc(work.id)
    expect(v2.blocks.map(b => b.kind)).toEqual(['heading', 'paragraph', 'table'])
    const para = v2.blocks[1]!
    const tbl = v2.blocks[2]!
    if (para.kind !== 'paragraph' || tbl.kind !== 'table') throw new Error('unexpected blocks')

    // 2. mode="replace" on text range + table column simultaneously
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
    expect(res2.revision).toBe(3)

    const v3 = await store.docs.readDoc(work.id)
    expect(v3.blocks[0]?.kind === 'heading' && leafText(v3.blocks[0].leaf)).toBe('项目总结') // untouched
    expect(v3.blocks[1]?.kind === 'paragraph' && leafText(v3.blocks[1].leaf)).toBe('核心指标：留存率提升至 50%。')
    expect(v3.blocks[2]?.kind === 'table' && leafText(v3.blocks[2].rows[1]![1]!)).toBe('18 万')

    // 3. mode="insert" at end
    await store.docs.prepareDocTurn({
      workId: work.id,
      sessionId: 'sess-docx',
      requestId: 'req-ins',
      scope: { mode: 'document', baseDocRevision: v3.revision, epoch: v3.epoch },
    })
    const res3 = await tool.execute({
      mode: 'insert',
      position: 'end',
      blocks: [{ kind: 'paragraph', text: '附注：以上数据经财务复核。' }],
    }, { sessionId: 'sess-docx' }) as { applied: boolean; revision: number }
    expect(res3.revision).toBe(4)

    // 4. mode="style" on heading
    const v4 = await store.docs.readDoc(work.id)
    const h1 = v4.blocks[0]!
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
          epoch: v4.epoch,
          revisionSnapshot: v4.revision,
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
    const { bytes } = await store.docs.readDocxBytes(work.id)
    const xml = new TextDecoder().decode(unpackDocx(bytes)['word/document.xml'])
    expect(xml).toContain('w:val="center"')
    expect(xml).toContain('w:val="185ABD"')
    expect(xml).toContain('附注：以上数据经财务复核。')

    // 4b. mode="style" on table row sets background shading on every cell in the row
    const v5 = await store.docs.readDoc(work.id)
    const tbl5 = v5.blocks[2]!
    if (tbl5.kind !== 'table') throw new Error('expected table')
    await store.docs.prepareDocTurn({
      workId: work.id,
      sessionId: 'sess-docx',
      requestId: 'req-row-bg',
      scope: {
        mode: 'ranges',
        selection: {
          id: 'sel-row-bg',
          workId: work.id,
          epoch: v5.epoch,
          revisionSnapshot: v5.revision,
          createdAt: new Date().toISOString(),
          images: [],
          ranges: [{
            rangeId: 'r-row', blockId: tbl5.id, leafId: tbl5.id, baseRevision: tbl5.revision,
            start: 0, end: 3, quote: '公众号',
            table: { scope: 'row', rowIndex: 1, rowCount: 3, colCount: 2 },
          }],
        },
      },
    })
    await tool.execute({ mode: 'style', target: 1, background: 'yellow' }, { sessionId: 'sess-docx' })
    const { bytes: bytesAfterRow } = await store.docs.readDocxBytes(work.id)
    const xmlAfterRow = new TextDecoder().decode(unpackDocx(bytesAfterRow)['word/document.xml'])
    expect(xmlAfterRow).toContain('w:fill="FFF2CC"')
    const v6 = await store.docs.readDoc(work.id)
    const renderedHtml = renderDocument(v6, '项目报告', undefined, { annotate: true })
    expect(renderedHtml).toContain('style="background:#FFF2CC"')

    // 4c. Style table row without prior selection via blockId + rowIndex and Chinese color name
    await store.docs.prepareDocTurn({
      workId: work.id,
      sessionId: 'sess-docx',
      requestId: 'req-row-direct',
      scope: { mode: 'document', baseDocRevision: v6.revision, epoch: v6.epoch },
    })
    const directRes = await tool.execute(
      { mode: 'style', blockId: tbl5.id, rowIndex: 2, background: '黄色' },
      { sessionId: 'sess-docx' },
    ) as { applied: boolean; revision: number }
    expect(directRes.applied).toBe(true)
    expect(directRes.revision).toBe(7)
    const v7 = await store.docs.readDoc(work.id)
    const tbl7 = v7.blocks.find(b => b.kind === 'table')!
    expect(tbl7.kind === 'table' && tbl7.rows[2]!.every(c => c.bg === 'FFF2CC')).toBe(true)

    // 5. Stale baseDocRevision rejected
    await store.docs.prepareDocTurn({
      workId: work.id,
      sessionId: 'sess-docx',
      requestId: 'req-stale',
      scope: { mode: 'document', baseDocRevision: 7, epoch: v7.epoch },
    })
    await expect(tool.execute({
      mode: 'document',
      baseDocRevision: 1,
      blocks: [{ kind: 'paragraph', text: '旧基线覆盖' }],
    }, { sessionId: 'sess-docx' })).rejects.toThrow()
  })
})
