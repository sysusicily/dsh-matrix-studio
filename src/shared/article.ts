/**
 * One serializer for a WeChat article body.
 * Both the phone preview and the draft-box write read this output, so what the
 * page shows and what WeChat stores cannot drift apart. Styles are inline
 * because the official editor strips <style> and class attributes.
 *
 * Pure: no filesystem, no network, no clock.
 */

import { parseFragment } from 'parse5'
import type { InlineRun } from './inline-runs.js'
import { isHttpUrl } from './inline-runs.js'
import { STYLE_PROPERTIES } from './style-fingerprint.js'
import type { Block, Work } from './work.js'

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
  'span',
  'a',
  'img',
  'figure',
  'figcaption',
  'table',
  'thead',
  'tbody',
  'tr',
  'th',
  'td',
  'pre',
  'code',
  'br',
  'hr',
] as const

export const ARTICLE_TEMPLATE_IDS = [
  'editorial-sage',
  'warm-paper',
  'minimalist-ink',
  'tech-slate',
] as const

export type ArticleTemplateId = typeof ARTICLE_TEMPLATE_IDS[number]

export interface ArticleTemplateSpec {
  id: ArticleTemplateId
  name: string
  tagline: string
  accentColor: string
  canvasBg: string
  theme: ArticleTheme
  h3: string
  strong: string
  code: string
  pre: string
  hr: string
  table: string
  th: string
  td: string
  wrapper: string
}

const SANS_STACK = "-apple-system,BlinkMacSystemFont,'PingFang SC','Hiragino Sans GB','Microsoft YaHei',sans-serif"
const HUMANIST_STACK = "-apple-system,BlinkMacSystemFont,'PingFang SC','Songti SC','Noto Serif SC','Microsoft YaHei',serif"
const MONO_STACK = "'SFMono-Regular',Consolas,'Liberation Mono',Menlo,monospace"

