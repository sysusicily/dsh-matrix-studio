import { createHash, randomUUID } from 'node:crypto'
import { access, mkdir, open, readFile, readdir, rename, rm } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { setTimeout as delay } from 'node:timers/promises'
import { isDeepStrictEqual } from 'node:util'
import { channelCreatable } from '../modules/index.js'
import { docFormats } from '../modules/office/channels/doc/adapters.js'
import {
  docId, isDocId, parseProposal, type Body, type CommitResult, type DocAsset, type DocAuthor,
  type DocBlock, type DocDocument, type DocEdit, type DocFormat, type DocVersion,
  type Proposal, type TurnContext,
} from '../shared/doc.js'
import { applyRanges, leaves, parseHtml, renderDocument, validateBody, validateSelection } from '../shared/doc-sanitize.js'
import { assertWorkId, newWork, parseWork, withSession, withTitle, WorkStoreError, type Work, type WorkFileError } from '../shared/work.js'
import { DocAssets } from './doc-assets.js'

type Failure = Extract<CommitResult, { ids: string[] }>['status']
class FailureError extends WorkStoreError {
  constructor(readonly status: Failure, readonly ids: string[] = []) { super(status) }
}

function check(ok: unknown, status: Failure = 'invalid', ids?: string[]): asserts ok {
  if (!ok) throw new FailureError(status, ids)
}

function failure(error: unknown): FailureError {
  if (error instanceof FailureError) return error
  if ((error as NodeJS.ErrnoException)?.code === 'ENOENT') return new FailureError('missing')
  const message = error instanceof Error ? error.message : error
  if (message === 'stale' || message === 'invalid' || message === 'too-large' || message === 'missing') {
    return new FailureError(message)
  }
  return new FailureError(error instanceof TypeError || error instanceof WorkStoreError ? 'invalid' : 'io-error')
}

function key(value: string) {
  check(typeof value === 'string' && /^[a-zA-Z0-9_-]{1,128}$/.test(value))
  return value
}

function positive(n: number) {
  return Number.isSafeInteger(n) && n > 0
}

function digest(data: string) {
  return createHash('sha256').update(data).digest('hex')
}

async function exists(file: string) {
  try { await access(file); return true } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return false
    throw error
  }
}

async function atomic(file: string, data: string) {
  const dir = dirname(file)
  await mkdir(dir, { recursive: true })
  const tmp = join(dir, `.${randomUUID()}.tmp`)
  try {
    const handle = await open(tmp, 'wx', 0o600)
    try {
      await handle.writeFile(data)
      await handle.sync()
    } finally { await handle.close() }
    await rename(tmp, file)
    if (process.platform !== 'win32') {
      const directory = await open(dir, 'r')
      try { await directory.sync() } finally { await directory.close() }
    }
  } finally { await rm(tmp, { force: true }) }
}

// A separate OS-backed lock per work, outside the tree removed on deletion.
// SQLite only holds the lock; no user content is stored there. A dead host
// releases it automatically. Never synchronously block the event loop on BUSY.
const pending = new Map<string, Promise<void>>()
async function locked<T>(path: string, run: () => Promise<T>): Promise<T> {
  const prior = pending.get(path)
  let release!: () => void
  const done = new Promise<void>(resolve => { release = resolve })
  pending.set(path, done)
  try {
    await prior
    await mkdir(dirname(path), { recursive: true })
    const { DatabaseSync } = await import('node:sqlite')
    const db = new DatabaseSync(path)
    try {
      for (let attempt = 0; ; attempt++) {
        try { db.exec('BEGIN IMMEDIATE'); break } catch (error) {
          if ((error as { errcode?: number }).errcode !== 5 || attempt >= 500) throw error
          await delay(20)
        }
      }
      return await run()
    } finally { db.close() }
  } finally {
    release()
    if (pending.get(path) === done) pending.delete(path)
  }
}

type Operation = { opId: string; requestHash: string; revision: number }
type Entry = DocVersion & Operation & { epoch: number; hash: string; full: boolean }
type Head = {
  schemaVersion: 1; workId: string; revision: number; epoch: number
  history: Entry[]; unchanged: Operation[]; retired: [string, number][]; assets: string[]
}
type Snapshot = DocVersion & Operation & {
  schemaVersion: 1; workId: string; epoch: number; parent: string | null
  blocks: DocBlock[]; order?: string[]
}
type Turn = { context?: TurnContext; expires: number }
type Change = (doc: DocDocument, work: Work, head: Head) => Promise<DocBlock[]> | DocBlock[]

