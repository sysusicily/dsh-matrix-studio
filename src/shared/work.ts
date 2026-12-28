/**
 * One work belongs to one channel. A patch is data until a later change accepts it.
 * Ordinary save writes the blocks it is given and does not bump revisions.
 */

import type { ChannelId } from './domain.js'
import { parseStoredRuns, runsAllowed, type InlineRun } from './inline-runs.js'

export const WORK_VERSION = 1

export type WorkStatus = '创作中' | '待确认' | '已交付' | '待复核'

export const WORK_STATUSES: readonly WorkStatus[] = ['创作中', '待确认', '已交付', '待复核']

export const XHS_KINDS = ['cover', 'title', 'paragraph', 'tags'] as const
/**
 * WeChat kinds. `heading`, `quote`, `list`, and `image` were added with the
 * creation pipeline; older works carry only the first five and still parse.
 */
export const WX_KINDS = [
  'cover', 'title', 'digest', 'paragraph', 'source',
  'heading', 'quote', 'list', 'image',
] as const

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9_-]{0,80}$/

export const WORK_TITLE_MAX = 80

/** Field limits for a work's brief. Only the topic is required. */
export const BRIEF_LIMITS = {
  topic: 200,
  requirements: 2000,
  audience: 80,
  tone: 80,
  length: 40,
} as const

/**
 * What the user wants written. Stored on the work so a later session can pick
 * up the same intent. Empty optional fields are omitted, not stored as blanks.
 */
export interface Brief {
  topic: string
  requirements?: string
  audience?: string
  tone?: string
  length?: string
  updatedAt: string
}

export interface Block {
  id: string
  kind: string
  revision: number
  text: string
  /**
   * Where an image block points: a host path or an https URL. Caption stays in
   * `text`; this is what the draft write uploads and the preview resolves. Absent
   * on every non-image block and on image blocks the user typed without one.
   */
  ref?: string
  /**
   * Bold, italic, and links. Absent means the whole `text` is plain.
   * Only WeChat paragraph, heading, quote, and list blocks may carry this.
   */
  runs?: InlineRun[]
}

export type { InlineRun }

/** How a draft read-back compared with the HTML we sent. Absent on older receipts. */
export type Fidelity = 'match' | 'mismatch' | 'unread'

export type WxContentType = 'article' | 'tietu'
export type TietuCardSource = 'template' | 'upload' | 'ai-image'
export type TietuTemplateKind = 'cover' | 'compare' | 'grid' | 'showcase' | 'steps' | 'cta'
export type TietuSkinId = 'sage' | 'dark' | 'warm'
export type TietuAspectRatio = '3:4' | '1:1' | '4:3'

export interface TietuCardPayload {
  badge?: string
  heading: string
  subheading?: string
  bullets?: string[]
  highlight?: string
}

export interface TietuCard {
  id: string
  order: number
  source: TietuCardSource
  templateKind?: TietuTemplateKind
  skinId?: TietuSkinId
  aspectRatio: TietuAspectRatio
  payload?: TietuCardPayload
  /** Local asset filename relative to work assets dir or absolute path. */
  assetPath?: string
  /** Cached WeChat permanent material media_id for unchanged uploads. */
  wxMediaId?: string
  wxMediaHash?: string
}

export interface TietuBottomSettings {
  locationNote?: string
  rewardNote?: string
  openComment?: boolean
  fansOnlyComment?: boolean
  linkNote?: string
}

export interface TietuSpec {
  shortTitle: string
  description: string
  tags: string[]
  skinId: TietuSkinId
  aspectRatio: TietuAspectRatio
  cards: TietuCard[]
  settings?: TietuBottomSettings
}

export interface WxCoverCrop {
  ratio235?: string
  ratio11?: string
  filename?: string
  mime?: string
  dataUrl?: string
  assetPath?: string
}

export interface WxMediaCacheEntry {
  mediaId: string
  url?: string
}

export interface Evidence {
  id: string
  source: string
  capturedAt: string
  excerpt: string
}

export interface Patch {
  blockId: string
  baseRevision: number
  replacement: string
}

/** Official draft id returned after a successful write. The secret store does not hold this. */
export interface DeliveryReceipt {
  draftId: string
  /**
   * Body version the draft was written from. Versions are pruned oldest-first,
   * and the one a delivered work points at must survive. Absent on works
   * delivered before versions existed.
   */
  version?: number
  /** Absent on receipts written before read-back existed. */
  fidelity?: Fidelity
  /** Stable difference codes. Present only when fidelity is `mismatch`. */
  differences?: string[]
}