/** Four mobile-optimized WeChat reading templates with inline CSS and absolute hex colors. */
export const ARTICLE_TEMPLATES: Record<ArticleTemplateId, ArticleTemplateSpec> = {
  'editorial-sage': {
    id: 'editorial-sage',
    name: '清雅森绿',
    tagline: '科技干货 · AI 教程 · 效率工具首选',
    accentColor: '#11654F',
    canvasBg: '#FFFFFF',
    wrapper: `font-family:${SANS_STACK};color:#2C3E38;word-break:break-word;`,
    theme: {
      body: `font-family:${SANS_STACK};font-size:15.5px;line-height:1.8;letter-spacing:0.04em;margin:0 0 18px;color:#2C3E38;`,
      heading: `font-family:${SANS_STACK};font-size:17px;line-height:1.45;font-weight:700;margin:26px 0 12px;padding-left:10px;border-left:3.5px solid #11654F;color:#11654F;`,
      quote: `font-family:${SANS_STACK};margin:0 0 18px;padding:12px 14px;border-left:3px solid #11654F;background-color:#F2F9F5;color:#365249;font-size:14.5px;line-height:1.75;border-radius:0 6px 6px 0;`,
      list: `font-family:${SANS_STACK};margin:0 0 10px;padding-left:20px;font-size:15.5px;line-height:1.8;letter-spacing:0.03em;color:#2C3E38;`,
      image: 'max-width:100%;height:auto;display:block;margin:14px auto 6px;border-radius:8px;',
      caption: `font-family:${SANS_STACK};text-align:center;font-size:12.5px;line-height:1.5;color:#7A8A85;margin:4px 0 16px;`,
    },
    h3: `font-family:${SANS_STACK};font-size:15.5px;line-height:1.5;font-weight:700;margin:20px 0 10px;color:#11654F;`,
    strong: 'color:#11654F;font-weight:700;',
    code: `font-family:${MONO_STACK};font-size:13px;background-color:#EAF4EE;color:#0E5643;padding:2px 5px;border-radius:4px;`,
    pre: `font-family:${MONO_STACK};font-size:13px;line-height:1.6;background-color:#1D2624;color:#E9F1EE;padding:14px;border-radius:8px;overflow-x:auto;margin:0 0 18px;`,
    hr: 'border:0;border-top:1px solid #DCE5E0;margin:22px 0;',
    table: 'width:100%;border-collapse:collapse;margin:0 0 18px;font-size:14px;',
    th: 'border:1px solid #DCE5E0;background-color:#F2F9F5;color:#11654F;padding:8px 10px;text-align:left;font-weight:700;',
    td: 'border:1px solid #DCE5E0;padding:8px 10px;color:#2C3E38;',
  },
  'warm-paper': {
    id: 'warm-paper',
    name: '暖纸人文',
    tagline: '深度思考 · 随笔评论 · 人物访谈首选',
    accentColor: '#8B5A2B',
    canvasBg: '#FCF9F2',
    wrapper: `font-family:${HUMANIST_STACK};color:#3A3126;word-break:break-word;`,
    theme: {
      body: `font-family:${HUMANIST_STACK};font-size:15.5px;line-height:1.85;letter-spacing:0.05em;margin:0 0 20px;color:#3A3126;`,
      heading: `font-family:${HUMANIST_STACK};font-size:17px;line-height:1.45;font-weight:700;margin:28px 0 12px;padding-bottom:6px;border-bottom:1.5px solid #E2CFA9;color:#7C4D25;`,
      quote: `font-family:${HUMANIST_STACK};margin:0 0 20px;padding:12px 14px;border-left:3px solid #B5834B;background-color:#F6EEDF;color:#5B442B;font-size:14.5px;line-height:1.8;`,
      list: `font-family:${HUMANIST_STACK};margin:0 0 10px;padding-left:20px;font-size:15.5px;line-height:1.85;letter-spacing:0.04em;color:#3A3126;`,
      image: 'max-width:100%;height:auto;display:block;margin:14px auto 6px;border-radius:6px;',
      caption: `font-family:${SANS_STACK};text-align:center;font-size:12.5px;line-height:1.5;color:#8C7A65;margin:4px 0 18px;`,
    },
    h3: `font-family:${HUMANIST_STACK};font-size:15.5px;line-height:1.5;font-weight:700;margin:22px 0 10px;color:#7C4D25;`,
    strong: 'color:#7C4D25;font-weight:700;',
    code: `font-family:${MONO_STACK};font-size:13px;background-color:#F2E7D3;color:#6E431E;padding:2px 5px;border-radius:4px;`,
    pre: `font-family:${MONO_STACK};font-size:13px;line-height:1.6;background-color:#2D251E;color:#F6EFE4;padding:14px;border-radius:8px;overflow-x:auto;margin:0 0 20px;`,
    hr: 'border:0;border-top:1px solid #E6D8BE;margin:24px 0;',
    table: 'width:100%;border-collapse:collapse;margin:0 0 20px;font-size:14px;',
    th: 'border:1px solid #E2CFA9;background-color:#F6EEDF;color:#7C4D25;padding:8px 10px;text-align:left;font-weight:700;',
    td: 'border:1px solid #E2CFA9;padding:8px 10px;color:#3A3126;',
  },
  'minimalist-ink': {
    id: 'minimalist-ink',
    name: '杂志黑白',
    tagline: '商业分析 · 行业研报 · 硬核长文首选',
    accentColor: '#1A1A1A',
    canvasBg: '#FFFFFF',
    wrapper: `font-family:${SANS_STACK};color:#222222;word-break:break-word;`,
    theme: {
      body: `font-family:${SANS_STACK};font-size:15px;line-height:1.78;letter-spacing:0.03em;margin:0 0 16px;color:#222222;`,
      heading: `font-family:${SANS_STACK};font-size:17.5px;line-height:1.4;font-weight:700;margin:24px 0 10px;color:#111111;letter-spacing:-0.01em;`,
      quote: `font-family:${SANS_STACK};margin:0 0 16px;padding:10px 14px;border-left:2px solid #222222;background-color:#F6F6F6;color:#444444;font-size:14px;line-height:1.75;`,
      list: `font-family:${SANS_STACK};margin:0 0 8px;padding-left:20px;font-size:15px;line-height:1.78;color:#222222;`,
      image: 'max-width:100%;height:auto;display:block;margin:14px auto 6px;border-radius:4px;',
      caption: `font-family:${SANS_STACK};text-align:center;font-size:12.5px;line-height:1.5;color:#777777;margin:4px 0 16px;`,
    },
    h3: `font-family:${SANS_STACK};font-size:15px;line-height:1.5;font-weight:700;margin:18px 0 8px;color:#111111;`,
    strong: 'color:#111111;font-weight:700;',
    code: `font-family:${MONO_STACK};font-size:13px;background-color:#F0F0F0;color:#111111;padding:2px 5px;border-radius:4px;`,
    pre: `font-family:${MONO_STACK};font-size:13px;line-height:1.6;background-color:#1A1A1A;color:#F2F2F2;padding:14px;border-radius:6px;overflow-x:auto;margin:0 0 16px;`,
    hr: 'border:0;border-top:1px solid #E5E5E5;margin:22px 0;',
    table: 'width:100%;border-collapse:collapse;margin:0 0 16px;font-size:14px;',
    th: 'border:1px solid #E0E0E0;background-color:#F5F5F5;color:#111111;padding:8px 10px;text-align:left;font-weight:700;',
    td: 'border:1px solid #E0E0E0;padding:8px 10px;color:#222222;',
  },
  'tech-slate': {
    id: 'tech-slate',
    name: '科技蓝调',
    tagline: '工程架构 · 开发者指南 · 数据评测首选',
    accentColor: '#1D5B9B',
    canvasBg: '#FFFFFF',
    wrapper: `font-family:${SANS_STACK};color:#263547;word-break:break-word;`,
    theme: {
      body: `font-family:${SANS_STACK};font-size:15px;line-height:1.75;letter-spacing:0.03em;margin:0 0 16px;color:#263547;`,
      heading: `font-family:${SANS_STACK};font-size:16.5px;line-height:1.45;font-weight:700;margin:24px 0 12px;padding:6px 12px;background-color:#EEF5FC;border-radius:7px;color:#1D5B9B;`,
      quote: `font-family:${SANS_STACK};margin:0 0 16px;padding:10px 14px;border-left:3px solid #2B6CB0;background-color:#F3F7FB;color:#2C4A6B;font-size:14px;line-height:1.75;border-radius:0 6px 6px 0;`,
      list: `font-family:${SANS_STACK};margin:0 0 8px;padding-left:20px;font-size:15px;line-height:1.75;color:#263547;`,
      image: 'max-width:100%;height:auto;display:block;margin:14px auto 6px;border-radius:8px;',
      caption: `font-family:${SANS_STACK};text-align:center;font-size:12.5px;line-height:1.5;color:#6E8299;margin:4px 0 16px;`,
    },
    h3: `font-family:${SANS_STACK};font-size:15px;line-height:1.5;font-weight:700;margin:18px 0 8px;color:#1D5B9B;`,
    strong: 'color:#1D5B9B;font-weight:700;',
    code: `font-family:${MONO_STACK};font-size:13px;background-color:#EAF2FA;color:#184E86;padding:2px 5px;border-radius:4px;`,
    pre: `font-family:${MONO_STACK};font-size:13px;line-height:1.6;background-color:#16212E;color:#E6EFF8;padding:14px;border-radius:8px;overflow-x:auto;margin:0 0 16px;`,
    hr: 'border:0;border-top:1px solid #D9E5F0;margin:22px 0;',
    table: 'width:100%;border-collapse:collapse;margin:0 0 16px;font-size:14px;',
    th: 'border:1px solid #D9E5F0;background-color:#EEF5FC;color:#1D5B9B;padding:8px 10px;text-align:left;font-weight:700;',
    td: 'border:1px solid #D9E5F0;padding:8px 10px;color:#263547;',
  },
}

