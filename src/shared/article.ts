/**
 * One serializer for a WeChat article body.
 * Both the phone preview and the draft-box write read this output, so what the
 * page shows and what WeChat stores cannot drift apart. Styles are inline
 * because the official editor strips <style> and class attributes.
 *
 * Pure: no filesystem, no network, no clock.
 */

import type { Block } from './work.js'

/** Field limits the official draft box enforces. */
export const ARTICLE_LIMITS = {
  title: 64,
  digest: 120,
  author: 16,
  /** Characters taken from the first paragraph when no digest block exists. */
  digestFromBody: 54,
} as const

/**
 * A tag the serializer may emit. Anything else is escaped to text, so a
 * document that arrives with scripts cannot inject markup into a preview.
 */
export const ARTICLE_TAGS = [
  'section',
  'p',
  'h2',
  'h3',
  'blockquote',
  'ul',
  'ol',
  'li',
  'strong',
  'em',
  'a',
  'img',
  'figure',
  'figcaption',
  'br',
] as const

export interface ArticleTheme {
  body: string
  heading: string
  quote: string
  list: string
  image: string
  caption: string
}

/** Reading defaults that match the phone preview's "standard" setting. */
export const DEFAULT_ARTICLE_THEME: ArticleTheme = {
  body: 'font-size:17px;line-height:1.75;margin:0 0 1.2em;color:#333;',
  heading: 'font-size:20px;line-height:1.4;font-weight:600;margin:1.6em 0 .6em;color:#111;',
  quote: 'margin:0 0 1.2em;padding:2px 0 2px 12px;border-left:3px solid #ddd;color:#666;font-size:16px;',
  list: 'margin:0 0 .6em;padding-left:1.4em;text-indent:-1.4em;font-size:17px;line-height:1.75;color:#333;',
  image: 'max-width:100%;height:auto;border-radius:6px;display:block;margin:1.2em auto;',
  caption: 'text-align:center;font-size:13px;color:#888;margin:.4em 0 1.2em;',
}

/** Why a block could not be written as intended. The page shows these. */
export type ArticleWarning =
  | 'title-too-long'
  | 'digest-truncated'
  | 'image-missing-url'
  | 'empty-body'

export interface ArticleInput {
  blocks: readonly Block[]
  theme?: ArticleTheme
  /**
   * Resolve an image block to the URL the body will reference. The draft write
   * uploads first and passes WeChat's URL here; the preview passes the local
   * object URL. Returning undefined leaves a caption only and warns.
   */
  imageUrl?: (block: Block) => string | undefined
  /**
   * Whether an image block may fall back to its own `ref` when `imageUrl` finds
   * nothing. True for preview (a local path is fine to draw), false for the
   * draft write (a local path must never reach WeChat).
   */
  allowRefFallback?: boolean
  /** Explicit digest override, for example the gate's summary field. */
  digest?: string
}

export interface Article {
  title: string
  digest: string
  html: string
  warnings: ArticleWarning[]
}

/** Escape every character that could end a text node or an attribute. */
export function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

/** Count characters the way a reader counts them, not UTF-16 units. */
export function charCount(value: string): number {
  return [...value].length
}

/** Slice by reader-visible character, never splitting a surrogate pair. */
export function sliceChars(value: string, max: number): string {
  const chars = [...value]
  return chars.length <= max ? value : chars.slice(0, max).join('')
}

function firstOf(blocks: readonly Block[], kind: string): string {
  const found = blocks.find(block => block.kind === kind)
  return found === undefined ? '' : found.text.trim()
}

function paragraphs(blocks: readonly Block[]): string[] {
  return blocks
    .filter(block => block.kind === 'paragraph')
    .map(block => block.text.trim())
    .filter(text => text.length > 0)
}

/**
 * Title from the title block, else the work's own title when the caller passed
 * one through a title block only. Truncation is reported, not silent.
 */
function resolveTitle(blocks: readonly Block[], warnings: ArticleWarning[]): string {
  const raw = firstOf(blocks, 'title')
  if (charCount(raw) <= ARTICLE_LIMITS.title) return raw
  warnings.push('title-too-long')
  return sliceChars(raw, ARTICLE_LIMITS.title)
}

/**
 * Explicit digest wins, then the override, then the first paragraph's opening.
 * The result never exceeds the official limit.
 */
