/**
 * Host-side material service.
 *
 * Owns the real ports: file reads, the Office kit, the Feishu CLI, the Tencent
 * MCP, and the Kingsoft CLI or MCP. The page never learns which one answered
 * beyond the provider label recorded on the snapshot.
 */
import { readFile } from 'node:fs/promises'
import { homedir } from 'node:os'
import { delimiter, isAbsolute, join } from 'node:path'
import { execFile } from 'node:child_process'
import type { MaterialFailure, MaterialRequest, MaterialSnapshot } from '../../shared/material.js'
import type { OfficeEngine } from '../../shared/office.js'
import { SOURCE_LIMIT, type SourceKind, type SourceProvider, type Work } from '../../shared/work.js'
import { ingest, type IngestPorts, type IngestResult } from './ingest.js'
import { parseLocalOfficeWithTencent, type TencentParsePorts, type TencentParserSecret } from './office-tencent.js'
import { parseLocalOfficeWithWps, type WpsParsePorts } from './office-wps.js'
import { storeMaterial, removeMaterial, findSame } from './store.js'
import { readWork, saveWork } from '../store.js'
import { withSources } from '../../shared/work.js'

/** How long one CLI or MCP fetch may take before it is reported as a network failure. */
const FETCH_TIMEOUT_MS = 90_000

/** A Feishu answer longer than this is re-read as an outline, then by section. */
const FEISHU_SECTION_THRESHOLD = 40_000

export interface MaterialServiceDeps {
  worksDir: string | undefined
  materialsRoot: string
  /** The Office kit, when this host has one. */
  officeKit?: {
    convertTo(input: { path: string; format: string; sheet?: string }): Promise<{ path: string }>
  }
  /** Run a command and return its stdout. Used for the Feishu and Kingsoft CLIs. */
  run?: (command: string, args: string[], timeoutMs: number) => Promise<{ code: number | null; stdout: string; stderr: string }>
  /** True when a command exists on this host. */
  has?: (command: string) => Promise<boolean>
  /** The MCP tool a Tencent or Kingsoft document can be read through. */
  mcpCall?: (server: string, tool: string, args: Record<string, unknown>) => Promise<unknown>
  /** The WPS MCP endpoint and token, kept in the secret store. */
  wpsMcp?: { endpoint: string; token: string } | undefined
  /** Which local Office parser to use. Absent means the host kit. */
  officeEngine?: () => Promise<OfficeEngine>
  /** Read the Tencent parser secret at call time, so a save applies to the next file. */
  tencentSecret?: () => Promise<TencentParserSecret | undefined>
  /** HTTP used by the Tencent parser. Tests pass a fake. */
  tencentHttp?: Pick<TencentParsePorts, 'post' | 'get'>
  /** PUT used by the Kingsoft upload. Tests pass a fake. */
  wpsPut?: WpsParsePorts['put']
  /** Generic page fetch, when the host composes one. */
  fetchWeb?: (url: string) => Promise<{ markdown: string; title?: string } | { failure: MaterialFailure }>
  now?: () => string
}

export type MaterialServiceOutcome =
  | { ok: true; work: Work; snapshot: MaterialSnapshot; reused: boolean; updated?: boolean }
  | { ok: false; failure: MaterialFailure; detail?: string }

/** Generate a material id that stays inside the id character set. */
export function createMaterialId(seed = Date.now()): string {
  const random = Math.floor(globalThis.crypto.getRandomValues(new Uint32Array(1))[0] ?? 0).toString(36)
  return `mat_${seed.toString(36)}${random}`
}

export class MaterialService {
  constructor(private readonly deps: MaterialServiceDeps) {}

  /** Attach the WPS MCP pair once the profile has read it. */
  useWpsMcp(pair: { endpoint: string; token: string }): void {
    this.deps.wpsMcp = pair
  }