function bodyOf({ id, revision, author, updatedAt, ...body }: DocBlock): Body {
  return validateBody(body)
}

function rebuild(bodies: Body[], author: DocAuthor, updatedAt: string): DocBlock[] {
  if (!bodies.length) bodies = [{ kind: 'paragraph', leaf: { id: docId(), runs: [] } }]
  return bodies.map(input => {
    const body = structuredClone(validateBody(input))
    for (const leaf of leaves(body)) leaf.id = docId()
    return { ...body, id: docId(), revision: 1, author, updatedAt }
  })
}

function validateBlocks(blocks: DocBlock[]) {
  check(blocks.length)
  check(blocks.length <= 2000, 'too-large')
  const ids = new Set<string>()
  for (const block of blocks) {
    check(positive(block.revision) && ['human', 'agent', 'import'].includes(block.author))
    const body = bodyOf(block)
    check(isDeepStrictEqual(block, { ...body, id: block.id, revision: block.revision, author: block.author, updatedAt: block.updatedAt }))
    for (const { id } of [block, ...leaves(body)]) {
      check(isDocId(id) && !ids.has(id))
      ids.add(id)
    }
  }
}

function base(doc: DocDocument, epoch: number, revision: number, exact = true) {
  check(positive(epoch) && positive(revision))
  check(doc.epoch === epoch && (exact ? revision === doc.revision : revision <= doc.revision), 'stale')
}

function editBlocks(doc: DocDocument, changes: DocEdit['changes'], author: DocAuthor): DocBlock[] {
  check(Array.isArray(changes))
  check(changes.length <= 2000, 'too-large')
  const index = new Map(doc.blocks.map(b => [b.id, b]))
  const seen = new Set<string>()
  const updatedAt = new Date().toISOString()
  for (const { blockId, baseRevision, body } of changes) {
    check(!seen.has(key(blockId)) && positive(baseRevision))
    seen.add(blockId)
    const old = index.get(blockId)
    check(old, 'missing', [blockId])
    check(old.revision === baseRevision, 'stale', [blockId])
    const clean = validateBody(body)
    if (!isDeepStrictEqual(bodyOf(old), clean)) {
      index.set(blockId, { ...clean, id: blockId, revision: baseRevision + 1, author, updatedAt })
    }
  }
  return [...index.values()]
}

export class DocStore {
  private readonly turns = new Map<string, Turn>()
  /** Latest unconsumed selection turn per session, injected silently by pre-step. */
  private readonly pendingTurns = new Map<string, string>()

  constructor(
    private readonly worksDir: string | undefined,
    private readonly readWork: (dir: string, id: string) => Promise<Work>,
  ) {}

  private get works() {
    if (!this.worksDir) throw new WorkStoreError('no-profile')
    return this.worksDir
  }

  private get root() { return join(dirname(this.works), 'documents') }
  private dir(id: string) { return join(this.root, assertWorkId(id)) }
  private assets(id: string) { return new DocAssets(this.dir(id)) }
  private workFile(id: string) { return join(this.works, `${assertWorkId(id)}.json`) }
  private version(id: string, entry: Operation) {
    check(positive(entry.revision))
    return join(this.dir(id), 'versions', `${entry.revision}-${key(entry.opId)}`)
  }

  private async exclusive<T>(id: string, run: () => Promise<T>) {
    const root = this.root
    try {
      check(typeof id === 'string')
      return await locked(join(root, '.locks', assertWorkId(id)), run)
    } catch (error) { throw failure(error) }
  }

  private async access<T>(id: string, run: (work: Work) => Promise<T>) {
    return this.exclusive(id, async () => {
      const work = await this.readWork(this.works, id)
      check(work.channel === 'doc' && !work.blocks.length)
      return run(work)
    })
  }

  private async head(id: string): Promise<Head> {
    const { checksum, ...head } = JSON.parse(await readFile(join(this.dir(id), 'HEAD.json'), 'utf8'))
    check(head.schemaVersion === 1 && head.workId === id && checksum === digest(JSON.stringify(head)), 'io-error')
    check(positive(head.revision) && head.history.length === head.revision && head.history.at(-1).epoch === head.epoch, 'io-error')
    return head
  }

  private async publish(head: Head) {
    const checksum = digest(JSON.stringify(head))
    await atomic(join(this.dir(head.workId), 'HEAD.json'), JSON.stringify({ ...head, checksum }))
  }

