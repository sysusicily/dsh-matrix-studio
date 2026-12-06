/**
 * Pure Xiaohongshu shapes. Search ranking, publish commands, and evidence
 * stay here so a test can feed CLI JSON without starting a browser.
 * Cookie, token, and QR fields are dropped before anything can be stored.
 */

import type { AdapterFailure, AdapterNote, PublishState } from '../../../../shared/adapter.js'
import type { Evidence, Work } from '../../../../shared/work.js'

export const XHS_PROFILE = 'dsh-matrix-studio'
export const SEARCH_LIMIT = '10'

const CAPTCHA = /captcha|验证码|安全验证/i
const LOGGED_OUT = /login_required|logged_out|not logged|未登录|登录失效|请先登录|login required|website-login/i

export interface CliOutput {
  code: number | null
  stdout: string
  stderr: string
  errorCode?: string
}

export interface PublishRequest {
  phase: 'fill' | 'submit'
  title: string
  content: string
  tags?: string
  images?: string
}

/** Last JSON object in a CLI stdout. Unstructured logs before it are ignored. */
export function extractJson(stdout: string): unknown {
  const trimmed = stdout.trim()
  if (trimmed.length === 0) return undefined
  if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
    try {
      return JSON.parse(trimmed) as unknown
    } catch {
      // A log line may sit after an otherwise JSON payload.
    }
  }
  const start = trimmed.indexOf('{')
  const end = trimmed.lastIndexOf('}')
  if (start < 0 || end <= start) return undefined
  try {
    return JSON.parse(trimmed.slice(start, end + 1)) as unknown
  } catch {
    return undefined
  }
}

function signalText(parsed: unknown, stderr: string): string {
  if (parsed === null || typeof parsed !== 'object') return stderr
  const raw = parsed as Record<string, unknown>
  const parts = [raw.status, raw.message, raw.error, raw.reason].filter(item => typeof item === 'string')
  return `${parts.join('\n')}\n${stderr}`
}

/** Name the missing runtime when the installer or the CLI says which one failed. */
export function runtimeHint(text: string): string | undefined {
  if (/python|playwright/i.test(text)) return 'Python'
  if (/\bnpx\b|\bnode\b|\bnpm\b/i.test(text)) return 'npx'
  return undefined
}

/**
 * Fold a CLI result into one of the four failures.
 * The returned value never includes stdout, stderr, cookies, or QR text.
 */
export function classifyOutput(output: CliOutput, parsed?: unknown): { failure: AdapterFailure; runtime?: string } | undefined {
  if (output.errorCode === 'ENOENT') return { failure: 'not-installed', runtime: 'xiaohongshu-skill' }
  const signal = signalText(parsed, output.stderr)
  if (CAPTCHA.test(signal)) return { failure: 'captcha' }
  if (LOGGED_OUT.test(signal)) return { failure: 'logged-out' }
  if (output.code !== 0 && output.code !== null) {
    const runtime = runtimeHint(output.stderr)
    if (runtime !== undefined) return { failure: 'not-installed', runtime }
    return { failure: 'failed' }
  }
  if (parsed !== null && typeof parsed === 'object') {
    const status = (parsed as { status?: unknown }).status
    if (status === 'failed') return { failure: 'failed' }
  }
  return undefined
}

function countOf(value: unknown): number | undefined {
  if (typeof value === 'number' && Number.isFinite(value)) return value
  if (typeof value !== 'string') return undefined
  const text = value.trim().replace(/,/g, '')
  if (text.length === 0) return undefined
  const wan = /^(\d+(?:\.\d+)?)万$/.exec(text)
  if (wan !== null) return Math.round(Number(wan[1]) * 10_000)
  const parsed = Number(text)
  if (!Number.isFinite(parsed)) return undefined
  return parsed
}

function parseNote(value: unknown): AdapterNote | undefined {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return undefined
  const raw = value as Record<string, unknown>
  const id = typeof raw.id === 'string' ? raw.id.trim() : ''
  const title = typeof raw.title === 'string' ? raw.title.trim() : ''
  if (id.length === 0 && title.length === 0) return undefined
  const token = typeof raw.xsec_token === 'string' && raw.xsec_token.length > 0 ? raw.xsec_token : undefined
  const likes = countOf(raw.liked_count ?? raw.likes)
  const collects = countOf(raw.collected_count ?? raw.collects)
  const comments = countOf(raw.comment_count ?? raw.comments)
  return {
    id: id.length > 0 ? id : title,
    title,
    source: id.length > 0 ? `https://www.xiaohongshu.com/explore/${id}` : 'xhs',
    excerpt: title,
    ...(likes !== undefined ? { likes } : {}),
    ...(collects !== undefined ? { collects } : {}),
    ...(comments !== undefined ? { comments } : {}),
    ...(token !== undefined ? { token } : {}),
  }
}

