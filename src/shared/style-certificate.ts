/**
 * What one official account kept the last time we probed it.
 * The file holds these facts only: no secret, no article body.
 */

import { DEFAULT_ARTICLE_THEME, styleWithinTable, type ArticleTheme } from './article.js'
import type { StyleFact } from './style-fingerprint.js'

export interface StyleProbeResult {
  ok: boolean
  reason?: string
  certificate?: StyleCertificate
}

export interface StyleCertificate {
  accountId: string
  probedAt: string
  linksKept: boolean
  kept: StyleFact[]
  stripped: StyleFact[]
}

/** How long a probe result may steer the preview. */
export const STYLE_CERTIFICATE_MS = 30 * 24 * 60 * 60 * 1000

const FIELD_TAG: Record<keyof ArticleTheme, string> = {
  body: 'p',
  heading: 'h2',
  quote: 'blockquote',
  list: 'section',
  image: 'img',
  caption: 'figcaption',
}

export function certificateCurrent(certificate: StyleCertificate | undefined, now = Date.now()): boolean {
  if (certificate === undefined) return false
  const at = Date.parse(certificate.probedAt)
  return Number.isFinite(at) && now >= at && now - at <= STYLE_CERTIFICATE_MS
}

/**
 * Keep a declaration only when this account's certificate still has it.
 * No certificate, or an expired one, leaves the full theme and keeps links.
 */
export function themeForCertificate(
  theme: ArticleTheme,
  certificate: StyleCertificate | undefined,
  now = Date.now(),
): { theme: ArticleTheme; linksKept: boolean; verified: boolean } {
  if (!certificateCurrent(certificate, now) || certificate === undefined) {
    return { theme, linksKept: true, verified: false }
  }
  const kept = new Set(certificate.kept.map(fact => `${fact.tag}:${fact.property}`))
  const next = { ...theme }
  for (const field of Object.keys(FIELD_TAG) as Array<keyof ArticleTheme>) {
    const tag = FIELD_TAG[field]
    next[field] = styleWithinTable(theme[field]).split(';').filter(part => {
      const property = part.slice(0, part.indexOf(':')).trim()
      return property.length > 0 && kept.has(`${tag}:${property}`)
    }).join(';')
    if (next[field].length > 0 && !next[field].endsWith(';')) next[field] = `${next[field]};`
  }
  return { theme: next, linksKept: certificate.linksKept, verified: true }
}

/** The theme a write uses when nothing has been probed. */
export function fullTheme(): ArticleTheme {
  return { ...DEFAULT_ARTICLE_THEME }
}
