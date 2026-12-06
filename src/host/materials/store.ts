/**
 * Snapshot storage for materials.
 *
 * One file per material under `<profile>/dsh-matrix-studio/materials/<workId>/`.
 * The body lives here, never in the work file, and the digest lets a prompt say
 * exactly which snapshot it used.
 */
import { mkdir, readdir, readFile, rename, rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import type { MaterialSnapshot } from '../../shared/material.js'
import { MATERIAL_BODY_MAX } from '../../shared/material.js'
import type { SourceKind, SourceProvider } from '../../shared/work.js'

export class MaterialStoreError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'MaterialStoreError'
  }
}

const DIGEST = /^sha256:[0-9a-f]{64}$/

function directoryFor(root: string, workId: string): string {
  return join(root, workId)
}

function fileFor(root: string, workId: string, id: string): string {
  return join(root, workId, `${id}.json`)
}

/** sha256 over the normalized Markdown, hex encoded with a `sha256:` prefix. */
export async function digestMarkdown(markdown: string): Promise<string> {
  const bytes = new TextEncoder().encode(markdown)
  const hash = await globalThis.crypto.subtle.digest('SHA-256', bytes)
  const hex = [...new Uint8Array(hash)].map(byte => byte.toString(16).padStart(2, '0')).join('')
  return `sha256:${hex}`
}

/** Headings in order, for a trimmed prompt that still shows the source's shape. */
export function outlineOf(markdown: string): string[] {
  const lines: string[] = []
  for (const line of markdown.split('\n')) {
    const match = /^(#{1,6})\s+(.*)$/.exec(line.trim())
    if (match !== null && (match[2] ?? '').trim().length > 0) lines.push(`${match[1]} ${(match[2] ?? '').trim()}`)
  }
  return lines
}

/** Image references found in the body, in order. */
export function imagesOf(markdown: string): string[] {
  const found: string[] = []
  for (const match of markdown.matchAll(/!\[[^\]]*\]\(([^)\s]+)/g)) {
    const url = (match[1] ?? '').trim()
    if (url.length > 0) found.push(url)
  }
  return found
}

/** Cut the body at the per-snapshot bound, on a line boundary when possible. */
export function clampBody(markdown: string): { markdown: string; truncated: boolean } {
  if (markdown.length <= MATERIAL_BODY_MAX) return { markdown, truncated: false }
  const cut = markdown.slice(0, MATERIAL_BODY_MAX)
  const at = cut.lastIndexOf('\n')
  return { markdown: at > 0 ? cut.slice(0, at) : cut, truncated: true }
}

function isKind(value: unknown): value is SourceKind {
  return value === 'local-text' || value === 'local-doc' || value === 'image' || value === 'cloud-doc' || value === 'pasted'
}

function isProvider(value: unknown): value is SourceProvider {
  return value === 'builtin' || value === 'office-kit' || value === 'office-wps' || value === 'office-tencent'
    || value === 'feishu' || value === 'tencent-docs' || value === 'wps-cli' || value === 'wps-mcp' || value === 'web-fetch'
}

function parseSnapshot(input: unknown, workId: string): MaterialSnapshot {
  if (input === null || typeof input !== 'object' || Array.isArray(input)) throw new MaterialStoreError('invalid material')
  const raw = input as Record<string, unknown>
  if (typeof raw.id !== 'string' || raw.id.length === 0) throw new MaterialStoreError('invalid material id')
  if (raw.workId !== workId) throw new MaterialStoreError('material does not match work')
  if (!isKind(raw.kind)) throw new MaterialStoreError('invalid material kind')
  if (!isProvider(raw.provider)) throw new MaterialStoreError('invalid material provider')
  if (typeof raw.title !== 'string' || raw.title.length === 0) throw new MaterialStoreError('invalid material title')
  if (typeof raw.origin !== 'string' || raw.origin.length === 0) throw new MaterialStoreError('invalid material origin')
  if (typeof raw.digest !== 'string' || !DIGEST.test(raw.digest)) throw new MaterialStoreError('invalid material digest')
  if (typeof raw.capturedAt !== 'string' || raw.capturedAt.length === 0) throw new MaterialStoreError('invalid material time')
  if (typeof raw.markdown !== 'string') throw new MaterialStoreError('invalid material body')
  if (typeof raw.chars !== 'number' || !Number.isInteger(raw.chars) || raw.chars < 0) throw new MaterialStoreError('invalid material size')
  if (typeof raw.truncated !== 'boolean') throw new MaterialStoreError('invalid material flag')
  if (!Array.isArray(raw.outline) || raw.outline.some(item => typeof item !== 'string')) throw new MaterialStoreError('invalid outline')
  if (!Array.isArray(raw.images) || raw.images.some(item => typeof item !== 'string')) throw new MaterialStoreError('invalid images')
  return {
    id: raw.id,
    workId,
    kind: raw.kind,
    provider: raw.provider,
    title: raw.title,
    origin: raw.origin,
    digest: raw.digest,
    capturedAt: raw.capturedAt,
    markdown: raw.markdown,
    chars: raw.chars,
    outline: [...raw.outline] as string[],
    images: [...raw.images] as string[],
    truncated: raw.truncated,
  }
}

