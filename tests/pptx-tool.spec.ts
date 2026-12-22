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

async function seededDeck() {
  const store = await tempStore()
  const { work, document: v1 } = await store.docs.createDocWork('op-ppt-tool', 'pptx', '产品发布会', 'sess-pptx')
  const tool = createPptxToolDefinition(store.docs)
  await store.docs.prepareDocTurn({
    workId: work.id,
    sessionId: 'sess-pptx',
    requestId: 'req-deck',
    scope: { mode: 'document', baseDocRevision: v1.revision, epoch: v1.epoch },
  })
  await tool.execute({
    mode: 'deck',
    theme: 'business',
    baseDocRevision: 1,
    slides: [
      { layout: 'title', title: '2026 新品发布', subtitle: '更快、更稳、更懂中文', notes: '开场致意' },
      { layout: 'bullets', title: '核心亮点', bullets: ['零依赖 OOXML 引擎', '无损往返'] },
      { layout: 'table', title: '版本对比', headers: ['版本', '特性'], rows: [['基础版', '核心能力'], ['专业版', '全量能力']] },
    ],
  }, { sessionId: 'sess-pptx' })
  return { store, tool, work }
}

async function slideCount(store: WorkStore, workId: string) {
  return listSlides(unpackPptx((await store.docs.readPptxBytes(workId)).bytes)).length
}

