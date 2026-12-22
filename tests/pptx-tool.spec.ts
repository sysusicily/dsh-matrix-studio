import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { WorkStore } from '../src/host/store.js'
import { worksDirectory } from '../src/host/profile.js'
import { createPptxToolDefinition, PPTX_TOOL_NAME } from '../src/host/pptx-tool.js'
import { listSlides, unpackPptx } from '../src/host/pptx/pptx-ooxml.js'
import { docContextText } from '../src/shared/doc.js'
import { renderDocument } from '../src/shared/doc-sanitize.js'

const dirs: string[] = []
async function tempStore() {
  const dir = await mkdtemp(join(tmpdir(), 'dsh-matrix-studio-pptx-tool-'))
  dirs.push(dir)
  return new WorkStore(worksDirectory(dir))
}

afterEach(async () => {
  await Promise.all(dirs.splice(0).map(d => rm(d, { recursive: true, force: true })))
})

describe('matrix_studio_edit_pptx tool and context routing', () => {
  it('supports all 8 modes, Chinese color names, slide-level ops, table row highlight, and stale protection', async () => {
    const store = await tempStore()
    const { work, document: v1 } = await store.docs.createDocWork('op-ppt-tool', 'pptx', '产品发布会', 'sess-pptx')
    const tool = createPptxToolDefinition(store.docs)
    expect(tool.name).toBe(PPTX_TOOL_NAME)

    // Verify docContextText injects PPT-specific rules
    const turn1 = {
      workId: work.id,
      sessionId: 'sess-pptx',
      requestId: 'req-deck',
      scope: { mode: 'document' as const, baseDocRevision: v1.revision, epoch: v1.epoch },
    }
    const ctxText = docContextText(turn1, v1)
    expect(ctxText).toContain('matrix_studio_edit_pptx')
    expect(ctxText).toContain('严禁绕过工具')

    // 1. deck
    await store.docs.prepareDocTurn(turn1)
    const rDeck = await tool.execute({
      mode: 'deck',
      theme: 'business',
      baseDocRevision: 1,
      slides: [
        { layout: 'title', title: '2026 新品发布', subtitle: '更快、更稳、更懂中文', notes: '开场致意' },
        { layout: 'bullets', title: '核心亮点', bullets: ['零依赖 OOXML 引擎', '无损往返'] },
        { layout: 'table', title: '版本对比', headers: ['版本', '特性'], rows: [['基础版', '核心能力'], ['专业版', '全量能力']] },
      ],
    }, { sessionId: 'sess-pptx' }) as { applied: boolean; revision: number }
    expect(rDeck.applied).toBe(true)
    expect(rDeck.revision).toBe(2)

    // 2. add_slide
    const v2 = await store.docs.readDoc(work.id)
    await store.docs.prepareDocTurn({ workId: work.id, sessionId: 'sess-pptx', requestId: 'req-add', scope: { mode: 'document', baseDocRevision: v2.revision, epoch: v2.epoch } })
    await tool.execute({ mode: 'add_slide', position: 'end', slides: [{ layout: 'kpi', title: '关键数据', kpis: [{ value: '300%', label: '效率提升' }] }] }, { sessionId: 'sess-pptx' })
    expect(listSlides(unpackPptx((await store.docs.readPptxBytes(work.id)).bytes))).toHaveLength(4)

    // 3. duplicate_slide
    const v3 = await store.docs.readDoc(work.id)
    await store.docs.prepareDocTurn({ workId: work.id, sessionId: 'sess-pptx', requestId: 'req-dup', scope: { mode: 'document', baseDocRevision: v3.revision, epoch: v3.epoch } })
    await tool.execute({ mode: 'duplicate_slide', slideNumber: 2, position: 'after' }, { sessionId: 'sess-pptx' })
    expect(listSlides(unpackPptx((await store.docs.readPptxBytes(work.id)).bytes))).toHaveLength(5)

    // 4. reorder_slides
    const v4 = await store.docs.readDoc(work.id)
    await store.docs.prepareDocTurn({ workId: work.id, sessionId: 'sess-pptx', requestId: 'req-reord', scope: { mode: 'document', baseDocRevision: v4.revision, epoch: v4.epoch } })
    await tool.execute({ mode: 'reorder_slides', from: 5, to: 2 }, { sessionId: 'sess-pptx' })
    const slidesAfterReord = listSlides(unpackPptx((await store.docs.readPptxBytes(work.id)).bytes))
    expect(slidesAfterReord).toHaveLength(5)

    // 5. delete_slide
    const v5 = await store.docs.readDoc(work.id)
    await store.docs.prepareDocTurn({ workId: work.id, sessionId: 'sess-pptx', requestId: 'req-del', scope: { mode: 'document', baseDocRevision: v5.revision, epoch: v5.epoch } })
    await tool.execute({ mode: 'delete_slide', slideNumbers: [3] }, { sessionId: 'sess-pptx' })
    expect(listSlides(unpackPptx((await store.docs.readPptxBytes(work.id)).bytes))).toHaveLength(4)

    // 6. update_slide (background + notes)
    const v6 = await store.docs.readDoc(work.id)
    await store.docs.prepareDocTurn({ workId: work.id, sessionId: 'sess-pptx', requestId: 'req-upd', scope: { mode: 'document', baseDocRevision: v6.revision, epoch: v6.epoch } })
    await tool.execute({ mode: 'update_slide', slideNumber: 1, background: '深蓝', notes: '更新后的备注' }, { sessionId: 'sess-pptx' })
    const v7 = await store.docs.readDoc(work.id)
    const s1Header = v7.blocks.find(b => b.kind === 'slide' && b.index === 1)!
    expect(s1Header.kind === 'slide' && s1Header.bg).toBe('1B365D')
    expect(s1Header.kind === 'slide' && s1Header.notes).toBe('更新后的备注')

    // 7. style table row via blockId + rowIndex and Chinese color name
    const tblBlock = v7.blocks.find(b => b.kind === 'table')!
    await store.docs.prepareDocTurn({ workId: work.id, sessionId: 'sess-pptx', requestId: 'req-style', scope: { mode: 'document', baseDocRevision: v7.revision, epoch: v7.epoch } })
    await tool.execute({ mode: 'style', blockId: tblBlock.id, rowIndex: 1, background: '黄色' }, { sessionId: 'sess-pptx' })
    const v8 = await store.docs.readDoc(work.id)
    const tbl8 = v8.blocks.find(b => b.kind === 'table')!
    expect(tbl8.kind === 'table' && tbl8.rows[1]!.every(c => c.bg === 'FFF2CC')).toBe(true)
    const html = renderDocument(v8, '产品发布会', undefined, { annotate: true })
    expect(html).toContain('data-doc-format="pptx"')
    expect(html).toContain('style="background:#FFF2CC"')
    expect(html).toContain('class="doc-slide-card"')
    expect(html).toContain('class="doc-slide-stage"')
    expect(html).toContain('data-tone="dark"')
    expect(html).toContain('class="doc-slide-box')
    expect(html).toContain('class="doc-slide-notes"')
    expect(html).toContain('更新后的备注')

    // 8. replace selected text while locking other slides
    const heading1 = v8.blocks.find(b => b.kind === 'heading' && b.level === 1)!
    const leaf1 = heading1.kind === 'heading' ? heading1.leaf : undefined!
    const text1 = leaf1.runs.map(r => 'text' in r ? r.text : '').join('')
    await store.docs.prepareDocTurn({
      workId: work.id,
      sessionId: 'sess-pptx',
      requestId: 'req-rep',
      scope: {
        mode: 'ranges',
        selection: {
          id: 'sel-1', workId: work.id, epoch: v8.epoch, revisionSnapshot: v8.revision,
          createdAt: new Date().toISOString(), images: [],
          ranges: [{
            rangeId: 'r-1', blockId: heading1.id, leafId: leaf1.id, baseRevision: heading1.revision,
            start: 0, end: text1.length, quote: text1,
          }],
        },
      },
    })
    await tool.execute({ mode: 'replace', edits: [{ target: 1, text: '2026 旗舰发布会' }] }, { sessionId: 'sess-pptx' })
    const v9 = await store.docs.readDoc(work.id)
    expect(JSON.stringify(v9.blocks)).toContain('2026 旗舰发布会')

    // 9. stale baseDocRevision rejected
    await store.docs.prepareDocTurn({ workId: work.id, sessionId: 'sess-pptx', requestId: 'req-stale', scope: { mode: 'document', baseDocRevision: v9.revision, epoch: v9.epoch } })
    await expect(tool.execute({
      mode: 'deck',
      baseDocRevision: 1,
      slides: [{ layout: 'title', title: '过期覆盖' }],
    }, { sessionId: 'sess-pptx' })).rejects.toThrow()

    // 10. Multi-step tool calls in the same turn without calling prepareDocTurn again,
    // plus multiline body -> separate paragraphs and multiline replace -> <a:br/> / <br>
    const v9b = await store.docs.readDoc(work.id)
    const pTarget = v9b.blocks.find(b => b.kind === 'paragraph')!
    const pLeaf = pTarget.kind === 'paragraph' ? pTarget.leaf : undefined!
    const pText = pLeaf.runs.map(r => 'text' in r ? r.text : '').join('')
    await store.docs.prepareDocTurn({
      workId: work.id,
      sessionId: 'sess-pptx',
      requestId: 'req-multi',
      scope: {
        mode: 'ranges',
        selection: {
          id: 'sel-multi', workId: work.id, epoch: v9b.epoch, revisionSnapshot: v9b.revision,
          createdAt: new Date().toISOString(), images: [],
          ranges: [{
            rangeId: 'r-m', blockId: pTarget.id, leafId: pLeaf.id, baseRevision: pTarget.revision,
            start: 0, end: pText.length, quote: pText,
          }],
        },
      },
    })
    // First call consumes req-multi with multiline replace
    await tool.execute({ mode: 'replace', edits: [{ target: 1, text: '第一行结论\n第二行口径' }] }, { sessionId: 'sess-pptx' })
    const afterRep = await store.docs.readDoc(work.id)
    const afterRepHtml = renderDocument(afterRep, '产品发布会', undefined, { annotate: true })
    expect(afterRepHtml).toContain('<strong>第一行结论</strong><br><strong>第二行口径</strong>')

    // Second call in the same turn (no prepareDocTurn!) refreshes to a fresh document turn
    const rSecond = await tool.execute({
      mode: 'update_slide',
      slideNumber: 2,
      slide: { layout: 'bullets', title: '更新后第2页', body: '段落一\n段落二', bullets: ['要点1'] },
    }, { sessionId: 'sess-pptx' }) as { applied: boolean; revision: number }
    expect(rSecond.applied).toBe(true)
    const afterSecond = await store.docs.readDoc(work.id)
    const paraTexts = afterSecond.blocks
      .filter((b): b is Extract<typeof b, { kind: 'paragraph' }> => b.kind === 'paragraph')
      .map(b => b.leaf.runs.map(r => 'text' in r ? r.text : '').join(''))
    expect(paraTexts).toContain('段落一')
    expect(paraTexts).toContain('段落二')
  })
})