export interface Work {
  version: typeof WORK_VERSION
  id: string
  channel: ChannelId
  status: WorkStatus
  title: string
  /** Last edit reported by the document store; never inferred from the session. */
  updatedAt?: string
  /** Document format for `channel: 'doc'` works (`'html'` when omitted on older files). */
  docFormat?: 'html' | 'markdown' | 'docx' | 'pptx'
  blocks: Block[]
  evidence: Evidence[]
  /**
   * Harness session bound to this work.
   * Absent on files written before binding existed. The transcript stays in the host session.
   */
  sessionId?: string
  /** Present after a draft write. Absent on works that have not been delivered. */
  receipt?: DeliveryReceipt
  /** Official account this work belongs to. Xiaohongshu works omit it. */
  accountId?: string
  /** What the user wants written. Absent on works that never filled the topic card. */
  brief?: Brief
  /** Materials this work draws on. Bodies live in snapshots, not here. */
  sources?: SourceRef[]
  /** WeChat creation mode (`'article'` when omitted on legacy `wx` works). */
  wxType?: WxContentType
  /** Selected mobile typography template id for WeChat articles. */
  articleThemeId?: string
  /** Canonical WeChat Draft Box-compatible inline-style HTML for `wxType === 'article'`. */
  articleHtml?: string
  /** Explicit digest text for WeChat articles. */
  articleDigest?: string
  /** Dual-ratio cover metadata for WeChat articles. */
  coverCrop?: WxCoverCrop
  /** Structured state for `wxType === 'tietu'` image-posts. */
  tietu?: TietuSpec
  /** Source work id when created via Article <-> Tietu cross-format conversion. */
  derivedFromWorkId?: string
  /** Per-account sha256 -> WeChat media_id cache for incremental `draft/update`. */
  mediaCache?: Record<string, Record<string, WxMediaCacheEntry>>
  /** True when local edits occurred after the last successful draft push/update. */
  dirtySinceSync?: boolean
}

/**
 * One material a work draws on. The body is a separate snapshot file keyed by
 * `id`; the digest proves which snapshot a prompt used.
 */
export interface SourceRef {
  id: string
  kind: SourceKind
  title: string
  /** Where it came from: a host path, a document URL, or `pasted`. */
  origin: string
  /** sha256 of the normalized Markdown. */
  digest: string
  chars: number
  truncated: boolean
  capturedAt: string
  /** Which channel produced it, for troubleshooting. Never a credential. */
  provider: SourceProvider
}

export type SourceKind = 'local-text' | 'local-doc' | 'image' | 'cloud-doc' | 'pasted'

export type SourceProvider = 'builtin' | 'office-kit' | 'office-wps' | 'office-tencent' | 'feishu' | 'tencent-docs' | 'wps-cli' | 'wps-mcp' | 'web-fetch'

/** A work may draw on at most this many materials. */
export const SOURCE_LIMIT = 12

/** Count characters the way a reader counts them, not UTF-16 units. */
export function charCountOf(value: string): number {
  return [...value].length
}

export class WorkStoreError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'WorkStoreError'
  }
}

export interface WorkFileError {
  id: string
  message: string
}

export interface WorkList {
  works: Work[]
  errors: WorkFileError[]
}

export function createWorkId(): string {
  return globalThis.crypto.randomUUID()
}

export function assertWorkId(id: string): string {
  if (!ID_PATTERN.test(id)) throw new WorkStoreError('invalid work id')
  return id
}

export function assertSessionId(id: unknown): string {
  return readId(id, 'session id')
}

export function createBlock(id: string, kind: string, text: string, ref?: string): Block {
  const trimmed = typeof ref === 'string' ? ref.trim() : ''
  return { id, kind, revision: 1, text, ...(trimmed.length > 0 ? { ref: trimmed } : {}) }
}

/** A new work records the channel and starts in 创作中. Revisions are untouched because there are no blocks yet. */
export function newWork(channel: ChannelId, id = createWorkId(), title = ''): Work {
  return {
    version: WORK_VERSION,
    id,
    channel,
    status: '创作中',
    title,
    blocks: [],
    evidence: [],
  }
}

/**
 * Append evidence and copy blocks so their text and revision stay the same.
 * This does not write the file.
 */
export function withEvidence(work: Work, evidence: Evidence): Work {
  return {
    ...work,
    blocks: work.blocks.map(block => ({ ...block })),
    evidence: [...work.evidence, { ...evidence }],
  }
}

/** Replace the status. Block text, revision, title, and evidence stay as they were. */
export function withStatus(work: Work, status: WorkStatus): Work {
  return {
    ...work,
    status,
    blocks: work.blocks.map(block => ({ ...block })),
    evidence: work.evidence.map(item => ({ ...item })),
  }
}