  private async snapshot(work: Work, head: Head, revision = head.revision): Promise<DocDocument> {
    check(positive(revision) && revision <= head.revision, 'missing')
    const entry = head.history[revision - 1]
    let first = revision - 1
    while (first > 0 && !head.history[first].full) first--
    check(revision - first <= 20, 'io-error')
    let blocks: DocBlock[] = []
    for (let i = first; i < revision; i++) {
      const item = head.history[i]
      const text = await readFile(`${this.version(work.id, item)}.json`, 'utf8')
      check(digest(text) === item.hash, 'io-error')
      const data: Snapshot = JSON.parse(text)
      check(data.schemaVersion === 1 && data.workId === work.id && data.revision === i + 1 &&
        data.parent === (head.history[i - 1]?.hash ?? null) && data.opId === item.opId &&
        data.epoch === item.epoch && item.full === !data.order, 'io-error')
      if (data.order) {
        const byId = new Map([...blocks, ...data.blocks].map(b => [b.id, b]))
        blocks = data.order.map(id => {
          const b = byId.get(id)
          check(b, 'io-error')
          return b
        })
      } else blocks = data.blocks
    }
    validateBlocks(blocks)
    const doc: DocDocument = {
      schemaVersion: 1, workId: work.id, format: 'html', lang: 'zh-CN',
      revision, epoch: entry.epoch, updatedAt: entry.updatedAt, blocks,
    }
    const html = `${this.version(work.id, entry)}.html`
    if (!await exists(html)) await atomic(html, await this.project(doc, work.title))
    return doc
  }

  private async project(doc: DocDocument, title: string, embed = false) {
    const urls = new Map<string, string>()
    const assets = this.assets(doc.workId)
    for (const b of doc.blocks) {
      if (b.kind !== 'image' || urls.has(b.assetId)) continue
      const asset = await assets.read(b.assetId)
      check(asset.assetId === b.assetId)
      urls.set(b.assetId, embed ? await assets.url(b.assetId) : `blob:managed/${b.assetId}.webp`)
    }
    const html = renderDocument(doc, title, id => urls.get(id)!)
    // The shared renderer rejects relative URLs on untrusted input. Only
    // translate controlled, digest-addressed image sources in the disk view.
    return embed ? html : html.replace(/<img src="blob:managed\/([a-f0-9]{64})\.webp"/g, '<img src="../assets/$1.webp"')
  }

  private async append(work: Work, head: Head, doc: DocDocument, op: Operation, source: string, author: DocAuthor, old?: DocDocument) {
    validateBlocks(doc.blocks)
    const html = await this.project(doc, work.title)
    const full = !old || doc.epoch !== old.epoch || (doc.revision - 1) % 20 === 0
    const prior = new Map(old?.blocks.map(b => [b.id, b]))
    const summary = { ...op, author, source, updatedAt: doc.updatedAt, epoch: doc.epoch }
    const data: Snapshot = {
      ...summary, schemaVersion: 1, workId: work.id, parent: head.history.at(-1)?.hash ?? null,
      blocks: full ? doc.blocks : doc.blocks.filter(b => prior.get(b.id) !== b),
      ...(!full && { order: doc.blocks.map(b => b.id) }),
    }
    const text = JSON.stringify(data)
    const hash = digest(text)
    const file = this.version(work.id, op)
    await atomic(`${file}.json`, text)
    await atomic(`${file}.html`, html)
    check(digest(await readFile(`${file}.json`, 'utf8')) === hash && await readFile(`${file}.html`, 'utf8') === html, 'io-error')
    head.history.push({ ...summary, full, hash })
    const assets = new Set(head.assets)
    for (const b of doc.blocks) if (b.kind === 'image') assets.add(b.assetId)
    head.assets = [...assets]
    head.revision = doc.revision
    head.epoch = doc.epoch
    if (old && old.epoch === doc.epoch) {
      const retired = new Map(head.retired)
      for (const b of doc.blocks) prior.delete(b.id)
      for (const b of prior.values()) retired.set(b.id, b.revision)
      head.retired = [...retired]
    } else head.retired = []
    await this.publish(head)
  }

  async listDocFormats() {
    return docFormats.map(format => ({ ...format }))
  }

  async createDocWork(opId: string, format: DocFormat, title: string, sessionId?: string) {
    check(format === 'html' && typeof title === 'string')
    if (!channelCreatable('doc')) throw new WorkStoreError('domain-disabled')
    const id = `doc-${digest(key(opId))}`
    const work = withTitle(newWork('doc', id), title)
    return this.initialize(sessionId ? withSession(work, sessionId) : work, opId)
  }

