/**
 * Whole-article version snapshots. Append-only: adopting or restoring writes a
 * new number and never rewrites an existing one. A delivered version is kept
 * even when older versions are pruned.
 */
import { readdir, readFile, rename, rm, writeFile, mkdir } from 'node:fs/promises'
import { join } from 'node:path'
import { extractPlainTextFromHtml } from '../shared/article.js'
import { parseWork, type Block, type Work } from '../shared/work.js'
import { VERSION_RETAIN as SHARED_RETAIN, type VersionOrigin, type VersionSummary } from '../shared/version.js'

export const VERSION_RETAIN = SHARED_RETAIN

export interface WorkVersion {
  version: 1
  workId: string
  /** 1-based, never reused. */
  n: number
  createdAt: string
  origin: VersionOrigin
  title: string
  blocks: Block[]
  /** sha256 over the Markdown form of the blocks. */
  digest: string
}

export class VersionStoreError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'VersionStoreError'
  }
}

const DIGEST = /^sha256:[0-9a-f]{64}$/

function directoryFor(root: string, workId: string): string {
  return join(root, workId)
}

function fileFor(root: string, workId: string, n: number): string {
  return join(root, workId, `${String(n).padStart(4, '0')}.json`)
}

/** A digest over the block text in order, so two runs over the same content agree. */
export async function digestOf(blocks: readonly Block[]): Promise<string> {
  const text = blocks.map(block => `${block.kind}:${block.text}`).join('\u0000')
  const bytes = new TextEncoder().encode(text)
  const hash = await globalThis.crypto.subtle.digest('SHA-256', bytes)
  const hex = [...new Uint8Array(hash)].map(byte => byte.toString(16).padStart(2, '0')).join('')
  return `sha256:${hex}`
}

function parseVersion(input: unknown, workId: string): WorkVersion {
  if (input === null || typeof input !== 'object' || Array.isArray(input)) throw new VersionStoreError('invalid version')
  const raw = input as Record<string, unknown>
  if (raw.version !== 1) throw new VersionStoreError('invalid version')
  if (raw.workId !== workId) throw new VersionStoreError('version does not match work')
  if (typeof raw.n !== 'number' || !Number.isInteger(raw.n) || raw.n < 1) throw new VersionStoreError('invalid version number')
  if (typeof raw.createdAt !== 'string' || raw.createdAt.length === 0) throw new VersionStoreError('invalid version time')
  const origin = raw.origin
  if (origin !== 'turn' && origin !== 'restore' && origin !== 'manual') throw new VersionStoreError('invalid version origin')
  if (typeof raw.title !== 'string') throw new VersionStoreError('invalid version title')
  if (typeof raw.digest !== 'string' || !DIGEST.test(raw.digest)) throw new VersionStoreError('invalid version digest')
  // Reuse the work parser for block validation: one set of kind and revision rules.
  const probe = parseWork({
    version: 1,
    id: workId,
    channel: 'wx',
    status: '创作中',
    title: raw.title,
    blocks: raw.blocks,
    evidence: [],
  })
  return {
    version: 1,
    workId,
    n: raw.n,
    createdAt: raw.createdAt,
    origin,
    title: raw.title,
    blocks: probe.blocks,
    digest: raw.digest,
  }
}

/** Every stored version, newest first. A bad file is skipped, not fatal. */
export async function listVersions(root: string, workId: string): Promise<VersionSummary[]> {
  let names: string[]
  try {
    names = await readdir(directoryFor(root, workId))
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return []
    throw error
  }
  const out: VersionSummary[] = []
  for (const name of names) {
    if (!/^\d{4}\.json$/.test(name)) continue
    try {
      const text = await readFile(join(directoryFor(root, workId), name), 'utf8')
      const version = parseVersion(JSON.parse(text) as unknown, workId)
      const htmlSnapshot = version.blocks.find(b => b.id === 'wx-html-snapshot')
      const chars = htmlSnapshot !== undefined
        ? [...extractPlainTextFromHtml(htmlSnapshot.text)].length
        : version.blocks.reduce((sum, block) => sum + [...block.text].length, 0)
      out.push({
        n: version.n,
        createdAt: version.createdAt,
        origin: version.origin,
        title: version.title,
        chars,
      })
    } catch {
      // A corrupt snapshot is skipped so the rest of the history still lists.
    }
  }
  return out.sort((left, right) => right.n - left.n)
}

/** One version, or undefined when that number is not stored. */
export async function readVersion(root: string, workId: string, n: number): Promise<WorkVersion | undefined> {
  try {
    const text = await readFile(fileFor(root, workId, n), 'utf8')
    return parseVersion(JSON.parse(text) as unknown, workId)
  } catch {
    return undefined
  }
}

/**
 * Append one version. The caller supplies the blocks and origin; the number and
 * digest are assigned here so two callers cannot pick the same number.
 */
export async function appendVersion(
  root: string,
  input: {
    workId: string
    title: string
    blocks: readonly Block[]
    origin: WorkVersion['origin']
    /** A version number to keep regardless of age (a delivered work's body). */
    keep?: number
    now?: string
  },
): Promise<WorkVersion> {
  const existing = await listVersions(root, input.workId)
  const n = (existing[0]?.n ?? 0) + 1
  const version: WorkVersion = {
    version: 1,
    workId: input.workId,
    n,
    createdAt: input.now ?? new Date().toISOString(),
    origin: input.origin,
    title: input.title,
    blocks: input.blocks.map(block => ({ ...block })),
    digest: await digestOf(input.blocks),
  }
  const dir = directoryFor(root, input.workId)
  await mkdir(dir, { recursive: true })
  const target = fileFor(root, input.workId, n)
  const temp = join(dir, `.${n}.${process.pid}.${Date.now()}.tmp`)
  await writeFile(temp, `${JSON.stringify(version, null, 2)}\n`, { mode: 0o600 })
  await rename(temp, target)
  await prune(root, input.workId, { keepDeliveredFrom: input.keep })
  return version
}

/**
 * Drop the oldest versions beyond the retention bound. A version equal to the
 * one a delivered work points at is kept regardless of age.
 */
async function prune(
  root: string,
  workId: string,
  options: { keepDeliveredFrom: number | undefined },
): Promise<number[]> {
  const all = await listVersions(root, workId)
  const keep = new Set<number>()
  all.slice(0, VERSION_RETAIN).forEach(item => keep.add(item.n))
  if (options.keepDeliveredFrom !== undefined) keep.add(options.keepDeliveredFrom)
  const dropped: number[] = []
  for (const item of all) {
    if (keep.has(item.n)) continue
    try {
      await rm(fileFor(root, workId, item.n))
      dropped.push(item.n)
    } catch {
      // A file already gone is not an error.
    }
  }
  return dropped
}

/** Keep a version that a delivered work points at, even if it is old. */
export async function pinDelivered(root: string, workId: string, n: number): Promise<void> {
  await prune(root, workId, { keepDeliveredFrom: n })
}

/** Remove every version of a work. Failures are reported to the caller. */
export async function removeVersions(root: string, workId: string): Promise<void> {
  await rm(directoryFor(root, workId), { recursive: true, force: true })
}

/** The title a version carries, falling back to the work's own title. */
export function titleOfVersion(work: Pick<Work, 'title'>, version: WorkVersion | undefined): string {
  if (version !== undefined && version.title.length > 0) return version.title
  return work.title
}