/** Every snapshot of one work. A corrupt file is skipped, not fatal. */
export async function listMaterials(root: string, workId: string): Promise<MaterialSnapshot[]> {
  let names: string[]
  try {
    names = await readdir(directoryFor(root, workId))
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return []
    throw error
  }
  const out: MaterialSnapshot[] = []
  for (const name of names.sort()) {
    if (!name.endsWith('.json') || name.startsWith('.')) continue
    try {
      const text = await readFile(join(directoryFor(root, workId), name), 'utf8')
      out.push(parseSnapshot(JSON.parse(text) as unknown, workId))
    } catch {
      // A bad snapshot is reported by omission; the work file still points at
      // it, and removing the reference is the user's call.
    }
  }
  return out
}

export async function readMaterial(root: string, workId: string, id: string): Promise<MaterialSnapshot | undefined> {
  try {
    const text = await readFile(fileFor(root, workId, id), 'utf8')
    return parseSnapshot(JSON.parse(text) as unknown, workId)
  } catch {
    return undefined
  }
}

/** Find a stored snapshot with the same origin and digest, so a re-add is a no-op. */
export async function findSame(
  root: string,
  workId: string,
  origin: string,
  digest: string,
): Promise<MaterialSnapshot | undefined> {
  const all = await listMaterials(root, workId)
  return all.find(item => item.origin === origin && item.digest === digest)
}

export interface StoreInput {
  id: string
  workId: string
  kind: SourceKind
  provider: SourceProvider
  title: string
  origin: string
  markdown: string
  /** Set when the provider already cut the body, so the snapshot reports it. */
  truncated?: boolean
  now?: string
}

/** Write one snapshot. The body is clamped here, so no caller can exceed the bound. */
export async function storeMaterial(root: string, input: StoreInput): Promise<{ snapshot: MaterialSnapshot; reused: boolean }> {
  const digest = await digestMarkdown(input.markdown)
  const same = await findSame(root, input.workId, input.origin, digest)
  if (same !== undefined) return { snapshot: same, reused: true }

  const clamped = clampBody(input.markdown)
  const snapshot: MaterialSnapshot = {
    id: input.id,
    workId: input.workId,
    kind: input.kind,
    provider: input.provider,
    title: input.title,
    origin: input.origin,
    digest,
    capturedAt: input.now ?? new Date().toISOString(),
    markdown: clamped.markdown,
    chars: [...clamped.markdown].length,
    outline: outlineOf(clamped.markdown),
    images: imagesOf(clamped.markdown),
    truncated: clamped.truncated || input.truncated === true,
  }
  const dir = directoryFor(root, input.workId)
  await mkdir(dir, { recursive: true })
  const target = fileFor(root, input.workId, input.id)
  const temp = join(dir, `.${input.id}.${process.pid}.${Date.now()}.tmp`)
  await writeFile(temp, `${JSON.stringify(snapshot, null, 2)}\n`, { mode: 0o600 })
  await rename(temp, target)
  return { snapshot, reused: false }
}

/** Remove one snapshot. A missing file is not an error. */
export async function removeMaterial(root: string, workId: string, id: string): Promise<void> {
  await rm(fileFor(root, workId, id), { force: true })
}

/**
 * Remove every snapshot of a work when the work is deleted. Failures are
 * reported to the caller, which logs them without failing the delete.
 */
export async function removeMaterials(root: string, workId: string): Promise<void> {
  await rm(directoryFor(root, workId), { recursive: true, force: true })
}
