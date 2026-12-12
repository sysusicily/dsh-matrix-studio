/**
 * One JSON file per work. The write lands by renaming a temp file in the same directory.
 * A bad file is reported and the rest of the directory is kept.
 */
import { mkdir, readdir, readFile, rename, rm, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import type { ChannelId } from '../shared/domain.js'
import { channelCreatable } from '../modules/index.js'
import { findSecret, SecretFieldError } from '../shared/secret.js'
import { acceptPatch, type AcceptOutcome } from '../shared/patch.js'
import {
  assertWorkId,
  newWork,
  parseWork,
  withBrief,
  withEvidence,
  withSession,
  withStatus,
  withAccount,
  withTitle,
  WorkStoreError,
  type BriefInput,
  type Evidence,
  type Patch,
  type Work,
  type WorkStatus,
  type WorkFileError,
  type WorkList,
} from '../shared/work.js'
import { readRoster } from './wx-accounts.js'
import { DocStore } from './doc-store.js'

export type { WorkList }

export interface SaveOptions {
  /** Set only by accept. Other writes must keep each stored block revision. */
  acceptRevision?: boolean
}

export async function saveWork(worksDir: string, input: unknown, options?: SaveOptions): Promise<Work> {
  const secret = findSecret(input)
  if (secret !== undefined) throw new SecretFieldError(secret)
  const work = parseWork(input)
  // Only DocStore may publish a document (and only after committing its HEAD).
  if (work.channel === 'doc') throw new WorkStoreError('invalid')
  await assertAssignedAccount(worksDir, work)
  await assertRevisionsHeld(worksDir, work, options?.acceptRevision === true)
  await mkdir(worksDir, { recursive: true })
  const target = join(worksDir, `${work.id}.json`)
  const temp = join(worksDir, `.${work.id}.${process.pid}.${Date.now()}.tmp`)
  await writeFile(temp, `${JSON.stringify(work, null, 2)}\n`, { mode: 0o600 })
  try {
    await rename(temp, target)
  } catch (error) {
    await rm(temp, { force: true })
    throw error
  }
  return work
}

/**
 * After the one-time assignment, an official-account work must name an account
 * that is still on the roster. Earlier saves stay open so migration can stamp them.
 */
async function assertAssignedAccount(worksDir: string, work: Work): Promise<void> {
  if (work.channel !== 'wx') return
  const roster = await readRoster(dirname(dirname(worksDir)))
  if (!roster.worksMigrated) return
  if (work.accountId === undefined || !roster.accounts.some(account => account.id === work.accountId)) {
    throw new WorkStoreError('invalid account')
  }
}

/** A later save cannot change a block revision that is already on disk. */
async function assertRevisionsHeld(worksDir: string, next: Work, accepted: boolean): Promise<void> {
  let previous: Work
  try {
    previous = await readWork(worksDir, next.id)
  } catch {
    return
  }
  if (previous.channel === 'doc') throw new WorkStoreError('invalid')
  if (accepted) return
  for (const block of next.blocks) {
    const prior = previous.blocks.find(item => item.id === block.id)
    if (prior !== undefined && prior.revision !== block.revision) {
      throw new WorkStoreError('revision change requires accept')
    }
  }
}

export async function readWork(worksDir: string, id: string): Promise<Work> {
  assertWorkId(id)
  const text = await readFile(join(worksDir, `${id}.json`), 'utf8')
  const work = parseWork(JSON.parse(text) as unknown)
  if (work.id !== id) throw new WorkStoreError('id does not match file')
  return work
}

export async function listWorks(worksDir: string): Promise<WorkList> {
  let names: string[]
  try {
    names = await readdir(worksDir)
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return { works: [], errors: [] }
    throw error
  }
  const works: Work[] = []
  const errors: WorkFileError[] = []
  for (const name of names.sort()) {
    if (!name.endsWith('.json') || name.startsWith('.') || name.includes('..')) continue
    const id = name.slice(0, -'.json'.length)
    try {
      works.push(await readWork(worksDir, id))
    } catch (error) {
      errors.push({ id, message: error instanceof Error ? error.message : 'unreadable' })
    }
  }
  return { works, errors }
}

export class WorkStore {
  readonly docs: DocStore

  constructor(readonly worksDir: string | undefined) {
    this.docs = new DocStore(worksDir, readWork)
  }

  async list(): Promise<WorkList> {
    if (this.worksDir === undefined) return { works: [], errors: [] }
    const errors = await this.docs.recover()
    const result = await listWorks(this.worksDir)
    result.errors.push(...errors)
    return result
  }

  /**
   * Save one new work. The session is optional: a host that cannot mint one
   * still keeps the work, and the conversation is bound later.
   */
  async create(channel: ChannelId, accountId?: string, sessionId?: string): Promise<Work> {
    if (channel === 'doc') throw new WorkStoreError('invalid')
    if (!channelCreatable(channel)) throw new WorkStoreError('domain-disabled')
    if (this.worksDir === undefined) throw new WorkStoreError('no-profile')
    const work = newWork(channel)
    const withOwner = accountId !== undefined ? withAccount(work, accountId) : work
    return saveWork(this.worksDir, sessionId !== undefined ? withSession(withOwner, sessionId) : withOwner)
  }

  /**
   * Append evidence and keep every block revision. The file is written only
   * after the stored work is read, so a stale id does not invent a work.
   */
  async addEvidence(workId: string, evidence: Evidence): Promise<Work> {
    if (this.worksDir === undefined) throw new WorkStoreError('no-profile')
    const current = await readWork(this.worksDir, workId)
    return saveWork(this.worksDir, withEvidence(current, evidence))
  }

  /** Replace the brief. Blocks, status, title, and ownership stay as stored. */
  async saveBrief(workId: string, brief: BriefInput): Promise<Work> {
    if (this.worksDir === undefined) throw new WorkStoreError('no-profile')
    const current = await readWork(this.worksDir, assertWorkId(workId))
    return saveWork(this.worksDir, withBrief(current, brief))
  }

  /**
   * Write one accepted patch. A mismatched revision is refused and the file stays as stored.
   */
  async accept(workId: string, patch: Patch): Promise<AcceptOutcome> {
    if (this.worksDir === undefined) throw new WorkStoreError('no-profile')
    const current = await readWork(this.worksDir, assertWorkId(workId))
    if (current.channel === 'doc') throw new WorkStoreError('invalid')
    const outcome = acceptPatch(current, patch)
    if (outcome.status !== 'accepted') return outcome
    return { status: 'accepted', work: await saveWork(this.worksDir, outcome.work, { acceptRevision: true }) }
  }

  /** Store the harness session id. The chat transcript is not copied onto the work. */
  async attachSession(workId: string, sessionId: string): Promise<Work> {
    if (this.worksDir === undefined) throw new WorkStoreError('no-profile')
    const current = await readWork(this.worksDir, assertWorkId(workId))
    if (current.channel === 'doc') return this.docs.updateWork(workId, work => withSession(work, sessionId))
    if (current.sessionId !== undefined) return current
    return saveWork(this.worksDir, withSession(current, sessionId))
  }

  /** Change the status only. Channel, title, blocks, and evidence stay on disk as stored. */
  async setStatus(workId: string, status: WorkStatus): Promise<Work> {
    if (this.worksDir === undefined) throw new WorkStoreError('no-profile')
    const current = await readWork(this.worksDir, assertWorkId(workId))
    if (current.channel === 'doc') return this.docs.updateWork(workId, work => withStatus(work, status))
    return saveWork(this.worksDir, withStatus(current, status))
  }

  /** Change the title only. Channel, status, blocks, and evidence stay on disk as stored. */
  async rename(workId: string, title: string): Promise<Work> {
    if (this.worksDir === undefined) throw new WorkStoreError('no-profile')
    const current = await readWork(this.worksDir, assertWorkId(workId))
    if (current.channel === 'doc') return this.docs.updateWork(workId, work => withTitle(work, title))
    return saveWork(this.worksDir, withTitle(current, title))
  }

  async remove(workId: string): Promise<void> {
    if (this.worksDir === undefined) throw new WorkStoreError('no-profile')
    const id = assertWorkId(workId)
    const current = await readWork(this.worksDir, id)
    if (current.channel === 'doc') return this.docs.remove(id)
    await rm(join(this.worksDir, `${id}.json`))
  }
}