/** Record a draft id and mark the work delivered. Block text and revision stay as they were. */
export function withDelivery(work: Work, draftId: string, version?: number): Work {
  return {
    ...withStatus(work, '已交付'),
    dirtySinceSync: false,
    receipt: {
      draftId: readDraftId(draftId),
      ...(version !== undefined && Number.isInteger(version) && version >= 1 ? { version } : {}),
    },
  }
}

/**
 * Record a draft id together with the read-back result.
 * A failed read-back leaves the work in 待复核. A mismatch is still delivered.
 */
export function withFidelity(
  work: Work,
  draftId: string,
  fidelity: Fidelity,
  options: { version?: number; differences?: readonly string[] } = {},
): Work {
  const version = options.version
  const differences = fidelity === 'mismatch' ? [...(options.differences ?? [])] : []
  return {
    ...withStatus(work, fidelity === 'unread' ? '待复核' : '已交付'),
    dirtySinceSync: false,
    receipt: {
      draftId: readDraftId(draftId),
      ...(version !== undefined && Number.isInteger(version) && version >= 1 ? { version } : {}),
      fidelity,
      ...(differences.length > 0 ? { differences } : {}),
    },
  }
}

/** Resolve a WeChat work's creation type; legacy `wx` works without `wxType` default to `'article'`. */
export function wxTypeOf(work: Work): WxContentType {
  return work.wxType === 'tietu' ? 'tietu' : 'article'
}

export function withWxType(work: Work, wxType: WxContentType): Work {
  return {
    ...work,
    wxType,
    blocks: work.blocks.map(copyBlock),
    evidence: work.evidence.map(item => ({ ...item })),
  }
}

export function withArticleContent(
  work: Work,
  patch: { title?: string; articleHtml?: string; articleThemeId?: string; articleDigest?: string; coverCrop?: WxCoverCrop },
  now = new Date().toISOString(),
): Work {
  const nextTitle = patch.title !== undefined ? patch.title.trim() : work.title
  if (nextTitle.length > WORK_TITLE_MAX) throw new WorkStoreError('invalid title')
  return {
    ...work,
    wxType: 'article',
    title: nextTitle,
    updatedAt: now,
    ...(patch.articleHtml !== undefined ? { articleHtml: patch.articleHtml } : {}),
    ...(patch.articleThemeId !== undefined ? { articleThemeId: patch.articleThemeId } : {}),
    ...(patch.articleDigest !== undefined ? { articleDigest: patch.articleDigest } : {}),
    ...(patch.coverCrop !== undefined ? { coverCrop: { ...patch.coverCrop } } : {}),
    ...(work.receipt !== undefined ? { dirtySinceSync: true } : {}),
    blocks: work.blocks.map(copyBlock),
    evidence: work.evidence.map(item => ({ ...item })),
  }
}

export function withTietu(work: Work, tietu: TietuSpec, now = new Date().toISOString()): Work {
  const nextTitle = tietu.shortTitle.trim().length > 0 ? tietu.shortTitle.trim().slice(0, WORK_TITLE_MAX) : work.title
  return {
    ...work,
    wxType: 'tietu',
    title: nextTitle,
    updatedAt: now,
    tietu: {
      ...tietu,
      tags: [...tietu.tags],
      cards: tietu.cards.map((c, idx) => ({
        ...c,
        order: idx,
        ...(c.payload ? { payload: { ...c.payload, ...(c.payload.bullets ? { bullets: [...c.payload.bullets] } : {}) } } : {}),
      })),
      ...(tietu.settings ? { settings: { ...tietu.settings } } : {}),
    },
    ...(work.receipt !== undefined ? { dirtySinceSync: true } : {}),
    blocks: work.blocks.map(copyBlock),
    evidence: work.evidence.map(item => ({ ...item })),
  }
}

export function withMediaCache(
  work: Work,
  accountId: string,
  entries: Readonly<Record<string, WxMediaCacheEntry>>,
): Work {
  const prev = work.mediaCache ?? {}
  const prevAcct = prev[accountId] ?? {}
  return {
    ...work,
    mediaCache: {
      ...prev,
      [accountId]: { ...prevAcct, ...entries },
    },
    blocks: work.blocks.map(copyBlock),
    evidence: work.evidence.map(item => ({ ...item })),
  }
}

export function withDerivedFrom(work: Work, sourceWorkId: string): Work {
  return {
    ...work,
    derivedFromWorkId: readId(sourceWorkId, 'derived work id'),
    blocks: work.blocks.map(copyBlock),
    evidence: work.evidence.map(item => ({ ...item })),
  }
}

const graphemes = new Intl.Segmenter(undefined, { granularity: 'grapheme' })