describe('matrix_studio_edit_pptx tool and context routing', () => {
  it('routes PPT context to matrix_studio_edit_pptx', async () => {
    const store = await tempStore()
    const { work, document: v1 } = await store.docs.createDocWork('op-ppt-tool', 'pptx', '产品发布会', 'sess-pptx')
    const tool = createPptxToolDefinition(store.docs)
    expect(tool.name).toBe(PPTX_TOOL_NAME)
    const ctxText = docContextText({
      workId: work.id,
      sessionId: 'sess-pptx',
      requestId: 'req-deck',
      scope: { mode: 'document', baseDocRevision: v1.revision, epoch: v1.epoch },
    }, v1)
    expect(ctxText).toContain('matrix_studio_edit_pptx')
    expect(ctxText).toContain('严禁绕过工具')
  })

  it('rebuilds the deck in mode=deck', async () => {
    const { store, work } = await seededDeck()
    expect(await slideCount(store, work.id)).toBe(3)
    expect((await store.docs.readDoc(work.id)).revision).toBe(2)
  })

  it('adds a slide in mode=add_slide', async () => {
    const { store, tool, work } = await seededDeck()
    const v2 = await store.docs.readDoc(work.id)
    await store.docs.prepareDocTurn({ workId: work.id, sessionId: 'sess-pptx', requestId: 'req-add', scope: { mode: 'document', baseDocRevision: v2.revision, epoch: v2.epoch } })
    await tool.execute({ mode: 'add_slide', position: 'end', slides: [{ layout: 'kpi', title: '关键数据', kpis: [{ value: '300%', label: '效率提升' }] }] }, { sessionId: 'sess-pptx' })
    expect(await slideCount(store, work.id)).toBe(4)
  })

  it('duplicates a slide in mode=duplicate_slide', async () => {
    const { store, tool, work } = await seededDeck()
    const v2 = await store.docs.readDoc(work.id)
    await store.docs.prepareDocTurn({ workId: work.id, sessionId: 'sess-pptx', requestId: 'req-dup', scope: { mode: 'document', baseDocRevision: v2.revision, epoch: v2.epoch } })
    await tool.execute({ mode: 'duplicate_slide', slideNumber: 2, position: 'after' }, { sessionId: 'sess-pptx' })
    expect(await slideCount(store, work.id)).toBe(4)
  })

  it('reorders slides in mode=reorder_slides', async () => {
    const { store, tool, work } = await seededDeck()
    const v2 = await store.docs.readDoc(work.id)
    await store.docs.prepareDocTurn({ workId: work.id, sessionId: 'sess-pptx', requestId: 'req-reord', scope: { mode: 'document', baseDocRevision: v2.revision, epoch: v2.epoch } })
    await tool.execute({ mode: 'reorder_slides', from: 3, to: 1 }, { sessionId: 'sess-pptx' })
    expect(await slideCount(store, work.id)).toBe(3)
    expect(JSON.stringify((await store.docs.readDoc(work.id)).blocks)).toContain('版本对比')
  })

  it('deletes a slide in mode=delete_slide', async () => {
    const { store, tool, work } = await seededDeck()
    const v2 = await store.docs.readDoc(work.id)
    await store.docs.prepareDocTurn({ workId: work.id, sessionId: 'sess-pptx', requestId: 'req-del', scope: { mode: 'document', baseDocRevision: v2.revision, epoch: v2.epoch } })
    await tool.execute({ mode: 'delete_slide', slideNumbers: [2] }, { sessionId: 'sess-pptx' })
    expect(await slideCount(store, work.id)).toBe(2)
  })

  it('updates slide background and notes in mode=update_slide', async () => {
    const { store, tool, work } = await seededDeck()
    const v2 = await store.docs.readDoc(work.id)
    await store.docs.prepareDocTurn({ workId: work.id, sessionId: 'sess-pptx', requestId: 'req-upd', scope: { mode: 'document', baseDocRevision: v2.revision, epoch: v2.epoch } })
    await tool.execute({ mode: 'update_slide', slideNumber: 1, background: '深蓝', notes: '更新后的备注' }, { sessionId: 'sess-pptx' })
    const s1Header = (await store.docs.readDoc(work.id)).blocks.find(b => b.kind === 'slide' && b.index === 1)!
    expect(s1Header.kind === 'slide' && s1Header.bg).toBe('1B365D')
    expect(s1Header.kind === 'slide' && s1Header.notes).toBe('更新后的备注')
  })

  it('styles a table row by Chinese color name in mode=style', async () => {
    const { store, tool, work } = await seededDeck()
    const v2 = await store.docs.readDoc(work.id)
    const tblBlock = v2.blocks.find(b => b.kind === 'table')!
    await store.docs.prepareDocTurn({ workId: work.id, sessionId: 'sess-pptx', requestId: 'req-style', scope: { mode: 'document', baseDocRevision: v2.revision, epoch: v2.epoch } })
    await tool.execute({ mode: 'style', blockId: tblBlock.id, rowIndex: 1, background: '黄色' }, { sessionId: 'sess-pptx' })
    const tbl = (await store.docs.readDoc(work.id)).blocks.find(b => b.kind === 'table')!
    expect(tbl.kind === 'table' && tbl.rows[1]!.every(c => c.bg === 'FFF2CC')).toBe(true)
    const html = renderDocument(await store.docs.readDoc(work.id), '产品发布会', undefined, { annotate: true })
    expect(html).toContain('style="background:#FFF2CC"')
  })

  it('replaces selected text in mode=replace', async () => {
    const { store, tool, work } = await seededDeck()
    const v2 = await store.docs.readDoc(work.id)
    const heading1 = v2.blocks.find(b => b.kind === 'heading' && b.level === 1)!
    const leaf1 = heading1.kind === 'heading' ? heading1.leaf : undefined!
    const text1 = leaf1.runs.map(r => 'text' in r ? r.text : '').join('')
    await store.docs.prepareDocTurn({
      workId: work.id,
      sessionId: 'sess-pptx',
      requestId: 'req-rep',
      scope: {
        mode: 'ranges',
        selection: {
          id: 'sel-1', workId: work.id, epoch: v2.epoch, revisionSnapshot: v2.revision,
          createdAt: new Date().toISOString(), images: [],
          ranges: [{
            rangeId: 'r-1', blockId: heading1.id, leafId: leaf1.id, baseRevision: heading1.revision,
            start: 0, end: text1.length, quote: text1,
          }],
        },
      },
    })
    await tool.execute({ mode: 'replace', edits: [{ target: 1, text: '2026 旗舰发布会' }] }, { sessionId: 'sess-pptx' })
    expect(JSON.stringify((await store.docs.readDoc(work.id)).blocks)).toContain('2026 旗舰发布会')
  })

  it('rejects a stale baseDocRevision without writing', async () => {
    const { store, tool, work } = await seededDeck()
    const v2 = await store.docs.readDoc(work.id)
    await store.docs.prepareDocTurn({ workId: work.id, sessionId: 'sess-pptx', requestId: 'req-stale', scope: { mode: 'document', baseDocRevision: v2.revision, epoch: v2.epoch } })
    await expect(tool.execute({
      mode: 'deck',
      baseDocRevision: 1,
      slides: [{ layout: 'title', title: '过期覆盖' }],
    }, { sessionId: 'sess-pptx' })).rejects.toThrow()
    expect((await store.docs.readDoc(work.id)).revision).toBe(2)
  })

  it('accepts a second tool call in the same turn and keeps multiline replace', async () => {
    const { store, tool, work } = await seededDeck()
    const v2 = await store.docs.readDoc(work.id)
    const pTarget = v2.blocks.find(b => b.kind === 'paragraph')!
    const pLeaf = pTarget.kind === 'paragraph' ? pTarget.leaf : undefined!
    const pText = pLeaf.runs.map(r => 'text' in r ? r.text : '').join('')
    await store.docs.prepareDocTurn({
      workId: work.id,
      sessionId: 'sess-pptx',
      requestId: 'req-multi',
      scope: {
        mode: 'ranges',
        selection: {
          id: 'sel-multi', workId: work.id, epoch: v2.epoch, revisionSnapshot: v2.revision,
          createdAt: new Date().toISOString(), images: [],
          ranges: [{
            rangeId: 'r-m', blockId: pTarget.id, leafId: pLeaf.id, baseRevision: pTarget.revision,
            start: 0, end: pText.length, quote: pText,
          }],
        },
      },
    })
    await tool.execute({ mode: 'replace', edits: [{ target: 1, text: '第一行结论\n第二行口径' }] }, { sessionId: 'sess-pptx' })
    const afterRepHtml = renderDocument(await store.docs.readDoc(work.id), '产品发布会', undefined, { annotate: true })
    expect(afterRepHtml).toContain('第一行结论')
    expect(afterRepHtml).toContain('第二行口径')
    expect(afterRepHtml).toContain('<br>')
    const rSecond = await tool.execute({
      mode: 'update_slide',
      slideNumber: 2,
      slide: { layout: 'bullets', title: '更新后第2页', body: '段落一\n段落二', bullets: ['要点1'] },
    }, { sessionId: 'sess-pptx' }) as { applied: boolean; revision: number }
    expect(rSecond.applied).toBe(true)
    const paraTexts = (await store.docs.readDoc(work.id)).blocks
      .filter((b): b is Extract<typeof b, { kind: 'paragraph' }> => b.kind === 'paragraph')
      .map(b => b.leaf.runs.map(r => 'text' in r ? r.text : '').join(''))
    expect(paraTexts).toContain('段落一')
    expect(paraTexts).toContain('段落二')
  })
})