/**
 * Sort one returned page by likes, then collects, then comments.
 * A page with none of those fields keeps the CLI order.
 */
export function sortByEngagement<T extends Pick<AdapterNote, 'likes' | 'collects' | 'comments'>>(notes: readonly T[]): T[] {
  if (!notes.some(note => note.likes !== undefined || note.collects !== undefined || note.comments !== undefined)) {
    return [...notes]
  }
  return notes.map((note, index) => ({ note, index })).sort((left, right) => {
    const byLikes = (right.note.likes ?? 0) - (left.note.likes ?? 0)
    if (byLikes !== 0) return byLikes
    const byCollects = (right.note.collects ?? 0) - (left.note.collects ?? 0)
    if (byCollects !== 0) return byCollects
    const byComments = (right.note.comments ?? 0) - (left.note.comments ?? 0)
    if (byComments !== 0) return byComments
    return left.index - right.index
  }).map(item => item.note)
}

/** Read a search payload and rank it. Tokens stay on the note and off the excerpt. */
export function notesFromSearch(payload: unknown): AdapterNote[] {
  const results = Array.isArray(payload)
    ? payload
    : payload !== null && typeof payload === 'object' && Array.isArray((payload as { results?: unknown }).results)
      ? (payload as { results: unknown[] }).results
      : []
  return sortByEngagement(results.map(parseNote).filter((note): note is AdapterNote => note !== undefined && hasNote(note)))
}

function hasNote(note: AdapterNote): boolean {
  return note.id.length > 0 || note.title.length > 0
}

/** Evidence keeps source, time, and excerpt. The read token is not copied. */
export function evidenceFromNote(note: AdapterNote, id: string, capturedAt: string): Evidence {
  return {
    id,
    source: note.source,
    capturedAt,
    excerpt: note.excerpt,
  }
}

export function searchArgs(query: string): string[] {
  return ['search', query, '--limit', SEARCH_LIMIT]
}

export function publishArgs(request: PublishRequest): string[] {
  const args = ['publish', '--title', request.title, '--content', request.content]
  if (request.images !== undefined && request.images.length > 0) args.push('--images', request.images)
  if (request.tags !== undefined && request.tags.length > 0) args.push('--tags', request.tags)
  if (request.phase === 'submit') args.push('--auto-publish')
  return args
}

/** Title, paragraphs, tags, and an optional cover path taken from the accepted blocks. */
export function publishFields(work: Work): PublishRequest {
  const title = work.blocks.find(block => block.kind === 'title')?.text.trim() || work.title.trim()
  const content = work.blocks
    .filter(block => block.kind === 'paragraph')
    .map(block => block.text.trim())
    .filter(text => text.length > 0)
    .join('\n\n')
  const tags = work.blocks.find(block => block.kind === 'tags')?.text.trim()
  const cover = work.blocks.find(block => block.kind === 'cover')?.text.trim()
  return {
    phase: 'fill',
    title,
    content,
    ...(tags !== undefined && tags.length > 0 ? { tags } : {}),
    ...(cover !== undefined && cover.length > 0 && !/[\r\n]/.test(cover) ? { images: cover } : {}),
  }
}

export function mapPublishStatus(payload: unknown): PublishState | undefined {
  if (payload === null || typeof payload !== 'object') return undefined
  const status = (payload as { status?: unknown }).status
  if (status === 'ready' || status === 'confirmed' || status === 'submitted_unconfirmed' || status === 'failed') {
    return status
  }
  return undefined
}

export function loginName(payload: unknown): { loggedIn: boolean; nickname?: string } {
  if (payload === null || typeof payload !== 'object') return { loggedIn: false }
  const raw = payload as { is_logged_in?: unknown; username?: unknown }
  const nickname = typeof raw.username === 'string' && raw.username.trim().length > 0 ? raw.username.trim() : undefined
  return {
    loggedIn: raw.is_logged_in === true,
    ...(nickname !== undefined ? { nickname } : {}),
  }
}

/** True when a value meant for disk still carries a cookie, token, or QR payload. */
export function containsSecretMaterial(value: unknown, secrets: readonly string[]): boolean {
  const text = JSON.stringify(value)
  return secrets.some(secret => secret.length > 0 && text.includes(secret))
}
