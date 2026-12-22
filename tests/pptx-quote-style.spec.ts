import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { WorkStore } from '../src/host/store.js'
import { worksDirectory } from '../src/host/profile.js'
import { createPptxToolDefinition } from '../src/host/pptx-tool.js'
import { leafText, type DocDocument, type Leaf } from '../src/shared/doc.js'

const dirs: string[] = []
async function tempStore() {
  const dir = await mkdtemp(join(tmpdir(), 'dsh-matrix-studio-pptx-quote-style-'))
  dirs.push(dir)
  return new WorkStore(worksDirectory(dir))
}

afterEach(async () => {
  await Promise.all(dirs.splice(0).map(d => rm(d, { recursive: true, force: true })))
})

const FIRST = '会员活动：转付费率 6.0% → 9.1%'
const SECOND = '新手改版：D1激活率 28.1% → 35.5%'
const NOTE = '注：前后观察，非随机对照。'
const PARA = `${FIRST}\n${SECOND}\n\n${NOTE}`

function leafOf(doc: DocDocument, blockId: string): Leaf {
  const block = doc.blocks.find(b => b.id === blockId)
  if (!block || !('leaf' in block)) throw new Error(`missing leaf ${blockId}`)
  return block.leaf
}

function runMarks(leaf: Leaf, text: string) {
  const run = leaf.runs.find(r => 'text' in r && r.text === text)
  if (!run || !('text' in run)) throw new Error(`missing run ${text}`)
  return run.marks
}

describe('PPTX quoted sentence style', () => {
  it('colors only the quoted sentence inside a multi-line paragraph', async () => {
    const store = await tempStore()
    const { work, document: v1 } = await store.docs.createDocWork('op-ppt-quote', 'pptx', '11月运营汇报', 'sess-quote')
    const tool = createPptxToolDefinition(store.docs)

    await store.docs.prepareDocTurn({
      workId: work.id,
      sessionId: 'sess-quote',
      requestId: 'req-deck',
      scope: { mode: 'document', baseDocRevision: v1.revision, epoch: v1.epoch },
    })
    await tool.execute({
      mode: 'deck',
      theme: 'business',
      slides: [
        { layout: 'title', title: '11月运营汇报' },
        { layout: 'bullets', title: '会员与新手：两项关键指标明显抬升', bullets: ['占位指标句'] },
      ],
    }, { sessionId: 'sess-quote' })

    const seeded = await store.docs.readDoc(work.id)
    const target = seeded.blocks.find(b => 'leaf' in b && leafText(b.leaf).includes('占位指标句'))
    if (!target || !('leaf' in target)) throw new Error('missing seed paragraph')
    const seedText = leafText(target.leaf)
    await store.docs.prepareDocTurn({
      workId: work.id,
      sessionId: 'sess-quote',
      requestId: 'req-seed',
      scope: {
        mode: 'ranges',
        selection: {
          id: 'sel-seed', workId: work.id, epoch: seeded.epoch, revisionSnapshot: seeded.revision,
          createdAt: new Date().toISOString(), images: [],
          ranges: [{
            rangeId: 'r-seed', blockId: target.id, leafId: target.leaf.id, baseRevision: target.revision,
            start: 0, end: seedText.length, quote: seedText,
          }],
        },
      },
    })
    await tool.execute({ mode: 'replace', edits: [{ target: 1, text: PARA }] }, { sessionId: 'sess-quote' })

    const blueDoc = await store.docs.readDoc(work.id)
    const blueTarget = blueDoc.blocks.find(b => 'leaf' in b && leafText(b.leaf).includes(FIRST))
    if (!blueTarget || !('leaf' in blueTarget)) throw new Error('missing metric paragraph')
    const blueText = leafText(blueTarget.leaf)
    expect(blueText).toBe(PARA)
    await store.docs.prepareDocTurn({
      workId: work.id,
      sessionId: 'sess-quote',
      requestId: 'req-blue',
      scope: {
        mode: 'ranges',
        selection: {
          id: 'sel-blue', workId: work.id, epoch: blueDoc.epoch, revisionSnapshot: blueDoc.revision,
          createdAt: new Date().toISOString(), images: [],
          ranges: [{
            rangeId: 'r-blue', blockId: blueTarget.id, leafId: blueTarget.leaf.id, baseRevision: blueTarget.revision,
            start: 0, end: blueText.length, quote: blueText,
          }],
        },
      },
    })
    await tool.execute({ mode: 'style', target: 1, color: '2E75B6' }, { sessionId: 'sess-quote' })

    const quoted = await store.docs.readDoc(work.id)
    const quotedTarget = quoted.blocks.find(b => b.id === blueTarget.id)
    if (!quotedTarget || !('leaf' in quotedTarget)) throw new Error('missing quoted paragraph')
    const start = leafText(quotedTarget.leaf).indexOf(FIRST)
    await store.docs.prepareDocTurn({
      workId: work.id,
      sessionId: 'sess-quote',
      requestId: 'req-black',
      scope: {
        mode: 'ranges',
        selection: {
          id: 'sel-black', workId: work.id, epoch: quoted.epoch, revisionSnapshot: quoted.revision,
          createdAt: new Date().toISOString(), images: [],
          ranges: [{
            rangeId: 'r-black', blockId: quotedTarget.id, leafId: quotedTarget.leaf.id, baseRevision: quotedTarget.revision,
            start, end: start + FIRST.length, quote: FIRST,
          }],
        },
      },
    })
    await tool.execute({ mode: 'style', target: 1, color: '黑色' }, { sessionId: 'sess-quote' })

    const after = await store.docs.readDoc(work.id)
    const leaf = leafOf(after, quotedTarget.id)
    expect(leafText(leaf)).toBe(PARA)
    expect(runMarks(leaf, FIRST)).toEqual([{ type: 'color', hex: '111827' }])
    expect(runMarks(leaf, SECOND)).toEqual([{ type: 'color', hex: '2E75B6' }])
    expect(runMarks(leaf, NOTE)).toEqual([{ type: 'color', hex: '2E75B6' }])
  })
})
