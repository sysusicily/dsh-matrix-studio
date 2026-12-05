/**
 * Draft write uploads the user's cover, then adds one draft.
 * No cover means no request. The draft id is the only value kept on the work.
 *
 * The body comes from the shared serializer, so the draft box and the phone
 * preview cannot disagree. Inline images are uploaded first: a draft with a
 * missing image is never sent.
 */

import { serializeArticle, type ArticleWarning } from '../../../../shared/article.js'
import { createBlock, type Block, type Work } from '../../../../shared/work.js'
import { parseJson, type WxHttp } from './http.js'
import { explainWechatError, type ProbeCode } from './probe.js'
import { normalizeSourceUrl, type WxDraftSettings } from './settings.js'

const ADD_MATERIAL_URL = 'https://api.weixin.qq.com/cgi-bin/material/add_material'
const ADD_DRAFT_URL = 'https://api.weixin.qq.com/cgi-bin/draft/add'

export interface CoverBytes {
  filename: string
  mime: string
  bytes: Uint8Array
}

export interface DraftFields {
  title: string
  digest: string
  content: string
  warnings: ArticleWarning[]
}

export interface DraftOptions {
  author: string
  contentSourceUrl: string
  openComment: boolean
  fansOnlyComment: boolean
  /** A summary typed at the gate. Overrides the serializer's digest when present. */
  digest?: string
}

export interface InlineImage {
  /** The block id this image belongs to. */
  blockId: string
  filename: string
  mime: string
  bytes: Uint8Array
}

export type DraftFailure = {
  ok: false
  code: ProbeCode | 'cover' | 'empty' | 'image' | 'title-long' | 'digest-long' | 'author-long'
  detail?: string
}

/**
 * The body a draft write would send, with no image URLs resolved.
 * `serializeArticle` decides title, digest, and which blocks reach the body.
 */
export function articleFields(work: Work, digestOverride?: string): DraftFields | undefined {
  const article = serializeArticle({
    blocks: work.blocks,
    ...(digestOverride === undefined ? {} : { digest: digestOverride }),
  })
  if (article.html.trim().length === 0) return undefined
  return {
    title: article.title.length > 0 ? article.title : work.title,
    digest: article.digest,
    content: article.html,
    warnings: [...article.warnings],
  }
}

/**
 * Resolve inline image blocks to the URLs WeChat returned for them.
 * A block without a resolved URL is left out of the body; the caller refuses
 * the write rather than sending a draft with a hole in it.
 */
export function withImageUrls(blocks: readonly Block[], urls: ReadonlyMap<string, string>): Block[] {
  return blocks.map(block => (
    block.kind === 'image' && urls.has(block.id) ? block : { ...block }
  ))
}

/** Blocks whose image has no uploaded URL yet. */
export function unresolvedImages(blocks: readonly Block[], urls: ReadonlyMap<string, string>): Block[] {
  return blocks.filter(block => block.kind === 'image' && !urls.has(block.id))
}

/**
 * The article override wins, then a source block on the work, then the channel default.
 * A value that is not an http(s) URL is skipped.
 */
export function resolveSourceUrl(work: Work, override: string, settings: WxDraftSettings): string {
  const fromOverride = normalizeSourceUrl(override)
  if (fromOverride.length > 0) return fromOverride
  const fromBlock = normalizeSourceUrl(work.blocks.find(block => block.kind === 'source')?.text ?? '')
  if (fromBlock.length > 0) return fromBlock
  return settings.contentSourceUrl
}

/** Remember the URL typed for this article. An empty URL leaves the blocks alone. */
export function withSourceUrl(work: Work, url: string): Work {
  const next = normalizeSourceUrl(url)
  if (next.length === 0) return work
  const existing = work.blocks.find(block => block.kind === 'source')
  if (existing !== undefined && existing.text === next) return work
  const blocks = existing !== undefined
    ? work.blocks.map(block => block.id === existing.id ? { ...block, text: next } : { ...block })
    : [...work.blocks.map(block => ({ ...block })), createBlock('source', 'source', next)]
  return {
    ...work,
    blocks,
    evidence: work.evidence.map(item => ({ ...item })),
  }
}

export function coverFromPayload(value: unknown): CoverBytes | undefined {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return undefined
  const raw = value as { filename?: unknown; mime?: unknown; base64?: unknown }
  if (raw.mime !== 'image/jpeg' && raw.mime !== 'image/png') return undefined
  if (typeof raw.base64 !== 'string' || raw.base64.length === 0) return undefined
  if (typeof raw.filename !== 'string' || raw.filename.trim().length === 0) return undefined
  const bytes = Buffer.from(raw.base64, 'base64')
  if (bytes.length === 0 || bytes.length > 2_000_000) return undefined
  const filename = raw.filename.trim().replace(/[^\w.-]+/g, '')
  return {
    filename: filename.length > 0 ? filename.slice(0, 80) : 'cover.jpg',
    mime: raw.mime,
    bytes,
  }
}

export async function uploadCover(
  http: WxHttp,
  accessToken: string,
  cover: CoverBytes,
): Promise<{ ok: true; mediaId: string } | DraftFailure> {
  const form = new FormData()
  form.append('media', new Blob([Buffer.from(cover.bytes)], { type: cover.mime }), cover.filename)
  let body: unknown
  try {
    const response = await http.postForm(
      `${ADD_MATERIAL_URL}?access_token=${encodeURIComponent(accessToken)}&type=image`,
      form,
    )
    body = parseJson(response.text)
  } catch {
    return { ok: false, code: 'network' }
  }
  return mediaIdFrom(body)
}

export async function addDraft(
  http: WxHttp,
  accessToken: string,
  fields: DraftFields,
  thumbMediaId: string,
  options: DraftOptions,
): Promise<{ ok: true; draftId: string } | DraftFailure> {
  const openComment = options.openComment
  const payload = {
    articles: [{
      article_type: 'news',
      title: fields.title,
      ...(options.author.length > 0 ? { author: options.author } : {}),
      digest: (options.digest ?? '').trim().length > 0 ? (options.digest ?? '').trim().slice(0, 120) : fields.digest,
      content: fields.content,
      content_source_url: options.contentSourceUrl,
      thumb_media_id: thumbMediaId,
      need_open_comment: openComment ? 1 : 0,
      only_fans_can_comment: openComment && options.fansOnlyComment ? 1 : 0,
    }],
  }
  let body: unknown
  try {
    const response = await http.postJson(
      `${ADD_DRAFT_URL}?access_token=${encodeURIComponent(accessToken)}`,
      payload,
    )
    body = parseJson(response.text)
  } catch {
    return { ok: false, code: 'network' }
  }
  return mediaIdFrom(body)
}

function mediaIdFrom(body: unknown): { ok: true; mediaId: string; draftId: string } | DraftFailure {
  const record = asRecord(body)
  const mediaId = typeof record?.media_id === 'string' ? record.media_id.trim() : ''
  const errcode = typeof record?.errcode === 'number' ? record.errcode : undefined
  if (mediaId.length > 0 && (errcode === undefined || errcode === 0)) {
    return { ok: true, mediaId, draftId: mediaId }
  }
  if (record === undefined) return { ok: false, code: 'network' }
  const errmsg = typeof record.errmsg === 'string' ? record.errmsg : ''
  const explained = explainWechatError(errcode ?? -1, errmsg)
  return { ok: false, ...explained }
}

function asRecord(value: unknown): Record<string, unknown> | undefined {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return undefined
  return value as Record<string, unknown>
}