export function validDocTitle(title: string): boolean {
  if (/\p{Cc}/u.test(title)) return false
  let count = 0
  for (const _ of graphemes.segment(title.trim())) {
    if (++count > WORK_TITLE_MAX) return false
  }
  return true
}

/** Replace the title. Block text, revision, status, and evidence stay as they were. */
export function withTitle(work: Work, title: string): Work {
  const next = title.trim()
  if (work.channel === 'doc' ? !validDocTitle(title) : next.length > WORK_TITLE_MAX) throw new WorkStoreError('invalid title')
  return {
    ...work,
    title: next,
    blocks: work.blocks.map(block => ({ ...block })),
    evidence: work.evidence.map(item => ({ ...item })),
  }
}

/** A patch record. Creating one does not read or write a work. */
export function createPatch(blockId: string, baseRevision: number, replacement: string): Patch {
  return { blockId, baseRevision, replacement }
}

/** Record which official account owns the work. Block text and revision stay as they were. */
export function withAccount(work: Work, accountId: string): Work {
  return {
    ...work,
    accountId: readId(accountId, 'account id'),
    blocks: work.blocks.map(block => ({ ...block })),
    evidence: work.evidence.map(item => ({ ...item })),
  }
}

/** Record the document format on a `doc` work (`'html'` | `'markdown'` | `'docx'` | `'pptx'`). */
export function withDocFormat(work: Work, docFormat: 'html' | 'markdown' | 'docx' | 'pptx'): Work {
  if (work.channel !== 'doc') throw new WorkStoreError('invalid channel')
  return {
    ...work,
    docFormat,
    blocks: work.blocks.map(block => ({ ...block })),
    evidence: work.evidence.map(item => ({ ...item })),
  }
}

/** Record the harness session id. Block text, revision, and evidence stay as they were. */
export function withSession(work: Work, sessionId: string): Work {
  return {
    ...work,
    sessionId: assertSessionId(sessionId),
    blocks: work.blocks.map(block => ({ ...block })),
    evidence: work.evidence.map(item => ({ ...item })),
  }
}

/**
 * Replace the brief. Only the topic is required; blank optional fields are
 * dropped rather than stored as empty strings.
 */
export function withBrief(work: Work, input: BriefInput, now = new Date().toISOString()): Work {
  return {
    ...work,
    brief: normalizeBrief(input, now),
    blocks: work.blocks.map(block => ({ ...block })),
    evidence: work.evidence.map(item => ({ ...item })),
  }
}

/** Fields a caller supplies; `updatedAt` is stamped by the store, not the page. */
export type BriefInput = Omit<Brief, 'updatedAt'> & { updatedAt?: string }

/**
 * Validate and normalize a brief. Throws `WorkStoreError` rather than silently
 * trimming an over-long field, so a rejected save leaves the file as it was.
 */
export function normalizeBrief(input: BriefInput, now = new Date().toISOString()): Brief {
  const topic = typeof input.topic === 'string' ? input.topic.trim() : ''
  if (topic.length === 0 || [...topic].length > BRIEF_LIMITS.topic) throw new WorkStoreError('invalid brief topic')
  const requirements = optionalText(input.requirements, BRIEF_LIMITS.requirements, 'requirements')
  const audience = optionalText(input.audience, BRIEF_LIMITS.audience, 'audience')
  const tone = optionalText(input.tone, BRIEF_LIMITS.tone, 'tone')
  const length = optionalText(input.length, BRIEF_LIMITS.length, 'length')
  return {
    topic,
    ...(requirements.length > 0 ? { requirements } : {}),
    ...(audience.length > 0 ? { audience } : {}),
    ...(tone.length > 0 ? { tone } : {}),
    ...(length.length > 0 ? { length } : {}),
    updatedAt: typeof input.updatedAt === 'string' && input.updatedAt.length > 0 ? input.updatedAt : now,
  }
}

function optionalText(value: unknown, max: number, label: string): string {
  if (value === undefined || value === null) return ''
  if (typeof value !== 'string') throw new WorkStoreError(`invalid brief ${label}`)
  const trimmed = value.trim()
  if ([...trimmed].length > max) throw new WorkStoreError(`invalid brief ${label}`)
  return trimmed
}

function parseBrief(value: unknown): Brief {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) throw new WorkStoreError('invalid brief')
  const raw = value as Record<string, unknown>
  if (typeof raw.updatedAt !== 'string' || raw.updatedAt.length === 0) throw new WorkStoreError('invalid brief')
  return normalizeBrief({
    topic: typeof raw.topic === 'string' ? raw.topic : '',
    ...(typeof raw.requirements === 'string' ? { requirements: raw.requirements } : {}),
    ...(typeof raw.audience === 'string' ? { audience: raw.audience } : {}),
    ...(typeof raw.tone === 'string' ? { tone: raw.tone } : {}),
    ...(typeof raw.length === 'string' ? { length: raw.length } : {}),
    updatedAt: raw.updatedAt,
  })
}