  /** The ports the pure ingest step calls. */
  private ports(): IngestPorts {
    const deps = this.deps
    return {
      async readFile(path) {
        try {
          const bytes = new Uint8Array(await readFile(path))
          return { bytes, name: path.split(/[\\/]/).pop() ?? path }
        } catch {
          return undefined
        }
      },
      async convertOffice(path) {
        const engine = await deps.officeEngine?.() ?? 'host'
        if (engine === 'wps-cli') {
          if (deps.run === undefined || deps.wpsPut === undefined) return { failure: 'tool-missing' as const }
          return parseLocalOfficeWithWps(path, {
            run: deps.run,
            put: deps.wpsPut,
            readFile: readBytes,
          })
        }
        if (engine === 'tencent-lke') {
          const secret = await deps.tencentSecret?.()
          if (secret === undefined || deps.tencentHttp === undefined) return { failure: 'not-authorized' as const }
          return parseLocalOfficeWithTencent(path, secret, {
            readFile: readBytes,
            post: deps.tencentHttp.post,
            get: deps.tencentHttp.get,
          })
        }
        if (deps.officeKit === undefined) return { failure: 'office-unavailable' as const }
        try {
          const ext = path.split('.').pop()?.toLowerCase() ?? ''
          // A spreadsheet becomes CSV so its rows survive as a Markdown table.
          const format = ['xlsx', 'xls', 'ods', 'csv'].includes(ext) ? 'csv' : 'txt'
          const out = await deps.officeKit.convertTo({ path, format })
          const converted = await readFile(out.path)
          return { markdown: converted.toString('utf8'), provider: 'office-kit' as const }
        } catch {
          return { failure: 'failed' as const }
        }
      },
      async fetchFeishu(url) {
        if (deps.run === undefined || deps.has === undefined) return { failure: 'tool-missing' as const }
        if (!await deps.has('lark-cli')) return { failure: 'tool-missing' as const }
        const full = await deps.run('lark-cli', ['docs', '+fetch', '--doc', url, '--doc-format', 'markdown'], FETCH_TIMEOUT_MS)
        if (full.code !== 0) {
          const text = `${full.stdout}\n${full.stderr}`
          if (/login|auth|token|unauthor/i.test(text)) return { failure: 'logged-out' as const }
          if (/permission|forbidden|denied|403/i.test(text)) return { failure: 'denied' as const }
          return { failure: 'failed' as const, detail: firstLine(text) }
        }
        const parsed = parseFeishu(full.stdout)
        if (parsed === undefined) return { failure: 'failed' as const, detail: 'unreadable answer' }
        // A document long enough to be cut is re-read as an outline, then by
        // section, so the shape survives instead of losing the tail.
        if (parsed.markdown.length <= FEISHU_SECTION_THRESHOLD) return parsed
        const outline = await deps.run('lark-cli', ['docs', '+fetch', '--doc', url, '--doc-format', 'markdown', '--scope', 'outline'], FETCH_TIMEOUT_MS)
        if (outline.code !== 0) return parsed
        const headings = parseOutline(outline.stdout)
        if (headings.length <= 1) return parsed
        const sections: string[] = [headings.map(heading => `${'#'.repeat(heading.level)} ${heading.title}`).join('\n')]
        for (const heading of headings) {
          const body = await deps.run('lark-cli', ['docs', '+fetch', '--doc', url, '--doc-format', 'markdown', '--section', heading.title], FETCH_TIMEOUT_MS)
          if (body.code !== 0) continue
          const text = parseLoose(body.stdout)?.markdown
          if (text !== undefined) sections.push(text)
        }
        const joined = sections.join('\n\n')
        return joined.trim().length > 0
          ? { markdown: joined, ...(parsed.title === undefined ? {} : { title: parsed.title }) }
          : parsed
      },
      async fetchTencent(url) {
        if (deps.mcpCall === undefined) return { failure: 'not-connected' as const }
        try {
          const answer = await withTimeout(
            deps.mcpCall('tencent-docs', 'doc.get_content', { url }),
            FETCH_TIMEOUT_MS,
          )
          const markdown = markdownFromMcp(answer)
          if (markdown === undefined) return { failure: 'failed' as const }
          return { markdown }
        } catch (error) {
          return mcpFailure(error)
        }
      },
      async fetchWps(url) {
        // CLI first: it needs no per-user token once installed.
        if (deps.run !== undefined && deps.has !== undefined && await deps.has('wps365-cli')) {
          const result = await deps.run('wps365-cli', ['doc', 'export', '--url', url, '--format', 'markdown'], FETCH_TIMEOUT_MS)
          if (result.code === 0) {
            const parsed = parseLoose(result.stdout)
            if (parsed !== undefined) return { ...parsed, provider: 'wps-cli' as const }
          }
          const text = `${result.stdout}\n${result.stderr}`
          const cliFailure = /login|auth|token/i.test(text) ? 'logged-out' as const
            : /permission|denied|403/i.test(text) ? 'denied' as const
              : undefined
          // A CLI that answers an auth error is not worth retrying over MCP,
          // because the token belongs to the same account.
          if (cliFailure !== undefined) return { failure: cliFailure }
        }
        if (deps.mcpCall === undefined || deps.wpsMcp === undefined) return { failure: 'tool-missing' as const }
        try {
          const answer = await withTimeout(
            deps.mcpCall('wps', 'kso_yundoc_extract_yundoc_content', { file_url: url }),
            FETCH_TIMEOUT_MS,
          )
          const markdown = markdownFromMcp(answer)
          if (markdown === undefined) return { failure: 'drive-required' as const }
          return { markdown, provider: 'wps-mcp' as const }
        } catch (error) {
          return mcpFailure(error)
        }
      },
      async fetchWeb(url) {
        if (deps.fetchWeb === undefined) return { failure: 'tool-missing' as const }
        try {
          return await deps.fetchWeb(url)
        } catch {
          return { failure: 'network' as const }
        }
      },
      ...(deps.now === undefined ? {} : { now: deps.now }),
    }
  }