  async copyDocWork(id: string, sessionId?: string): Promise<Work> {
    if (!channelCreatable('doc')) throw new WorkStoreError('domain-disabled')
    return this.access(id, async work => {
      check(!sessionId || sessionId !== work.sessionId)
      const doc = await this.snapshot(work, await this.head(id))
      const copy = newWork('doc', undefined, work.title)
      return (await this.initialize(sessionId ? withSession(copy, sessionId) : copy, docId(), doc)).work
    })
  }

  private async initialize(work: Work, opId: string, from?: DocDocument) {
    const id = work.id
    const requestHash = digest(JSON.stringify(work))
    return this.exclusive(id, async () => {
      const dir = this.dir(id)
      check(!await exists(join(this.root, '.deleted', id)) && !await exists(join(this.root, '.deleting', id)), 'missing')
      const intent = join(this.root, '.pending', id)
      if (await exists(join(dir, 'HEAD.json'))) {
        const head = await this.head(id)
        const first = head.history[0]
        check(first.opId === opId && first.requestHash === requestHash)
        const document = await this.snapshot(work, head, 1)
        work.updatedAt = document.updatedAt
        if (!await exists(this.workFile(id))) {
          check(await exists(intent), 'missing')
          await atomic(this.workFile(id), JSON.stringify(work))
        }
        await rm(intent, { force: true })
        return { work, document }
      }
      check(!await exists(this.workFile(id)), 'io-error')
      if (await exists(intent)) check(await readFile(intent, 'utf8') === JSON.stringify(work))
      await atomic(intent, JSON.stringify(work))
      if (from) {
        const assets = this.assets(from.workId)
        const target = this.assets(id)
        const ids = new Set(from.blocks.flatMap(b => b.kind === 'image' ? [b.assetId] : []))
        for (const assetId of ids) await assets.copyTo(assetId, target)
      }
      const updatedAt = new Date().toISOString()
      const author = from ? 'import' : 'human'
      const document: DocDocument = {
        schemaVersion: 1, workId: id, format: 'html', lang: 'zh-CN', epoch: 1, revision: 1,
        blocks: rebuild(from?.blocks.map(bodyOf) ?? [], author, updatedAt), updatedAt,
      }
      const head: Head = { schemaVersion: 1, workId: id, revision: 0, epoch: 1, history: [], unchanged: [], retired: [], assets: [] }
      await this.append(work, head, document, { opId, requestHash, revision: 1 }, from ? 'copy' : 'create', author)
      work.updatedAt = updatedAt
      await atomic(this.workFile(id), JSON.stringify(work))
      await rm(intent, { force: true })
      return { work, document }
    })
  }

  // Work publication follows HEAD. Complete committed intents and roll back
  // interrupted preparations. Never infer a commit from loose version files.
  async recover(): Promise<WorkFileError[]> {
    const errors: WorkFileError[] = []
    for (const phase of ['.deleting', '.pending']) {
      const directory = join(this.root, phase)
      if (!await exists(directory)) continue
      for (const id of await readdir(directory)) {
        if (id.startsWith('.')) continue
        await this.exclusive(id, async () => {
          const intent = join(directory, id)
          if (!await exists(intent)) return
          if (phase === '.deleting') return this.finishRemoval(id)
          if (!await exists(this.workFile(id)) && !await exists(join(this.root, '.deleted', id))) {
            if (await exists(join(this.dir(id), 'HEAD.json'))) {
              const text = await readFile(intent, 'utf8')
              const work = parseWork(JSON.parse(text))
              const head = await this.head(id)
              check(work.channel === 'doc' && work.id === id && head.history[0].requestHash === digest(text))
              work.updatedAt = (await this.snapshot(work, head)).updatedAt
              await atomic(this.workFile(id), JSON.stringify(work))
            } else await rm(this.dir(id), { recursive: true, force: true })
          }
          await rm(intent, { force: true })
        }).catch(error => errors.push({ id, message: failure(error).status }))
      }
    }
    return errors
  }

  async updateWork(id: string, update: (work: Work) => Work) {
    return this.access(id, async work => {
      const next = parseWork(update(work))
      check(next.channel === 'doc' && next.id === id && !next.blocks.length)
      await atomic(this.workFile(id), JSON.stringify(next))
      if (work.sessionId !== next.sessionId) this.invalidate(id)
      return next
    })
  }