export function articleTemplateFor(id: string | undefined): ArticleTemplateSpec {
  if (id !== undefined && id in ARTICLE_TEMPLATES) {
    return ARTICLE_TEMPLATES[id as ArticleTemplateId]
  }
  return ARTICLE_TEMPLATES['editorial-sage']
}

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
  list: 'margin:0 0 .6em;padding:0 0 0 1.4em;font-size:17px;line-height:1.75;color:#333;',
  image: 'max-width:100%;height:auto;display:block;margin:1.2em auto;',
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
  /**
   * When false, link marks are written as plain text. An account whose probe
   * showed that links do not survive uses this so the preview matches the send.
   */
  linksKept?: boolean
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
/** Keep allowlisted declarations. A token with no colon is returned unchanged. */
export function styleWithinTable(style: string): string {
  if (!style.includes(':')) return style
  const parts: string[] = []
  for (const part of style.split(';')) {
    const split = part.indexOf(':')
    if (split < 0) continue
    const property = part.slice(0, split).trim().toLowerCase()
    const value = part.slice(split + 1).trim()
    if (property.length === 0 || value.length === 0 || !STYLE_PROPERTIES.has(property)) continue
    parts.push(`${property}:${value}`)
  }
  return parts.length === 0 ? '' : `${parts.join(';')};`
}