  /**
   * Fetch one material, store its snapshot, and attach the reference to the
   * work. A failure changes nothing: no half reference is written.
   */
  async add(workId: string, request: MaterialRequest): Promise<MaterialServiceOutcome> {
    const dir = this.deps.worksDir
    if (dir === undefined) return { ok: false, failure: 'failed', detail: 'no profile' }
    const work = await readWork(dir, workId)
    const existing = work.sources ?? []
    if (existing.length >= SOURCE_LIMIT) return { ok: false, failure: 'too-large', detail: 'source limit' }

    const result: IngestResult = await ingest(request, this.ports())
    if (!result.ok) return { ok: false, ...(result.detail === undefined ? { failure: result.failure } : { failure: result.failure, detail: result.detail }) }

    // Re-adding the identical content is a no-op rather than a second row.
    const digest = await digestOf(result.material.markdown)
    const same = await findSame(this.deps.materialsRoot, workId, result.material.origin, digest)
    if (same !== undefined && existing.some(item => item.id === same.id)) {
      return { ok: true, work, snapshot: same, reused: true }
    }
    // A different body from an origin already on the work means the document
    // changed upstream. Keep the old snapshot and say so.
    const updated = existing.some(item => item.origin === result.material.origin && item.digest !== digest)

    const id = createMaterialId()
    const stored = await storeMaterial(this.deps.materialsRoot, {
      id,
      workId,
      kind: result.material.kind as SourceKind,
      provider: result.material.provider as SourceProvider,
      title: result.material.title,
      origin: result.material.origin,
      markdown: result.material.markdown,
      ...(result.material.truncated === true ? { truncated: true } : {}),
      ...(this.deps.now === undefined ? {} : { now: this.deps.now() }),
    })
    const ref = {
      id: stored.snapshot.id,
      kind: stored.snapshot.kind,
      title: stored.snapshot.title,
      origin: stored.snapshot.origin,
      digest: stored.snapshot.digest,
      chars: stored.snapshot.chars,
      truncated: stored.snapshot.truncated,
      capturedAt: stored.snapshot.capturedAt,
      provider: stored.snapshot.provider,
    }
    const next = withSources(work, [...existing, ref])
    const saved = await saveWork(dir, next)
    return {
      ok: true,
      work: saved,
      snapshot: stored.snapshot,
      reused: stored.reused,
      ...(updated ? { updated: true } : {}),
    }
  }