function resolveDigest(
  blocks: readonly Block[],
  override: string | undefined,
  themeParagraphs: readonly string[],
  warnings: ArticleWarning[],
): string {
  const explicit = firstOf(blocks, 'digest')
  const text = explicit.length > 0
    ? explicit
    : (override ?? '').trim().length > 0
      ? (override ?? '').trim()
      : sliceChars(themeParagraphs[0] ?? '', ARTICLE_LIMITS.digestFromBody)
  if (charCount(text) <= ARTICLE_LIMITS.digest) return text
  warnings.push('digest-truncated')
  return sliceChars(text, ARTICLE_LIMITS.digest)
}

/**
 * A list block carries one item per line. Ordered lists keep their numbers;
 * the official editor loses <ul>/<ol>, so every item is a padded section with a
 * hanging indent and the original marker as text.
 */
export function serializeList(text: string, theme: ArticleTheme): string {
  const lines = text
    .split('\n')
    .map(line => line.trim())
    .filter(line => line.length > 0)
  if (lines.length === 0) return ''
  return lines.map(line => {
    const ordered = /^\d+[.)、]\s*/.exec(line)
    const bulleted = /^[-*·•]\s*/.exec(line)
    const marker = ordered !== null ? ordered[0].trim() : bulleted !== null ? '•' : '•'
    const body = ordered !== null ? line.slice(ordered[0].length) : bulleted !== null ? line.slice(bulleted[0].length) : line
    return `<section style="${theme.list}">${escapeHtml(marker)} ${escapeHtml(body.trim())}</section>`
  }).join('')
}

function serializeImage(
  block: Block,
  theme: ArticleTheme,
  resolve: ((block: Block) => string | undefined) | undefined,
  allowRefFallback: boolean,
  warnings: ArticleWarning[],
): string {
  // An uploaded URL wins; then the block's own reference when the caller allows
  // a local path (preview does, the draft write does not); then nothing.
  const url = resolve?.(block) ?? (allowRefFallback ? block.ref : undefined)
  const caption = block.text.trim()
  if (url === undefined || url.length === 0) {
    warnings.push('image-missing-url')
    return caption.length > 0
      ? `<p style="${theme.caption}">${escapeHtml(caption)}</p>`
      : ''
  }
  const figure = `<img src="${escapeHtml(url)}" style="${theme.image}" alt="${escapeHtml(caption)}">`
  return caption.length > 0
    ? `<figure style="margin:0">${figure}<figcaption style="${theme.caption}">${escapeHtml(caption)}</figcaption></figure>`
    : `<figure style="margin:0">${figure}</figure>`
}

/**
 * Serialize a work's blocks into the official draft body.
 * Cover, source, and digest are fields on the draft request, not body content.
 */
export function serializeArticle(input: ArticleInput): Article {
  const theme = input.theme ?? DEFAULT_ARTICLE_THEME
  const warnings: ArticleWarning[] = []
  const body = paragraphs(input.blocks)
  const title = resolveTitle(input.blocks, warnings)
  const digest = resolveDigest(input.blocks, input.digest, body, warnings)

  const parts: string[] = []
  for (const block of input.blocks) {
    const text = block.text.trim()
    switch (block.kind) {
      case 'cover':
      case 'source':
      case 'digest':
        break
      case 'title':
        break
      case 'heading':
        if (text.length > 0) parts.push(`<h2 style="${theme.heading}">${escapeHtml(text)}</h2>`)
        break
      case 'quote':
        if (text.length > 0) parts.push(`<blockquote style="${theme.quote}">${escapeHtml(text)}</blockquote>`)
        break
      case 'list':
        parts.push(serializeList(block.text, theme))
        break
      case 'image':
        parts.push(serializeImage(block, theme, input.imageUrl, input.allowRefFallback === true, warnings))
        break
      case 'paragraph':
      default:
        if (text.length > 0) parts.push(`<p style="${theme.body}">${escapeHtml(text)}</p>`)
        break
    }
  }

  const html = parts.filter(part => part.length > 0).join('')
  if (body.length === 0 && !input.blocks.some(block => ['heading', 'quote', 'list', 'image'].includes(block.kind) && block.text.trim().length > 0)) {
    warnings.push('empty-body')
  }

  return { title, digest, html, warnings }
}