function renderRuns(text: string, runs: readonly InlineRun[] | undefined, linksKept: boolean): string {
  if (runs === undefined || runs.length === 0) return escapeHtml(text)
  return runs.map(run => {
    const body = escapeHtml(run.text)
    if (run.kind === 'strong') return `<strong>${body}</strong>`
    if (run.kind === 'em') return `<em>${body}</em>`
    if (run.kind === 'link' && linksKept && isHttpUrl(run.href)) {
      return `<a href="${escapeHtml(run.href)}">${body}</a>`
    }
    return body
  }).join('')
}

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
    const listStyle = styleWithinTable(theme.list)
    return `<section style="${listStyle}">${escapeHtml(marker)} ${escapeHtml(body.trim())}</section>`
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
      ? `<p style="${styleWithinTable(theme.caption)}">${escapeHtml(caption)}</p>`
      : ''
  }
  const figure = `<img src="${escapeHtml(url)}" style="${styleWithinTable(theme.image)}" alt="${escapeHtml(caption)}">`
  return caption.length > 0
    ? `<figure style="margin:0">${figure}<figcaption style="${styleWithinTable(theme.caption)}">${escapeHtml(caption)}</figcaption></figure>`
    : `<figure style="margin:0">${figure}</figure>`
}

/**
 * Serialize a work's blocks into the official draft body.
 * Cover, source, and digest are fields on the draft request, not body content.
 */
export function serializeArticle(input: ArticleInput): Article {
  const theme = input.theme ?? DEFAULT_ARTICLE_THEME
  const linksKept = input.linksKept !== false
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
        if (text.length > 0) parts.push(`<h2 style="${styleWithinTable(theme.heading)}">${renderRuns(text, block.runs, linksKept)}</h2>`)
        break
      case 'quote':
        if (text.length > 0) parts.push(`<blockquote style="${styleWithinTable(theme.quote)}">${renderRuns(text, block.runs, linksKept)}</blockquote>`)
        break
      case 'list':
        parts.push(block.runs === undefined
          ? serializeList(block.text, theme)
          : `<section style="${styleWithinTable(theme.list)}">${renderRuns(block.text, block.runs, linksKept)}</section>`)
        break
      case 'image':
        parts.push(serializeImage(block, theme, input.imageUrl, input.allowRefFallback === true, warnings))
        break
      case 'paragraph':
      default:
        if (text.length > 0) parts.push(`<p style="${styleWithinTable(theme.body)}">${renderRuns(text, block.runs, linksKept)}</p>`)
        break
    }
  }

  const html = parts.filter(part => part.length > 0).join('')
  if (body.length === 0 && !input.blocks.some(block => ['heading', 'quote', 'list', 'image'].includes(block.kind) && block.text.trim().length > 0)) {
    warnings.push('empty-body')
  }

  return { title, digest, html, warnings }
}

const WECHAT_ALLOWED_TAGS = new Set<string>(ARTICLE_TAGS)
const WECHAT_DROP_SUBTREE = new Set<string>(['script', 'style', 'iframe', 'object', 'embed', 'svg', 'form', 'input', 'button', 'textarea', 'select', 'head', 'meta', 'link', 'title'])
const VOID_TAGS = new Set<string>(['br', 'hr', 'img'])