/** Record the materials this work draws on. Block text and revision stay as they were. */
export function withSources(work: Work, sources: readonly SourceRef[]): Work {
  if (sources.length > SOURCE_LIMIT) throw new WorkStoreError('too many sources')
  return {
    ...work,
    sources: sources.map(item => ({ ...item })),
    blocks: work.blocks.map(block => ({ ...block })),
    evidence: work.evidence.map(item => ({ ...item })),
  }
}

/** Copy a block's own fields, including an image reference when it has one. */
export function copyBlock(block: Block): Block {
  return {
    id: block.id,
    kind: block.kind,
    revision: block.revision,
    text: block.text,
    ...(block.ref === undefined ? {} : { ref: block.ref }),
  }
}

/** Record a draft id and a version. Used by tests that seed a delivered work. */
export function withReceiptVersion(work: Work, draftId: string, version: number): Work {
  return withDelivery(work, draftId, version)
}

/** Replace the whole body with a new block list.
 *
 * Only adoption and restore use this: it is the one path that may drop blocks
 * wholesale. Every other write keeps the stored blocks and their revisions, so
 * a patch cannot be applied by accident.
 */
export function withBlocks(work: Work, blocks: readonly Block[]): Work {
  if (work.channel === 'doc') throw new WorkStoreError('documents have no media blocks')
  return {
    ...work,
    blocks: blocks.map(copyBlock),
    evidence: work.evidence.map(item => ({ ...item })),
  }
}

export function parseWork(input: unknown): Work {
  if (input === null || typeof input !== 'object' || Array.isArray(input)) {
    throw new WorkStoreError('work must be an object')
  }
  const raw = input as Record<string, unknown>
  if (raw.version !== WORK_VERSION) throw new WorkStoreError('invalid version')
  const id = readId(raw.id, 'work id')
  const channel = readChannel(raw.channel)
  const status = readStatus(raw.status)
  if (typeof raw.title !== 'string') throw new WorkStoreError('invalid title')
  if (channel === 'doc' && !validDocTitle(raw.title)) throw new WorkStoreError('invalid title')
  if (raw.accountId !== undefined && channel !== 'wx') throw new WorkStoreError('invalid account')
  const accountId = raw.accountId === undefined ? undefined : readId(raw.accountId, 'account id')
  if (raw.docFormat !== undefined) {
    if (channel !== 'doc' || (raw.docFormat !== 'html' && raw.docFormat !== 'markdown' && raw.docFormat !== 'docx' && raw.docFormat !== 'pptx')) {
      throw new WorkStoreError('invalid docFormat')
    }
  }
  return {
    version: WORK_VERSION,
    id,
    channel,
    status,
    title: raw.title,
    ...(typeof raw.updatedAt === 'string' && Number.isFinite(Date.parse(raw.updatedAt))
      ? { updatedAt: raw.updatedAt } : {}),
    ...(raw.docFormat !== undefined ? { docFormat: raw.docFormat as 'html' | 'markdown' | 'docx' | 'pptx' } : {}),
    blocks: parseBlocks(raw.blocks, channel),
    evidence: parseEvidence(raw.evidence),
    ...(raw.sessionId === undefined ? {} : { sessionId: assertSessionId(raw.sessionId) }),
    ...(raw.receipt === undefined ? {} : { receipt: parseReceipt(raw.receipt) }),
    ...(accountId !== undefined ? { accountId } : {}),
    ...(raw.brief === undefined ? {} : { brief: parseBrief(raw.brief) }),
    ...(raw.sources === undefined ? {} : { sources: parseSources(raw.sources) }),
    ...(channel === 'wx' && (raw.wxType === 'article' || raw.wxType === 'tietu') ? { wxType: raw.wxType } : {}),
    ...(channel === 'wx' && typeof raw.articleThemeId === 'string' && raw.articleThemeId.length > 0 ? { articleThemeId: raw.articleThemeId } : {}),
    ...(channel === 'wx' && typeof raw.articleHtml === 'string' ? { articleHtml: raw.articleHtml } : {}),
    ...(channel === 'wx' && typeof raw.articleDigest === 'string' ? { articleDigest: raw.articleDigest } : {}),
    ...(channel === 'wx' && raw.coverCrop !== undefined && raw.coverCrop !== null && typeof raw.coverCrop === 'object' && !Array.isArray(raw.coverCrop)
      ? { coverCrop: parseCoverCrop(raw.coverCrop as Record<string, unknown>) } : {}),
    ...(channel === 'wx' && raw.tietu !== undefined && raw.tietu !== null && typeof raw.tietu === 'object' && !Array.isArray(raw.tietu)
      ? { tietu: parseTietuSpec(raw.tietu as Record<string, unknown>) } : {}),
    ...(channel === 'wx' && typeof raw.derivedFromWorkId === 'string' && ID_PATTERN.test(raw.derivedFromWorkId)
      ? { derivedFromWorkId: raw.derivedFromWorkId } : {}),
    ...(channel === 'wx' && raw.mediaCache !== undefined && raw.mediaCache !== null && typeof raw.mediaCache === 'object' && !Array.isArray(raw.mediaCache)
      ? { mediaCache: parseMediaCache(raw.mediaCache as Record<string, unknown>) } : {}),
    ...(channel === 'wx' && typeof raw.dirtySinceSync === 'boolean' ? { dirtySinceSync: raw.dirtySinceSync } : {}),
  }
}