  async remove(id: string) {
    return this.access(id, async () => {
      const marker = join(this.root, '.deleting', id)
      await mkdir(dirname(marker), { recursive: true })
      await rename(this.workFile(id), marker)
      await this.finishRemoval(id)
    })
  }

  private async finishRemoval(id: string) {
    this.invalidate(id)
    await atomic(join(this.root, '.deleted', id), '')
    await rm(this.dir(id), { force: true, recursive: true })
    await rm(join(this.root, '.deleting', id), { force: true })
  }

  async readDoc(id: string, _knownRevision?: number) {
    return this.access(id, async work => {
      const doc = await this.snapshot(work, await this.head(id))
      if (doc.updatedAt !== work.updatedAt) await this.touch(work, doc)
      return doc
    })
  }

  private async touch(work: Work, doc: DocDocument) {
    // HEAD is already durable. A failed list-cache update is repaired on read.
    await atomic(this.workFile(work.id), JSON.stringify({ ...work, updatedAt: doc.updatedAt })).catch(() => {})
  }

  async listDocVersions(id: string, cursor?: number): Promise<DocVersion[]> {
    return this.access(id, async () => {
      const head = await this.head(id)
      check(cursor === undefined || positive(cursor))
      const end = cursor === undefined ? head.revision : Math.min(cursor - 1, head.revision)
      return head.history.slice(Math.max(0, end - 20), end).reverse()
        .map(({ revision, updatedAt, author, source }) => ({ revision, updatedAt, author, source }))
    })
  }

  async getDocVersion(id: string, revision: number) {
    return this.access(id, async work => this.snapshot(work, await this.head(id), revision))
  }