type Parse5Node = {
  nodeName: string
  value?: string
  attrs?: Array<{ name: string; value: string }>
  childNodes?: Parse5Node[]
}

function defaultStyleForTag(tag: string, tpl: ArticleTemplateSpec): string {
  switch (tag) {
    case 'p': return tpl.theme.body
    case 'h2': return tpl.theme.heading
    case 'h3': return tpl.h3
    case 'blockquote': return tpl.theme.quote
    case 'ul':
    case 'ol': return tpl.theme.list
    case 'li': return 'margin:0 0 6px;'
    case 'strong': return tpl.strong
    case 'img': return tpl.theme.image
    case 'figcaption': return tpl.theme.caption
    case 'figure': return 'margin:0 0 14px;'
    case 'code': return tpl.code
    case 'pre': return tpl.pre
    case 'hr': return tpl.hr
    case 'table': return tpl.table
    case 'th': return tpl.th
    case 'td': return tpl.td
    case 'a': return `color:${tpl.accentColor};text-decoration:underline;`
    default: return ''
  }
}

/** Strip CSS variables, fixed/absolute positioning, and dangerous values from inline style strings. */
function cleanInlineStyle(raw: string): string {
  const safe: string[] = []
  for (const part of raw.split(';')) {
    const colon = part.indexOf(':')
    if (colon < 0) continue
    const prop = part.slice(0, colon).trim().toLowerCase()
    const val = part.slice(colon + 1).trim()
    if (prop.length === 0 || val.length === 0) continue
    if (prop === 'position' || prop === 'z-index' || prop.startsWith('--')) continue
    if (/var\s*\(|expression\s*\(|javascript:|url\s*\(/i.test(val)) continue
    safe.push(`${prop}:${val}`)
  }
  return safe.length > 0 ? `${safe.join(';')};` : ''
}

export interface SanitizeWechatHtmlOptions {
  linksKept?: boolean
  /** Replace image `src` attributes (e.g. local asset path -> WeChat mmbiz URL). */
  resolveImgSrc?: (src: string) => string | undefined
  /** Wrap output in a root `<section>` carrying template font & base ink color. */
  wrapRoot?: boolean
}

/**
 * Normalize arbitrary HTML into 100% WeChat Draft Box-compatible inline-style HTML.
 * - Drops `<style>`, `<script>`, `<iframe>`, `class`, `id`, `on*`, `var(--*)`, `position:fixed`.
 * - Maps h1 -> h2 and h4..h6 -> h3 so hierarchy stays clean on mobile.
 * - Applies the chosen mobile reading template's inline CSS with absolute hex colors.
 */
export function sanitizeWechatHtml(
  rawHtml: string,
  templateId?: string,
  options: SanitizeWechatHtmlOptions = {},
): string {
  const tpl = articleTemplateFor(templateId)
  const linksKept = options.linksKept !== false
  const fragment = parseFragment(rawHtml) as unknown as Parse5Node

  function walk(node: Parse5Node): string {
    if (node.nodeName === '#text') {
      return escapeHtml(node.value ?? '')
    }
    if (node.nodeName === '#comment') return ''
    if (node.nodeName === '#document-fragment') {
      return (node.childNodes ?? []).map(walk).join('')
    }

    let tag = node.nodeName.toLowerCase()
    if (WECHAT_DROP_SUBTREE.has(tag)) return ''
    if (tag === 'h1') tag = 'h2'
    if (tag === 'h4' || tag === 'h5' || tag === 'h6') tag = 'h3'
    if (tag === 'b') tag = 'strong'
    if (tag === 'i') tag = 'em'
    if (tag === 'div' || tag === 'article' || tag === 'main') tag = 'section'

    const children = (node.childNodes ?? []).map(walk).join('')

    if (!WECHAT_ALLOWED_TAGS.has(tag)) {
      return children
    }

    const attrs = new Map((node.attrs ?? []).map(a => [a.name.toLowerCase(), a.value]))

    if (tag === 'a') {
      const href = (attrs.get('href') ?? '').trim()
      if (!linksKept || !isHttpUrl(href)) return children
      const style = defaultStyleForTag('a', tpl)
      return `<a href="${escapeHtml(href)}" style="${style}">${children}</a>`
    }

    if (tag === 'img') {
      const origSrc = (attrs.get('src') ?? '').trim()
      const resolved = options.resolveImgSrc ? options.resolveImgSrc(origSrc) : origSrc
      if (!resolved || /^javascript:/i.test(resolved)) return ''
      const alt = (attrs.get('alt') ?? '').trim()
      const style = defaultStyleForTag('img', tpl)
      return `<img src="${escapeHtml(resolved)}" alt="${escapeHtml(alt)}" style="${style}">`
    }

    if (VOID_TAGS.has(tag)) {
      const style = defaultStyleForTag(tag, tpl)
      return style.length > 0 ? `<${tag} style="${style}">` : `<${tag}>`
    }

    const tplStyle = defaultStyleForTag(tag, tpl)
    const userStyle = tag === 'span' ? cleanInlineStyle(attrs.get('style') ?? '') : ''
    const mergedStyle = tplStyle.length > 0 ? tplStyle : userStyle
    const styleAttr = mergedStyle.length > 0 ? ` style="${escapeHtml(mergedStyle)}"` : ''

    if (tag === 'section' && children.trim().length === 0) return ''
    return `<${tag}${styleAttr}>${children}</${tag}>`
  }

  const inner = walk(fragment).trim()
  if (inner.length === 0) return ''
  if (options.wrapRoot === false) return inner
  return `<section style="${escapeHtml(tpl.wrapper)}">${inner}</section>`
}

/** Extract clean plain text from WeChat HTML for word counting and digest generation. */
export function extractPlainTextFromHtml(html: string): string {
  return html
    .replaceAll(/<(script|style)[\s\S]*?<\/\1>/gi, '')
    .replaceAll(/<br\s*\/?>/gi, '\n')
    .replaceAll(/<\/(p|div|h[1-6]|li|blockquote|section|tr)>/gi, '\n')
    .replaceAll(/<[^>]+>/g, '')
    .replaceAll('&nbsp;', ' ')
    .replaceAll('&amp;', '&')
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>')
    .replaceAll('&quot;', '"')
    .replaceAll('&#39;', "'")
    .replaceAll(/\n{3,}/g, '\n\n')
    .trim()
}

/** Generate a compliant <=120 char digest from explicit digest or opening paragraph of HTML. */
export function extractDigestFromHtml(html: string, explicit?: string): string {
  const trimmed = (explicit ?? '').trim()
  if (trimmed.length > 0) return sliceChars(trimmed, ARTICLE_LIMITS.digest)
  const firstPara = /<p\b[^>]*>([\s\S]*?)<\/p>/i.exec(html)?.[1]
  const source = extractPlainTextFromHtml(firstPara ?? html).replaceAll(/\s+/g, ' ').trim()
  return sliceChars(source, ARTICLE_LIMITS.digestFromBody)
}

/**
 * Produce canonical WeChat-compatible inline HTML for any `wx` article work:
 * prefers `work.articleHtml` when present, and falls back smoothly to serializing legacy `work.blocks`.
 */
export function workToWechatHtml(
  work: Work,
  templateId?: string,
  options: SanitizeWechatHtmlOptions = {},
): string {
  const tplId = templateId ?? work.articleThemeId ?? 'editorial-sage'
  if (typeof work.articleHtml === 'string' && work.articleHtml.trim().length > 0) {
    return sanitizeWechatHtml(work.articleHtml, tplId, options)
  }
  const tpl = articleTemplateFor(tplId)
  const serialized = serializeArticle({
    blocks: work.blocks,
    theme: tpl.theme,
    linksKept: options.linksKept !== false,
    allowRefFallback: options.resolveImgSrc === undefined,
  })
  if (serialized.html.trim().length === 0) return ''
  return sanitizeWechatHtml(serialized.html, tplId, options)
}