function parseCoverCrop(raw: Record<string, unknown>): WxCoverCrop {
  return {
    ...(typeof raw.ratio235 === 'string' ? { ratio235: raw.ratio235 } : {}),
    ...(typeof raw.ratio11 === 'string' ? { ratio11: raw.ratio11 } : {}),
    ...(typeof raw.filename === 'string' ? { filename: raw.filename } : {}),
    ...(typeof raw.mime === 'string' ? { mime: raw.mime } : {}),
    ...(typeof raw.dataUrl === 'string' ? { dataUrl: raw.dataUrl } : {}),
    ...(typeof raw.assetPath === 'string' ? { assetPath: raw.assetPath } : {}),
  }
}

function parseTietuSpec(raw: Record<string, unknown>): TietuSpec {
  const skinId: TietuSkinId = raw.skinId === 'dark' || raw.skinId === 'warm' ? raw.skinId : 'sage'
  const aspectRatio: TietuAspectRatio = raw.aspectRatio === '1:1' || raw.aspectRatio === '4:3' ? raw.aspectRatio : '3:4'
  const tags = Array.isArray(raw.tags) ? raw.tags.filter((t): t is string => typeof t === 'string') : []
  const rawCards = Array.isArray(raw.cards) ? raw.cards : []
  const cards: TietuCard[] = []
  rawCards.forEach((item, idx) => {
    if (item === null || typeof item !== 'object' || Array.isArray(item)) return
    const c = item as Record<string, unknown>
    const id = typeof c.id === 'string' && c.id.length > 0 ? c.id : `card-${idx + 1}`
    const source: TietuCardSource = c.source === 'upload' || c.source === 'ai-image' ? c.source : 'template'
    const cRatio: TietuAspectRatio = c.aspectRatio === '1:1' || c.aspectRatio === '4:3' ? c.aspectRatio : aspectRatio
    const cSkin: TietuSkinId | undefined = c.skinId === 'sage' || c.skinId === 'dark' || c.skinId === 'warm' ? c.skinId : undefined
    const kind = c.templateKind
    const templateKind: TietuTemplateKind | undefined =
      kind === 'cover' || kind === 'compare' || kind === 'grid' || kind === 'showcase' || kind === 'steps' || kind === 'cta'
        ? kind
        : undefined
    let payload: TietuCardPayload | undefined
    if (c.payload !== null && typeof c.payload === 'object' && !Array.isArray(c.payload)) {
      const p = c.payload as Record<string, unknown>
      payload = {
        heading: typeof p.heading === 'string' ? p.heading : '',
        ...(typeof p.badge === 'string' ? { badge: p.badge } : {}),
        ...(typeof p.subheading === 'string' ? { subheading: p.subheading } : {}),
        ...(Array.isArray(p.bullets) ? { bullets: p.bullets.filter((b): b is string => typeof b === 'string') } : {}),
        ...(typeof p.highlight === 'string' ? { highlight: p.highlight } : {}),
      }
    }
    cards.push({
      id,
      order: typeof c.order === 'number' && Number.isFinite(c.order) ? c.order : idx,
      source,
      aspectRatio: cRatio,
      ...(templateKind ? { templateKind } : {}),
      ...(cSkin ? { skinId: cSkin } : {}),
      ...(payload ? { payload } : {}),
      ...(typeof c.assetPath === 'string' ? { assetPath: c.assetPath } : {}),
      ...(typeof c.wxMediaId === 'string' ? { wxMediaId: c.wxMediaId } : {}),
      ...(typeof c.wxMediaHash === 'string' ? { wxMediaHash: c.wxMediaHash } : {}),
    })
  })
  let settings: TietuBottomSettings | undefined
  if (raw.settings !== null && typeof raw.settings === 'object' && !Array.isArray(raw.settings)) {
    const s = raw.settings as Record<string, unknown>
    settings = {
      ...(typeof s.locationNote === 'string' ? { locationNote: s.locationNote } : {}),
      ...(typeof s.rewardNote === 'string' ? { rewardNote: s.rewardNote } : {}),
      ...(typeof s.openComment === 'boolean' ? { openComment: s.openComment } : {}),
      ...(typeof s.fansOnlyComment === 'boolean' ? { fansOnlyComment: s.fansOnlyComment } : {}),
      ...(typeof s.linkNote === 'string' ? { linkNote: s.linkNote } : {}),
    }
  }
  return {
    shortTitle: typeof raw.shortTitle === 'string' ? raw.shortTitle : '',
    description: typeof raw.description === 'string' ? raw.description : '',
    tags,
    skinId,
    aspectRatio,
    cards,
    ...(settings ? { settings } : {}),
  }
}