  async exportDoc(id: string, revision: number) {
    return this.access(id, async work => {
      const doc = await this.snapshot(work, await this.head(id), revision)
      const name = work.title.replace(/[\\/:*?"<>|\p{Cc}]/gu, '').trim().replace(/^\.+|\.+$/g, '')
      return { filename: `${name || '未命名文档'}.html`, html: await this.project(doc, work.title, true) }
    })
  }

  private async commit(
    id: string,
    opId: string,
    source: string,
    payload: unknown,
    change: Change,
    options: { requestId?: string; author?: DocAuthor; reset?: boolean } = {},
  ): Promise<CommitResult> {
    const { requestId } = options
    // An answer is written from a conversation window that always holds the
    // whole history, so the same answer can be offered on every visit. Its
    // receipt must therefore read as "nothing changed" rather than "just
    // applied", or a replay would roll the document back to where it landed.
    const replayable = source === 'answer' || source === 'answer-append'
    try {
      key(opId)
      const requestHash = digest(JSON.stringify([source, payload]))
      return await this.access<CommitResult>(id, async work => {
        const head = await this.head(id)
        const receipt = head.history.find(r => r.opId === opId)
        const prior = receipt ?? head.unchanged.find(r => r.opId === opId)
        if (prior) {
          check(prior.requestHash === requestHash)
          const document = await this.snapshot(work, head, replayable ? head.revision : prior.revision)
          return {
            status: replayable || !receipt ? 'unchanged' : 'accepted',
            revision: document.revision, blocks: document.blocks, document,
          }
        }
        const old = await this.snapshot(work, head)
        const blocks = await change(old, work, head)
        // A reset replaces the whole body, so block identity does not survive and
        // every anchor held against the old words is void. A localized write keeps
        // the epoch, which is what lets a stale suggestion stay comparable.
        const reset = options.reset === true || source === 'restore' || source === 'document'
        const same = reset
          ? isDeepStrictEqual(blocks.map(content), old.blocks.map(content))
          : isDeepStrictEqual(blocks, old.blocks)
        const revision = same ? old.revision : old.revision + 1
        const op = { opId, requestHash, revision }
        let document = old
        if (same) {
          head.unchanged.push(op)
          await this.publish(head)
        } else {
          document = { ...old, revision, blocks, epoch: reset ? old.epoch + 1 : old.epoch, updatedAt: new Date().toISOString() }
          const author = options.author ?? (requestId ? 'agent' : 'human')
          await this.append(work, head, document, op, source, author, old)
          await this.touch(work, document)
          if (reset) this.invalidate(id)
        }
        if (requestId) this.consume(requestId)
        return { status: same ? 'unchanged' : 'accepted', revision, blocks: document.blocks, document }
      })
    } catch (error) {
      const { status, ids } = failure(error)
      return { status, ids }
    }
  }

  async saveDocBlocks(id: string, edit: DocEdit) {
    const input = structuredClone(edit)
    const result = await this.commit(id, input?.opId, 'edit', input, doc => {
      base(doc, input.epoch, input.baseDocRevision, false)
      return editBlocks(doc, input.changes, 'human')
    })
    if ('ids' in result && Array.isArray(input?.changes)) await this.discardStaged(id, input.changes.map(c => c?.body))
    return result
  }

  async saveDocStructure(id: string, opId: string, epoch: number, revision: number, input: DocBlock[]) {
    const blocks = structuredClone(input)
    const result = await this.commit(id, opId, 'structure', [epoch, revision, blocks], (doc, _work, head) => {
      base(doc, epoch, revision)
      check(Array.isArray(blocks))
      check(blocks.length <= 2000, 'too-large')
      const updatedAt = new Date().toISOString()
      if (!blocks.length) return rebuild([], 'human', updatedAt)
      const old = new Map(doc.blocks.map(b => [b.id, b]))
      const retired = new Map(head.retired)
      return blocks.map(block => {
        const id = key(block.id)
        const previous = old.get(id)
        const body = bodyOf(block)
        if (previous && isDeepStrictEqual(body, bodyOf(previous))) return previous
        // A deleted block reinserted by Undo must not resurrect an old anchor.
        const prior = previous?.revision ?? retired.get(id) ?? 0
        return { ...body, id, revision: prior + 1, author: 'human' as const, updatedAt }
      })
    })
    if ('ids' in result && Array.isArray(blocks)) await this.discardStaged(id, blocks)
    return result
  }

  private async discardStaged(id: string, bodies: Body[]) {
    const attempted = new Set(bodies.flatMap(b => b?.kind === 'image' && typeof b.assetId === 'string'
      && /^[0-9a-f]{64}$/.test(b.assetId) ? [b.assetId] : []))
    if (!attempted.size) return
    // Re-check durable HEAD, even after an ambiguous write failure. If we
    // cannot prove that no committed version refers to a file, keep it.
    await this.access(id, async () => {
      const retained = new Set((await this.head(id)).assets)
      for (const hash of attempted) {
        if (!retained.has(hash)) await rm(join(this.dir(id), 'assets', `${hash}.webp`), { force: true })
      }
    }).catch(() => {})
  }

  async restoreDocVersion(id: string, n: number, baseDocRevision: number, opId: string) {
    return this.commit(id, opId, 'restore', [n, baseDocRevision], async (doc, work, head) => {
      base(doc, doc.epoch, baseDocRevision)
      const saved = await this.snapshot(work, head, n)
      return rebuild(saved.blocks.map(bodyOf), 'human', new Date().toISOString())
    })
  }

  private consume(requestId: string) {
    const turn = this.turns.get(requestId)
    if (turn?.context && this.pendingTurns.get(turn.context.sessionId) === requestId) {
      this.pendingTurns.delete(turn.context.sessionId)
    }
    if (turn) delete turn.context
  }

  private invalidate(id: string) {
    for (const [requestId, turn] of this.turns) {
      if (turn.context?.workId === id) {
        if (this.pendingTurns.get(turn.context.sessionId) === requestId) {
          this.pendingTurns.delete(turn.context.sessionId)
        }
        delete turn.context
      }
    }
  }

  private async validateTurn(work: Work, doc: DocDocument, context: TurnContext) {
    const { scope, requestId, sessionId } = context
    check(isDocId(requestId) && work.id === context.workId && sessionId && work.sessionId === sessionId)
    if (scope.mode === 'document') {
      base(doc, scope.epoch, scope.baseDocRevision)
      return
    }
    check(scope.mode === 'ranges' || scope.mode === 'ask')
    const { selection } = scope
    check(scope.mode === 'ask' || selection.ranges.length)
    validateSelection(doc, selection)
    check(selection.images.length <= 4, 'too-large')
    const assets = this.assets(work.id)
    for (const image of selection.images) {
      const block = doc.blocks.find(b => b.id === image.blockId)
      if (block?.kind === 'html') {
        check(block.revision === image.baseRevision && image.assetId === block.id && /<img[\s>]/i.test(block.html), 'stale')
        continue
      }
      check(block?.kind === 'image' && block.revision === image.baseRevision && block.assetId === image.assetId, 'stale')
      const data = await assets.read(block.assetId)
      check(image.sha256 === data.sha256 && image.mime === data.mime && image.width === data.width &&
        image.height === data.height && image.alt === block.alt, 'stale')
    }
  }

  async prepareDocTurn(input: TurnContext) {
    const context = structuredClone(input)
    const { requestId, workId } = context
    return this.access(workId, async work => {
      const doc = await this.snapshot(work, await this.head(workId))
      await this.validateTurn(work, doc, context)
      const now = Date.now()
      for (const [id, turn] of this.turns) if (turn.expires <= now) this.turns.delete(id)
      const existing = this.turns.get(requestId)
      check(!existing || isDeepStrictEqual(existing.context, context))
      const expires = existing?.expires ?? now + 30 * 60_000
      if (!existing) {
        const turn = { context, expires }
        this.turns.set(requestId, turn)
        setTimeout(() => {
          if (this.turns.get(requestId) === turn) {
            if (this.pendingTurns.get(context.sessionId) === requestId) {
              this.pendingTurns.delete(context.sessionId)
            }
            this.turns.delete(requestId)
          }
        }, expires - now).unref()
      }
      if (context.scope.mode === 'document') {
        this.pendingTurns.delete(context.sessionId)
      } else {
        this.pendingTurns.set(context.sessionId, requestId)
      }
      return { requestId, expiresAt: new Date(expires).toISOString() }
    })
  }

  /**
   * Take the pending selection turn for a session when the user sends a message,
   * leaving it frozen in `turns` so the model's edit proposal can still apply.
   */
  async takeSessionTurn(work: Work, doc: DocDocument): Promise<TurnContext | undefined> {
    const sessionId = work.sessionId
    if (!sessionId) return undefined
    const pendingId = this.pendingTurns.get(sessionId)
    if (!pendingId) return undefined
    this.pendingTurns.delete(sessionId)
    const entry = this.turns.get(pendingId)
    if (!entry?.context || entry.expires <= Date.now() || entry.context.workId !== work.id) {
      return undefined
    }
    try {
      await this.validateTurn(work, doc, entry.context)
      return entry.context
    } catch {
      return undefined
    }
  }

  async cancelDocTurn(workId: string, requestId: string) {
    return this.access(workId, async () => {
      const turn = this.turns.get(requestId)
      if (turn?.context?.workId !== workId || turn.expires <= Date.now()) return false
      this.consume(requestId)
      return true
    })
  }

  private async frozen(work: Work, doc: DocDocument, requestId: string) {
    const turn = this.turns.get(requestId)
    check(turn?.context && turn.expires > Date.now(), 'stale')
    await this.validateTurn(work, doc, turn.context)
    return turn.context.scope
  }

  async applyDocPatch(id: string, opId: string, requestId: string, input: Proposal) {
    const proposal = structuredClone(input)
    return this.commit(id, opId, 'ranges', [requestId, proposal], async (doc, work) => {
      const parsed = parseProposal(proposal)
      check(parsed?.kind === 'ranges' && parsed.requestId === requestId)
      const scope = await this.frozen(work, doc, requestId)
      check(scope.mode === 'ranges')
      return editBlocks(doc, applyRanges(doc, scope.selection, parsed), 'agent')
    }, { requestId })
  }

  async adoptDoc(id: string, opId: string, requestId: string, input: Proposal) {
    const proposal = structuredClone(input)
    return this.commit(id, opId, 'document', [requestId, proposal], async (doc, work) => {
      const parsed = parseProposal(proposal)
      check(parsed?.kind === 'document' && parsed.requestId === requestId)
      const scope = await this.frozen(work, doc, requestId)
      check(scope.mode === 'document' && parsed.baseDocRevision === scope.baseDocRevision)
      const bodies = parseHtml(parsed.html)
      check(bodies.length && bodies.every(b => b.kind !== 'image'))
      return rebuild(bodies, 'agent', new Date().toISOString())
    }, { requestId })
  }

  /**
   * Write one assistant answer into the body as the user asked, without a
   * proposal object.
   *
   * This is the path a plain answer takes: the model wrote the article as prose
   * instead of calling the tool, so the words themselves are the result. The
   * commit is an ordinary full-document replace, keyed by `opId`, so a retry
   * returns the first receipt and a concurrent edit makes it `stale` rather
   * than overwriting someone's typing.
   * @param id - the work.
   * @param opId - idempotency key for this exact write.
   * @param expectedRevision - the revision the answer was written against.
   * @param bodies - already-parsed blocks.
   * @param replace - true replaces the body, false appends to it.
   */
  /**
   * Write assistant-produced bodies into the body.
   *
   * This is the path a conversation takes when it is the writing surface: the
   * answer is already the document the user asked for, so it is committed
   * instead of parked as a proposal. Replacing the body resets identity and
   * epoch, like any other whole-document write; appending keeps the epoch so
   * existing anchors stay comparable.
   * @param id - the work.
   * @param opId - idempotency key, so a retry returns the first receipt.
   * @param expectedRevision - the revision the answer was written against.
   * @param bodies - blocks the caller already sanitized.
   * @param replace - true replaces the body, false appends to it.
   */
  async writeAnswer(id: string, opId: string, expectedRevision: number, bodies: Body[], replace: boolean) {
    const input = structuredClone(bodies)
    // The payload deliberately leaves out the target revision: the key names one
    // answer, and the same answer offered again — after the document has moved on
    // — is the same request, not a conflict. The revision is still enforced
    // inside the change, so a first attempt against newer words is refused.
    return this.commit(
      id, opId, replace ? 'answer' : 'answer-append', [replace, input],
      (doc) => {
        check(Array.isArray(input) && input.length > 0)
        check(positive(expectedRevision) && expectedRevision <= doc.revision)
        // The answer was written for these words. If they have moved, the write
        // is refused rather than landing on text nobody read.
        check(expectedRevision === doc.revision, 'stale')
        // Same rule as `adoptDoc`: an answer cannot mint image references, because
        // only the host creates assets and one invented id would render as a gap.
        const added = rebuild(input, 'agent', new Date().toISOString())
        check(added.every(block => block.kind !== 'image'))
        return replace ? added : [...doc.blocks, ...added]
      },
      { author: 'agent', reset: replace },
    )
  }

  /** Read one stored work by id, for the session index. */
  async readWorkById(id: string): Promise<Work> {
    return this.readWork(this.works, assertWorkId(id))
  }

  /** Find the doc work that owns one conversation, so a turn can be contextualized. */
  async findDocWorkBySession(sessionId: string): Promise<Work | undefined> {    if (!this.worksDir || typeof sessionId !== 'string' || sessionId.length === 0) return undefined
    const names = await readdir(this.worksDir).catch(() => [] as string[])
    let found: Work | undefined
    for (const name of names.sort()) {
      if (!name.endsWith('.json') || name.startsWith('.')) continue
      const id = name.slice(0, -'.json'.length)
      let work: Work
      try { work = await this.readWork(this.worksDir, id) } catch { continue }
      if (work.channel === 'doc' && work.sessionId === sessionId) {
        // Keep looking: a stale duplicate must not shadow the newest binding.
        if (found === undefined || (work.updatedAt ?? '') > (found.updatedAt ?? '')) found = work
      }
    }
    return found
  }

  async importDocImage(id: string, dataUrl: string): Promise<DocAsset> {
    return this.access(id, async () => this.assets(id).import(dataUrl))
  }

  async getDocAsset(id: string, assetId: string) {
    return this.access(id, async () => this.assets(id).read(assetId))
  }

  async getDocThumbnail(id: string, assetId: string) {
    return this.access(id, async () => this.assets(id).url(assetId, true))
  }

  async checkDocTurn(id: string, requestId: string) {
    await this.access(id, async work => {
      await this.frozen(work, await this.snapshot(work, await this.head(id)), requestId)
    })
  }

  async prepareDocImages(id: string, requestId: string) {
    return this.access(id, async work => {
      const doc = await this.snapshot(work, await this.head(id))
      const scope = await this.frozen(work, doc, requestId)
      if (scope.mode === 'document') return []
      const assets = this.assets(id)
      let bytes = 0
      const handles = []
      for (const { refId, ordinal, assetId } of scope.selection.images) {
        const handle = await assets.url(assetId, true)
        bytes += Buffer.byteLength(handle.slice(handle.indexOf(',') + 1), 'base64')
        check(bytes <= 12 * 1024 ** 2, 'too-large')
        handles.push({ refId, ordinal, handle })
      }
      return handles.sort((a, b) => a.ordinal - b.ordinal)
    })
  }
}

// Reset operations regenerate identities. Compare their actual contents.
function content(block: DocBlock) {
  const body = structuredClone(bodyOf(block))
  for (const leaf of leaves(body)) leaf.id = ''
  return body
}