  /** Drop one source reference and its snapshot. Blocks are untouched. */
  async remove(workId: string, materialId: string): Promise<Work> {
    const dir = this.deps.worksDir
    if (dir === undefined) throw new Error('no profile')
    const work = await readWork(dir, workId)
    const next = withSources(work, (work.sources ?? []).filter(item => item.id !== materialId))
    const saved = await saveWork(dir, next)
    await removeMaterial(this.deps.materialsRoot, workId, materialId)
    return saved
  }
}

async function readBytes(path: string): Promise<Uint8Array | undefined> {
  try {
    return new Uint8Array(await readFile(path))
  } catch {
    return undefined
  }
}

async function digestOf(markdown: string): Promise<string> {
  const bytes = new TextEncoder().encode(markdown)
  const hash = await globalThis.crypto.subtle.digest('SHA-256', bytes)
  const hex = [...new Uint8Array(hash)].map(byte => byte.toString(16).padStart(2, '0')).join('')
  return `sha256:${hex}`
}

function firstLine(text: string): string | undefined {
  const line = text.split('\n').map(item => item.trim()).find(item => item.length > 0)
  return line === undefined ? undefined : line.slice(0, 160)
}

function withTimeout<T>(work: Promise<T>, timeoutMs: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined
  const timeout = new Promise<never>((_resolve, reject) => {
    timer = setTimeout(() => { reject(new Error('timeout')) }, timeoutMs)
  })
  return Promise.race([work, timeout]).finally(() => {
    if (timer !== undefined) clearTimeout(timer)
  })
}

function mcpFailure(error: unknown): { failure: MaterialFailure; detail?: string } {
  const message = error instanceof Error ? error.message : String(error)
  if (/timeout/i.test(message)) return { failure: 'network' }
  if (/401|unauthor|login/i.test(message)) return { failure: 'not-authorized' }
  if (/403|denied|permission/i.test(message)) return { failure: 'denied' }
  if (/drive|drive_id/i.test(message)) return { failure: 'drive-required' }
  return { failure: 'failed', detail: message.slice(0, 160) }
}

function markdownFromMcp(answer: unknown): string | undefined {
  const record = answer === null || typeof answer !== 'object' ? undefined : answer as Record<string, unknown>
  if (record === undefined) return typeof answer === 'string' ? answer : undefined
  for (const key of ['markdown', 'content', 'text', 'body']) {
    const found = record[key]
    if (typeof found === 'string' && found.trim().length > 0) return found
  }
  const data = record.data
  if (data !== answer) return markdownFromMcp(data)
  return undefined
}

function parseFeishu(stdout: string): { markdown: string; title?: string } | undefined {
  return parseLoose(stdout)
}

