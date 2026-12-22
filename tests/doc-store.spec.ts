import { mkdir, mkdtemp, readFile, rename, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { WorkStore, saveWork } from '../src/host/store.ts'
import { docId, leaves, leafText, type CommitResult, type DocBlock, type DocDocument, type DocEdit, type Proposal, type TurnContext } from '../src/shared/doc.ts'
import { newWork } from '../src/shared/work.ts'

let root: string
let store: WorkStore
let docs: WorkStore['docs']
let doc: DocDocument
let id: string
let dir: string
const sessionId = 'session'
const reopen = () => new WorkStore(join(root, 'works'))

beforeEach(async () => {
  root = await mkdtemp(join(tmpdir(), 'studio-doc-'))
  store = reopen()
  docs = store.docs
  doc = (await docs.createDocWork('create', 'html', '周报', sessionId)).document
  id = doc.workId
  dir = join(root, 'documents', id)
})
afterEach(async () => {
  vi.restoreAllMocks()
  await rm(root, { recursive: true, force: true })
})

function paragraph(text: string): DocBlock {
  return {
    id: docId(), revision: 42, author: 'agent', updatedAt: 'fake',
    kind: 'paragraph', leaf: { id: docId(), runs: [{ text, marks: [] }] },
  }
}
function edit(d: DocDocument, text: string, index = 0, opId = docId()): DocEdit {
  const b = d.blocks[index]
  return {
    opId, epoch: d.epoch, baseDocRevision: d.revision,
    changes: [{ blockId: b.id, baseRevision: b.revision, body: {
      kind: 'paragraph', leaf: { id: leaves(b)[0].id, runs: text ? [{ text, marks: [] }] : [] },
    } }],
  }
}
function accepted(r: CommitResult) {
  if (r.status !== 'accepted') throw Error(JSON.stringify(r))
  return r.document
}
function texts(d: DocDocument) { return d.blocks.flatMap(b => leaves(b).map(leafText)) }
function turn(d: DocDocument, requestId: string): TurnContext {
  return { workId: id, sessionId, requestId, scope: { mode: 'document', epoch: d.epoch, baseDocRevision: d.revision } }
}
function proposal(requestId: string, baseDocRevision = 1): Proposal {
  return { kind: 'document', requestId, baseDocRevision, html: '<h1>标题</h1><script>alert(1)</script><p>正文</p>' }
}

describe('DocStore publication and work boundaries', () => {
  it('publishes once, isolates profiles and prevents media writes', async () => {
    expect(doc).toMatchObject({ epoch: 1, revision: 1, blocks: [{ kind: 'paragraph', revision: 1 }] })
    expect(texts(doc)).toEqual([''])
    expect((await reopen().docs.createDocWork('create', 'html', '周报', sessionId)).document).toEqual(doc)
    await expect(docs.createDocWork('create', 'html', 'other')).rejects.toThrow('invalid')
    await expect(docs.createDocWork('bad', 'pdf' as never, 'x')).rejects.toThrow()
    await expect(store.create('doc')).rejects.toThrow()
    await expect(store.accept(id, {} as never)).rejects.toThrow()
    await expect(saveWork(store.worksDir!, newWork('wx', id))).rejects.toThrow()
    await expect(docs.readDoc('../works')).rejects.toThrow()
    await expect(new WorkStore(undefined).docs.readDoc(id)).rejects.toThrow('no-profile')
    await expect(new WorkStore(join(root, 'other', 'works')).docs.readDoc(id)).rejects.toThrow('missing')
    expect((await store.list()).works).toMatchObject([{ id, blocks: [], updatedAt: doc.updatedAt }])
    const media = await store.create('wx')
    await expect(docs.readDoc(media.id)).rejects.toThrow('invalid')
  })

  it('recovers a committed creation before listing, without publishing an orphan', async () => {
    const { updatedAt, ...work } = (await store.list()).works[0]
    const pending = join(root, 'documents', '.pending')
    await rename(join(root, 'works', `${id}.json`), join(pending, id))
    await writeFile(join(pending, id), JSON.stringify({ ...newWork('doc', id, work.title), sessionId }))
    await writeFile(join(pending, 'orphan'), JSON.stringify({ ...work, id: 'orphan' }))
    expect((await reopen().list()).works).toEqual([{ ...work, updatedAt }])
  })

  it('finishes deletion if interrupted after removing the list entry', async () => {
    const deleting = join(root, 'documents', '.deleting')
    await mkdir(deleting)
    await rename(join(root, 'works', `${id}.json`), join(deleting, id))
    expect(await reopen().list()).toEqual({ works: [], errors: [] })
    await expect(readFile(join(dir, 'HEAD.json'))).rejects.toMatchObject({ code: 'ENOENT' })
    await expect(docs.createDocWork('create', 'html', '周报', sessionId)).rejects.toThrow('missing')
  })

  it('copies one committed version with fresh anchors, then tombstones the original', async () => {
    doc = accepted(await docs.saveDocBlocks(id, edit(doc, '周五')))
    const copy = await docs.copyDocWork(id, 'other')
    const copied = await docs.readDoc(copy.id)
    expect(copy.sessionId).toBe('other')
    expect(texts(copied)).toEqual(['周五'])
    expect(copied.revision).toBe(1)
    expect(copied.blocks[0].id).not.toBe(doc.blocks[0].id)
    expect(leaves(copied.blocks[0])[0].id).not.toBe(leaves(doc.blocks[0])[0].id)
    await store.remove(id)
    await expect(docs.createDocWork('create', 'html', '周报', sessionId)).rejects.toThrow('missing')
    await expect(docs.readDoc(id)).rejects.toThrow('missing')
    await expect(readFile(join(dir, 'HEAD.json'))).rejects.toMatchObject({ code: 'ENOENT' })
    expect((await store.list()).works).toEqual([copy])
  })
})

describe('version transactions', () => {
  it('serializes competing instances, permits disjoint edits and returns the original receipt', async () => {
    const blocks = [paragraph('左'), paragraph('右')]
    doc = accepted(await docs.saveDocStructure(id, 'shape', 1, 1, blocks))
    expect(doc.blocks[0]).toMatchObject({ id: blocks[0].id, author: 'human', revision: 1 })
    const left = edit(doc, '左边')
    const right = edit(doc, '右边', 1)
    const results = await Promise.all([docs.saveDocBlocks(id, left), reopen().docs.saveDocBlocks(id, right)])
    expect(results.map(r => r.status)).toEqual(['accepted', 'accepted'])
    const current = await docs.readDoc(id)
    expect(texts(current)).toEqual(['左边', '右边'])
    expect(current.revision).toBe(4)
    expect(await reopen().docs.saveDocBlocks(id, left)).toEqual(results[0])
    expect((await docs.saveDocBlocks(id, edit(doc, '异', 0, left.opId))).status).toBe('invalid')
    expect((await docs.saveDocStructure(id, 'old', 1, 2, blocks)).status).toBe('stale')
    const mixed = edit(current, '不应保存')
    mixed.changes.push(...right.changes)
    expect(await docs.saveDocBlocks(id, mixed)).toEqual({ status: 'stale', ids: [blocks[1].id] })
    const unchanged = edit(current, '左边')
    expect((await docs.saveDocBlocks(id, unchanged)).status).toBe('unchanged')
    expect(await docs.readDoc(id)).toEqual(current)
    const race = await Promise.all([docs.saveDocBlocks(id, edit(current, 'A')), reopen().docs.saveDocBlocks(id, edit(current, 'B'))])
    expect(race.map(r => r.status).sort()).toEqual(['accepted', 'stale'])
    expect(await docs.saveDocBlocks(id, unchanged)).toMatchObject({ status: 'unchanged', revision: 4 })
  })

  it('rejects duplicate IDs, oversize edits and stale anchors after reinsertion', async () => {
    const b = paragraph('test')
    expect((await docs.saveDocStructure(id, 'invalid', 1, 1, [b, b])).status).toBe('invalid')
    expect((await docs.saveDocBlocks(id, edit(doc, 'a'.repeat(102401)))).status).toBe('too-large')
    const old = doc
    accepted(await docs.saveDocStructure(id, 'replace', 1, 1, [b]))
    doc = accepted(await docs.saveDocStructure(id, 'reinsert', 1, 2, old.blocks))
    expect(doc.blocks[0].revision).toBe(2)
    expect((await docs.saveDocBlocks(id, edit(old, 'stale'))).status).toBe('stale')
  })

  it('pages committed history, restores as a new epoch and regenerates a missing projection', async () => {
    for (let n = 2; n <= 22; n++) doc = accepted(await docs.saveDocBlocks(id, edit(doc, String(n), 0, `op${n}`)))
    const page = await docs.listDocVersions(id)
    expect(page).toHaveLength(20)
    expect((await docs.listDocVersions(id, page.at(-1)!.revision)).map(v => v.revision)).toEqual([2, 1])
    const html = join(dir, 'versions', '21-op21.html')
    await rm(html)
    expect(texts(await reopen().docs.getDocVersion(id, 21))).toEqual(['21'])
    expect(await readFile(html, 'utf8')).toContain('<p>21</p>')
    expect((await docs.restoreDocVersion(id, 3, 19, 'stale')).status).toBe('stale')
    const restored = accepted(await docs.restoreDocVersion(id, 3, 22, 'restore'))
    expect(restored).toMatchObject({ epoch: 2, revision: 23 })
    expect(texts(restored)).toEqual(['3'])
    expect(restored.blocks[0].id).not.toBe(doc.blocks[0].id)
    expect(await docs.getDocVersion(id, 22)).toEqual(doc)
    expect((await docs.saveDocBlocks(id, edit(doc, 'x'))).status).toBe('stale')
  })

  it('ignores files before HEAD, preserves a failed commit and refuses corrupt history', async () => {
    const versions = join(dir, 'versions')
    const request = edit(doc, 'saved', 0, 'retry')
    await mkdir(join(versions, '2-retry.html'))
    expect((await docs.saveDocBlocks(id, request)).status).toBe('io-error')
    expect(await reopen().docs.readDoc(id)).toEqual(doc)
    await rm(join(versions, '2-retry.html'), { recursive: true })
    accepted(await docs.saveDocBlocks(id, request))
    await writeFile(join(versions, '2-retry.json'), '{}')
    await expect(docs.readDoc(id)).rejects.toThrow('io-error')
    expect((await docs.saveDocBlocks(id, edit(doc, 'x'))).status).toBe('io-error')
    expect(await docs.getDocVersion(id, 1)).toEqual(doc)
    expect(await readFile(join(versions, '2-retry.json'), 'utf8')).toBe('{}')
  })
})

describe('frozen turns', () => {
  it('only adopts an active, bound whole-document request once', async () => {
    const context = turn(doc, 'r')
    await expect(docs.prepareDocTurn({ ...context, sessionId: 'other' })).rejects.toThrow()
    await docs.prepareDocTurn(context)
    expect((await reopen().docs.adoptDoc(id, 'test', 'r', proposal('r'))).status).toBe('stale')
    expect((await docs.adoptDoc(id, 'test', 'r', proposal('other'))).status).toBe('invalid')
    const result = await docs.adoptDoc(id, 'take', 'r', proposal('r'))
    doc = accepted(result)
    expect(doc).toMatchObject({ revision: 2, epoch: 2, blocks: [{ author: 'agent' }, { author: 'agent' }] })
    expect(await reopen().docs.adoptDoc(id, 'take', 'r', proposal('r'))).toEqual(result)
    expect((await docs.adoptDoc(id, 'again', 'r', proposal('r'))).status).toBe('stale')
    await store.rename(id, '../报告')
    const file = await docs.exportDoc(id, 2)
    expect(file.filename).toBe('报告.html')
    expect(file.html).toContain('<h1>标题</h1>')
    expect(file.html).not.toMatch(/alert|data-block|session/)
  })

  it('invalidates cancelled, expired, rebound and out-of-date turns', async () => {
    for (const name of ['cancel', 'expire', 'changed', 'session']) await docs.prepareDocTurn(turn(doc, name))
    expect(await docs.cancelDocTurn(id, 'cancel')).toBe(true)
    expect((await docs.adoptDoc(id, 'a', 'cancel', proposal('cancel'))).status).toBe('stale')
    const clock = vi.spyOn(Date, 'now').mockReturnValue(Date.now() + 31 * 60000)
    expect((await docs.adoptDoc(id, 'b', 'expire', proposal('expire'))).status).toBe('stale')
    clock.mockRestore()
    accepted(await docs.saveDocBlocks(id, edit(doc, 'x')))
    expect((await docs.adoptDoc(id, 'c', 'changed', proposal('changed'))).status).toBe('stale')
    await store.attachSession(id, 'new')
    expect(await docs.cancelDocTurn(id, 'session')).toBe(false)
  })

  it('freezes the second occurrence, denies ask/expanded edits and accepts after unrelated changes', async () => {
    doc = accepted(await docs.saveDocStructure(id, 'shape', 1, 1, [paragraph('周五周五'), paragraph('右')]))
    const b = doc.blocks[0]
    const selection = {
      id: 's', workId: id, revisionSnapshot: 2, epoch: 1, createdAt: doc.updatedAt, images: [],
      ranges: [{ rangeId: 'r', blockId: b.id, leafId: leaves(b)[0].id, baseRevision: 1, start: 2, end: 4, quote: '周五' }],
    }
    const patch = { kind: 'ranges' as const, requestId: 'p', edits: [{ rangeId: 'r', baseRevision: 1, replacementText: '周一' }] }
    await docs.prepareDocTurn({ ...turn(doc, 'ask'), scope: { mode: 'ask', selection } })
    expect((await docs.applyDocPatch(id, 'ask', 'ask', { ...patch, requestId: 'ask' })).status).toBe('invalid')
    await docs.prepareDocTurn({ ...turn(doc, 'p'), scope: { mode: 'ranges', selection } })
    selection.ranges[0].start = 0
    selection.ranges[0].end = 2
    const invalid = { ...patch, edits: [...patch.edits, { ...patch.edits[0], rangeId: 'extra' }] }
    expect((await docs.applyDocPatch(id, 'bad', 'p', invalid)).status).toBe('invalid')
    accepted(await docs.saveDocBlocks(id, edit(doc, '另一段', 1)))
    doc = accepted(await docs.applyDocPatch(id, 'ok', 'p', patch))
    expect(texts(doc)).toEqual(['周五周一', '另一段'])
    expect(doc.blocks.map(b => b.author)).toEqual(['agent', 'human'])
  })

  it('only supplies selected, verified images and keeps history and copies self-contained', async () => {
    const { default: sharp } = await import('sharp')
    const png = await sharp({ create: { width: 2, height: 2, channels: 3, background: 'red' } }).png().toBuffer()
    const asset = await docs.importDocImage(id, `data:image/png;base64,${png.toString('base64')}`)
    const image: DocBlock = {
      kind: 'image', id: docId(), alt: '图', caption: { id: docId(), runs: [] }, assetId: asset.assetId,
      revision: 1, author: 'human', updatedAt: doc.updatedAt,
    }
    const other = await docs.createDocWork('other', 'html', 'another')
    await expect(docs.getDocThumbnail(other.work.id, asset.assetId)).rejects.toThrow()
    expect((await docs.saveDocStructure(id, 'dup', 1, 1, [image, image])).status).toBe('invalid')
    await expect(docs.getDocThumbnail(id, asset.assetId)).rejects.toThrow('missing')
    await docs.importDocImage(id, `data:image/png;base64,${png.toString('base64')}`)
    doc = accepted(await docs.saveDocStructure(id, 'img', 1, 1, [image]))
    const selection = {
      id: 's', workId: id, epoch: 1, revisionSnapshot: 2, ranges: [], createdAt: doc.updatedAt,
      images: [{ ...asset, alt: image.alt, blockId: image.id, baseRevision: 1, ordinal: 1, refId: 'i' }],
    }
    const context: TurnContext = { ...turn(doc, 'image'), scope: { mode: 'ask', selection } }
    selection.images[0].width++
    await expect(docs.prepareDocTurn(context)).rejects.toThrow('stale')
    selection.images[0].width--
    await docs.prepareDocTurn(context)
    expect(await docs.prepareDocImages(id, 'image')).toEqual([{ refId: 'i', ordinal: 1, handle: await docs.getDocThumbnail(id, asset.assetId) }])
    expect(await readFile(join(dir, 'versions', '2-img.html'), 'utf8')).toContain(`../assets/${asset.assetId}.webp`)
    const copy = await docs.copyDocWork(id)
    accepted(await docs.saveDocStructure(id, 'remove', 1, 2, [paragraph('x')]))
    expect((await docs.saveDocStructure(id, 'old', 1, 2, [image])).status).toBe('stale')
    await expect(docs.prepareDocImages(id, 'image')).rejects.toThrow('stale')
    expect((await docs.exportDoc(id, 2)).html).toContain('data:image/webp;base64,')
    await store.remove(id)
    expect((await docs.exportDoc(copy.id, 1)).html).toContain('data:image/webp;base64,')
  })
})