function parseMediaCache(raw: Record<string, unknown>): Record<string, Record<string, WxMediaCacheEntry>> {
  const out: Record<string, Record<string, WxMediaCacheEntry>> = {}
  for (const [acct, bucket] of Object.entries(raw)) {
    if (bucket === null || typeof bucket !== 'object' || Array.isArray(bucket)) continue
    const entries: Record<string, WxMediaCacheEntry> = {}
    for (const [hash, entry] of Object.entries(bucket as Record<string, unknown>)) {
      if (entry === null || typeof entry !== 'object' || Array.isArray(entry)) continue
      const rec = entry as Record<string, unknown>
      if (typeof rec.mediaId === 'string' && rec.mediaId.length > 0) {
        entries[hash] = {
          mediaId: rec.mediaId,
          ...(typeof rec.url === 'string' && rec.url.length > 0 ? { url: rec.url } : {}),
        }
      }
    }
    if (Object.keys(entries).length > 0) out[acct] = entries
  }
  return out
}

function parseSources(value: unknown): SourceRef[] {
  if (!Array.isArray(value)) throw new WorkStoreError('sources must be a list')
  if (value.length > SOURCE_LIMIT) throw new WorkStoreError('too many sources')
  const kinds = new Set<SourceKind>(['local-text', 'local-doc', 'image', 'cloud-doc', 'pasted'])
  const providers = new Set<SourceProvider>([
    'builtin', 'office-kit', 'office-wps', 'office-tencent', 'feishu', 'tencent-docs', 'wps-cli', 'wps-mcp', 'web-fetch',
  ])
  const seen = new Set<string>()
  return value.map(item => {
    if (item === null || typeof item !== 'object' || Array.isArray(item)) throw new WorkStoreError('invalid source')
    const raw = item as Record<string, unknown>
    const id = readId(raw.id, 'source id')
    if (seen.has(id)) throw new WorkStoreError('duplicate source id')
    seen.add(id)
    if (typeof raw.kind !== 'string' || !kinds.has(raw.kind as SourceKind)) throw new WorkStoreError('invalid source kind')
    if (typeof raw.provider !== 'string' || !providers.has(raw.provider as SourceProvider)) {
      throw new WorkStoreError('invalid source provider')
    }
    if (typeof raw.title !== 'string' || raw.title.length === 0) throw new WorkStoreError('invalid source title')
    if (typeof raw.origin !== 'string' || raw.origin.length === 0) throw new WorkStoreError('invalid source origin')
    if (typeof raw.digest !== 'string' || !/^sha256:[0-9a-f]{64}$/.test(raw.digest)) throw new WorkStoreError('invalid source digest')
    if (typeof raw.chars !== 'number' || !Number.isInteger(raw.chars) || raw.chars < 0) throw new WorkStoreError('invalid source size')
    if (typeof raw.truncated !== 'boolean') throw new WorkStoreError('invalid source flag')
    if (typeof raw.capturedAt !== 'string' || raw.capturedAt.length === 0) throw new WorkStoreError('invalid source time')
    return {
      id,
      kind: raw.kind as SourceKind,
      title: raw.title,
      origin: raw.origin,
      digest: raw.digest,
      chars: raw.chars,
      truncated: raw.truncated,
      capturedAt: raw.capturedAt,
      provider: raw.provider as SourceProvider,
    }
  })
}

function readDraftId(value: string): string {
  const draftId = value.trim()
  if (draftId.length === 0 || draftId.length > 128 || /\s/.test(draftId)) {
    throw new WorkStoreError('invalid receipt')
  }
  return draftId
}

