/**
 * Recognize what a pasted string or a path is, without touching the network or
 * the disk. Every decision the page shows ("this is a Feishu doc") comes from
 * here, so the rules are testable in one place.
 */

import type { MaterialRequest } from '../../shared/material.js'

export type LinkProvider = 'feishu' | 'tencent-docs' | 'wps' | 'wechat' | 'web'

export interface RecognizedLink {
  provider: LinkProvider
  url: string
}

const LOCAL_TEXT_EXT = new Set(['md', 'markdown', 'txt', 'csv', 'json'])
const LOCAL_DOC_EXT = new Set(['docx', 'doc', 'xlsx', 'xls', 'pptx', 'ppt', 'odt', 'ods', 'pdf'])
const IMAGE_EXT = new Set(['png', 'jpg', 'jpeg', 'webp', 'gif'])

/** The extension of a host path, lowercased and without the dot. */
export function extensionOf(path: string): string {
  const match = /\.([A-Za-z0-9]+)$/.exec(path.trim())
  return match === null ? '' : (match[1] ?? '').toLowerCase()
}

function hostOf(url: URL): string {
  return url.hostname.toLowerCase()
}

/**
 * Classify a URL by its host and path. A document URL is not fetched here; this
 * only decides which provider would be asked.
 */
export function recognizeLink(input: string): RecognizedLink | undefined {
  const trimmed = input.trim()
  if (trimmed.length === 0) return undefined
  let url: URL
  try {
    url = new URL(trimmed)
  } catch {
    return undefined
  }
  if (url.protocol !== 'https:' && url.protocol !== 'http:') return undefined
  const host = hostOf(url)
  const path = url.pathname

  // Feishu: docx and wiki documents. `larksuite.com` is the international host.
  if (/(^|\.)feishu\.cn$/.test(host) || /(^|\.)larksuite\.com$/.test(host) || /(^|\.)doubao\.com$/.test(host)) {
    if (/\/(docx|wiki|docs)\//.test(path) || /\/(docx|wiki)\/[A-Za-z0-9]+/.test(path)) {
      return { provider: 'feishu', url: url.toString() }
    }
  }
  // Tencent Docs: docs.qq.com/doc/…, /sheet/…, /slide/…
  if (host === 'docs.qq.com') {
    if (/\/(doc|sheet|slide|pad|form)\//.test(path)) return { provider: 'tencent-docs', url: url.toString() }
  }
  // Kingsoft: kdocs.cn/l/…, wps.cn, docs.wps.cn
  if (host === 'kdocs.cn' || /(^|\.)wps\.cn$/.test(host) || host === 'docs.wps.cn') {
    return { provider: 'wps', url: url.toString() }
  }
  // A WeChat article link is a public page, not a cloud document.
  if (host === 'mp.weixin.qq.com') {
    if (path === '/s' || path.startsWith('/s/')) return { provider: 'wechat', url: url.toString() }
  }
  return { provider: 'web', url: url.toString() }
}

/** True when the input looks like a URL rather than a sentence. */
export function looksLikeLink(input: string): boolean {
  return recognizeLink(input) !== undefined
}

/**
 * Classify one request. A path is judged by its extension; a URL by its host;
 * text with neither is treated as pasted body.
 */
export function classify(request: MaterialRequest): MaterialRequest['kind'] | 'unknown' {
  if (request.kind === 'pasted') {
    return request.text !== undefined && request.text.trim().length > 0 ? 'pasted' : 'unknown'
  }
  const path = request.path?.trim()
  if (path !== undefined && path.length > 0) {
    const ext = extensionOf(path)
    if (LOCAL_TEXT_EXT.has(ext)) return 'local-text'
    if (LOCAL_DOC_EXT.has(ext)) return 'local-doc'
    if (IMAGE_EXT.has(ext)) return 'image'
    return 'unknown'
  }
  const url = request.url?.trim()
  if (url !== undefined && url.length > 0) {
    return recognizeLink(url) === undefined ? 'unknown' : 'cloud-doc'
  }
  if (request.text !== undefined && request.text.trim().length > 0) return 'pasted'
  return 'unknown'
}

/** Whether this build can fetch the link: the provider needs a tool the host must have. */
export type LinkSupport = 'supported' | 'needs-tool' | 'not-a-document'

export function linkSupport(input: string): LinkSupport {
  const recognized = recognizeLink(input)
  if (recognized === undefined) return 'not-a-document'
  if (recognized.provider === 'feishu') return 'needs-tool'
  if (recognized.provider === 'tencent-docs') return 'needs-tool'
  if (recognized.provider === 'wps') return 'needs-tool'
  return 'not-a-document'
}