/** Markdown headings from an outline fetch, in order. */
function parseOutline(stdout: string): Array<{ level: number; title: string }> {
  const markdown = parseLoose(stdout)?.markdown ?? stdout
  const out: Array<{ level: number; title: string }> = []
  for (const line of markdown.split('\n')) {
    const match = /^(#{1,6})\s+(.*)$/.exec(line.trim())
    if (match !== null && (match[2] ?? '').trim().length > 0) {
      out.push({ level: (match[1] ?? '#').length, title: (match[2] ?? '').trim() })
    }
  }
  return out
}

/** The Feishu CLI wraps its answer in JSON; a bare Markdown answer is also accepted. */
function parseLoose(stdout: string): { markdown: string; title?: string } | undefined {
  const trimmed = stdout.trim()
  if (trimmed.length === 0) return undefined
  try {
    const parsed = JSON.parse(trimmed) as unknown
    const record = parsed !== null && typeof parsed === 'object' ? parsed as Record<string, unknown> : undefined
    const data = record?.data !== null && typeof record?.data === 'object' ? record.data as Record<string, unknown> : record
    const document = data?.document !== null && typeof data?.document === 'object'
      ? data.document as Record<string, unknown>
      : data
    const markdown = typeof document?.content === 'string' ? document.content : undefined
    if (markdown !== undefined) {
      const title = typeof document?.title === 'string' ? document.title : undefined
      return { markdown, ...(title === undefined ? {} : { title }) }
    }
  } catch {
    // Not JSON: treat the whole output as Markdown.
  }
  return { markdown: trimmed }
}

/** Resolve a local path to an absolute one, refusing a relative escape. */
export function absolutePath(path: string, cwd: string): string | undefined {
  if (isAbsolute(path)) return path
  if (path.includes('..')) return undefined
  return `${cwd.replace(/[\\/]+$/, '')}/${path}`
}

function cliEnv(): NodeJS.ProcessEnv {
  if (process.platform === 'win32') return process.env
  const current = process.env.PATH ?? ''
  const parts = current.split(delimiter).filter(Boolean)
  const extras = [join(homedir(), '.local', 'bin'), '/opt/homebrew/bin', '/usr/local/bin']
  const missing = extras.filter(dir => !parts.includes(dir))
  if (missing.length === 0) return process.env
  return { ...process.env, PATH: [...parts, ...missing].join(delimiter) }
}

/** Default runner used by the host wiring. */
export async function defaultRun(
  command: string,
  args: string[],
  timeoutMs: number,
): Promise<{ code: number | null; stdout: string; stderr: string }> {
  return new Promise(resolve => {
    execFile(command, args, { env: cliEnv(), timeout: timeoutMs, maxBuffer: 8 * 1024 * 1024, encoding: 'utf8' }, (error, stdout, stderr) => {
      const raw = error === null ? 0 : (error as NodeJS.ErrnoException).code
      const code = typeof raw === 'number' ? raw : 1
      resolve({ code, stdout: typeof stdout === 'string' ? stdout : '', stderr: typeof stderr === 'string' ? stderr : '' })
    })
  })
}

/** True when the command answers `--version` within a short budget. */
export async function defaultHas(command: string): Promise<boolean> {
  const result = await defaultRun(command, ['--version'], 5_000)
  return result.code === 0
}

/** PUT one file to a presigned address. Used by the Kingsoft upload step. */
export async function defaultPut(
  url: string,
  body: Uint8Array,
  headers: Record<string, string>,
): Promise<{ ok: boolean }> {
  const response = await fetch(url, {
    method: 'PUT',
    body: Buffer.from(body),
    headers,
    signal: AbortSignal.timeout(60_000),
  })
  return { ok: response.ok }
}

/** POST one signed Tencent API call and return the raw body. */
export async function defaultTencentPost(
  url: string,
  body: string,
  headers: Record<string, string>,
): Promise<{ status: number; body: string }> {
  const response = await fetch(url, {
    method: 'POST',
    body,
    headers,
    signal: AbortSignal.timeout(60_000),
  })
  return { status: response.status, body: await response.text() }
}

/** Download a Tencent result archive. */
export async function defaultTencentGet(url: string): Promise<{ status: number; body: Uint8Array }> {
  const response = await fetch(url, { signal: AbortSignal.timeout(60_000) })
  return { status: response.status, body: new Uint8Array(await response.arrayBuffer()) }
}