function parseReceipt(value: unknown): DeliveryReceipt {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    throw new WorkStoreError('invalid receipt')
  }
  const raw = value as { draftId?: unknown; version?: unknown; fidelity?: unknown; differences?: unknown }
  if (typeof raw.draftId !== 'string') throw new WorkStoreError('invalid receipt')
  const version = raw.version
  if (version !== undefined && (typeof version !== 'number' || !Number.isInteger(version) || version < 1)) {
    throw new WorkStoreError('invalid receipt')
  }
  const fidelity = raw.fidelity
  if (fidelity !== undefined && fidelity !== 'match' && fidelity !== 'mismatch' && fidelity !== 'unread') {
    throw new WorkStoreError('invalid receipt')
  }
  let differences: string[] | undefined
  if (raw.differences !== undefined) {
    if (fidelity !== 'mismatch' || !Array.isArray(raw.differences)) throw new WorkStoreError('invalid receipt')
    if (raw.differences.some(item => typeof item !== 'string' || item.length === 0)) {
      throw new WorkStoreError('invalid receipt')
    }
    differences = raw.differences as string[]
  }
  return {
    draftId: readDraftId(raw.draftId),
    ...(version === undefined ? {} : { version }),
    ...(fidelity === undefined ? {} : { fidelity }),
    ...(differences === undefined ? {} : { differences }),
  }
}

function readId(value: unknown, label: string): string {
  if (typeof value !== 'string' || !ID_PATTERN.test(value)) throw new WorkStoreError(`invalid ${label}`)
  return value
}

function readChannel(value: unknown): ChannelId {
  if (value === 'xhs' || value === 'wx' || value === 'doc') return value
  throw new WorkStoreError('invalid channel')
}

function readStatus(value: unknown): WorkStatus {
  if (typeof value === 'string' && (WORK_STATUSES as readonly string[]).includes(value)) return value as WorkStatus
  throw new WorkStoreError('invalid status')
}

function parseBlocks(value: unknown, channel: ChannelId): Block[] {
  if (!Array.isArray(value)) throw new WorkStoreError('blocks must be a list')
  if (channel === 'doc') {
    if (value.length !== 0) throw new WorkStoreError('documents have no media blocks')
    return []
  }
  const kinds = channel === 'xhs' ? new Set<string>(XHS_KINDS) : new Set<string>(WX_KINDS)
  const seen = new Set<string>()
  return value.map(item => {
    if (item === null || typeof item !== 'object' || Array.isArray(item)) throw new WorkStoreError('invalid block')
    const raw = item as Record<string, unknown>
    const id = readId(raw.id, 'block id')
    if (seen.has(id)) throw new WorkStoreError('duplicate block id')
    seen.add(id)
    if (typeof raw.kind !== 'string' || !kinds.has(raw.kind)) throw new WorkStoreError('invalid block kind')
    if (typeof raw.revision !== 'number' || !Number.isInteger(raw.revision) || raw.revision < 1) {
      throw new WorkStoreError('invalid revision')
    }
    if (typeof raw.text !== 'string') throw new WorkStoreError('invalid block text')
    if (raw.ref !== undefined && typeof raw.ref !== 'string') throw new WorkStoreError('invalid block ref')
    const ref = typeof raw.ref === 'string' ? raw.ref.trim() : ''
    if (raw.runs !== undefined && !runsAllowed(channel, raw.kind)) throw new WorkStoreError('invalid runs')
    let runs: ReturnType<typeof parseStoredRuns> | undefined
    if (raw.runs !== undefined) {
      try {
        runs = parseStoredRuns(raw.runs, raw.text)
      } catch {
        throw new WorkStoreError('invalid runs')
      }
    }
    return {
      id,
      kind: raw.kind,
      revision: raw.revision,
      text: raw.text,
      ...(ref.length > 0 ? { ref } : {}),
      ...(runs === undefined ? {} : { runs }),
    }
  })
}

function parseEvidence(value: unknown): Evidence[] {
  if (!Array.isArray(value)) throw new WorkStoreError('evidence must be a list')
  const seen = new Set<string>()
  return value.map(item => {
    if (item === null || typeof item !== 'object' || Array.isArray(item)) throw new WorkStoreError('invalid evidence')
    const raw = item as Record<string, unknown>
    const id = readId(raw.id, 'evidence id')
    if (seen.has(id)) throw new WorkStoreError('duplicate evidence id')
    seen.add(id)
    if (typeof raw.source !== 'string' || raw.source.length === 0) throw new WorkStoreError('invalid evidence source')
    if (typeof raw.capturedAt !== 'string' || raw.capturedAt.length === 0) throw new WorkStoreError('invalid captured time')
    if (typeof raw.excerpt !== 'string') throw new WorkStoreError('invalid excerpt')
    return { id, source: raw.source, capturedAt: raw.capturedAt, excerpt: raw.excerpt }
  })
}
