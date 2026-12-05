/**
 * One fixed article that asks WeChat which declarations this account keeps.
 * The draft stays in the draft box. This module does not delete it.
 */

import { serializeArticle } from '../shared/article.js'
import type { StyleCertificate, StyleProbeResult } from '../shared/style-certificate.js'
import { compareHtml } from '../shared/style-fingerprint.js'
import { createBlock, type Block } from '../shared/work.js'
import { addDraft, readDraft, uploadCover, type CoverBytes } from '../modules/media/channels/wx/draft.js'
import { parseJson, type WxHttp } from '../modules/media/channels/wx/http.js'
import { fetchToken } from '../modules/media/channels/wx/probe.js'
import type { WxCredentials } from '../modules/media/channels/wx/credentials.js'

/** Recognisable title so the probe draft is not mistaken for an article. */
export const PROBE_TITLE = '样式验证'

/** A stable https address. The open question of which URL is settled here. */
export const PROBE_LINK = 'https://mp.weixin.qq.com/'

const PROBE_BODY = '这是重点与斜体，见 原文'

/** 1×1 PNG. Tests never send it; WeChat receives it only on a real probe. */
const TINY_PNG = Uint8Array.from(Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  'base64',
))

const COVER: CoverBytes = { filename: 'probe.png', mime: 'image/png', bytes: TINY_PNG }

function probeBlocks(imageUrl: string): Block[] {
  const paragraph = createBlock('p', 'paragraph', PROBE_BODY)
  paragraph.runs = [
    { kind: 'text', text: '这是' },
    { kind: 'strong', text: '重点' },
    { kind: 'text', text: '与' },
    { kind: 'em', text: '斜体' },
    { kind: 'text', text: '，见 ' },
    { kind: 'link', text: '原文', href: PROBE_LINK },
  ]
  return [
    createBlock('t', 'title', PROBE_TITLE),
    createBlock('h', 'heading', '小标题'),
    paragraph,
    createBlock('q', 'quote', '引用'),
    createBlock('ol', 'list', '1. 第一'),
    createBlock('ul', 'list', '- 第二'),
    createBlock('img', 'image', '图', imageUrl),
  ]
}

async function hostedUrl(http: WxHttp, accessToken: string, mediaId: string): Promise<string | undefined> {
  let body: unknown
  try {
    const response = await http.postJson(
      `https://api.weixin.qq.com/cgi-bin/material/get_material?access_token=${encodeURIComponent(accessToken)}`,
      { media_id: mediaId },
    )
    body = parseJson(response.text)
  } catch {
    return undefined
  }
  const record = body !== null && typeof body === 'object' ? body as { url?: unknown } : undefined
  return typeof record?.url === 'string' && record.url.length > 0 ? record.url : undefined
}

/**
 * Write the fixture and read it back. Does not touch the work list.
 * A failed probe leaves any previous certificate alone; the caller decides.
 */
export async function runStyleProbe(
  http: WxHttp,
  credentials: WxCredentials,
  accountId: string,
  now: () => string = () => new Date().toISOString(),
): Promise<StyleProbeResult> {
  const token = await fetchToken(http, credentials)
  if (!token.ok) return { ok: false, reason: token.code }
  const cover = await uploadCover(http, token.accessToken, COVER)
  if (!cover.ok) return { ok: false, reason: cover.code }
  const image = await uploadCover(http, token.accessToken, { ...COVER, filename: 'body.png' })
  if (!image.ok) return { ok: false, reason: image.code }
  const imageUrl = await hostedUrl(http, token.accessToken, image.mediaId)
  if (imageUrl === undefined) return { ok: false, reason: 'network' }
  const article = serializeArticle({
    blocks: probeBlocks(imageUrl),
    imageUrl: block => block.ref,
  })
  const draft = await addDraft(http, token.accessToken, {
    title: article.title.length > 0 ? article.title : PROBE_TITLE,
    digest: article.digest,
    content: article.html,
    warnings: article.warnings,
  }, cover.mediaId, {
    author: '',
    contentSourceUrl: '',
    openComment: false,
    fansOnlyComment: false,
  })
  if (!draft.ok) return { ok: false, reason: draft.code }
  const read = await readDraft(http, token.accessToken, draft.draftId)
  if (!read.ok) return { ok: false, reason: read.code }
  const diff = compareHtml(article.html, read.content)
  return {
    ok: true,
    certificate: {
      accountId,
      probedAt: now(),
      linksKept: !diff.codes.includes('missing-link'),
      kept: diff.kept,
      stripped: diff.stripped,
    },
  }
}
