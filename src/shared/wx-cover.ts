/**
 * Standalone WeChat Official Account article cover image generator & crop calculator,
 * aligned with the `wechat-mp-writer` dual-composite cover specification:
 *   Top    `900 × 383` (exact 2.35:1 — message list / Top Stories / account profile)
 *   Bottom `900 × 900` (exact 1:1   — forward share card)
 *   Total  `900 × 1283` stacked PNG so both WeChat cover zones crop cleanly from one image.
 *
 * Pure module: no filesystem, no network.
 */

import { articleTemplateFor, escapeHtml, extractPlainTextFromHtml, sliceChars, type ArticleTemplateId } from './article.js'

/** Stacked dual-aspect composite cover dimensions (matches `compose_cover.py`). */
export const WX_COVER_WIDE_WIDTH = 900
export const WX_COVER_WIDE_HEIGHT = 383
export const WX_COVER_SQUARE_SIZE = 900
export const WX_COVER_WIDTH = WX_COVER_WIDE_WIDTH
export const WX_COVER_HEIGHT = WX_COVER_WIDE_HEIGHT + WX_COVER_SQUARE_SIZE // 1283

/** User-facing digest editor cap (WeChat draft API safely trims to 120 chars on send). */
export const WX_DIGEST_EDITOR_MAX = 200
/** Safe WeChat draft/add & draft/update API digest cap (avoids errcode 45004). */
export const WX_DIGEST_API_MAX = 120

export interface WechatCoverCrops {
  /** Normalized `X1_Y1_X2_Y2` crop coordinates for 2.35:1 headline banner. */
  picCrop235_1: string
  /** Normalized `X1_Y1_X2_Y2` crop coordinates for 1:1 square share card. */
  picCrop1_1: string
}

function fmtCoord(value: number): string {
  const clamped = Math.max(0, Math.min(1, value))
  const fixed = clamped.toFixed(6).replace(/\.?0+$/, '')
  return fixed.length === 0 ? '0' : fixed
}

function centeredCropForRatio(width: number, height: number, targetRatio: number): string {
  const w = width > 0 ? width : WX_COVER_WIDTH
  const h = height > 0 ? height : WX_COVER_HEIGHT
  const currentRatio = w / h
  let x1 = 0
  let y1 = 0
  let x2 = 1
  let y2 = 1
  if (Math.abs(currentRatio - targetRatio) < 0.0005) {
    return '0_0_1_1'
  }
  if (currentRatio > targetRatio) {
    const cropWidthFrac = (h * targetRatio) / w
    x1 = (1 - cropWidthFrac) / 2
    x2 = 1 - x1
  } else {
    const cropHeightFrac = (w / targetRatio) / h
    y1 = (1 - cropHeightFrac) / 2
    y2 = 1 - y1
  }
  return `${fmtCoord(x1)}_${fmtCoord(y1)}_${fmtCoord(x2)}_${fmtCoord(y2)}`
}

/** Whether `(width, height)` matches the stacked `上 2.35:1 + 下 1:1` composite cover geometry (`900×1283`). */
export function isStackedCoverDimensions(width: number, height: number): boolean {
  if (width <= 0 || height <= 0 || height <= width) return false
  const expectedHOverW = WX_COVER_HEIGHT / WX_COVER_WIDTH // ~1.425556
  return Math.abs((height / width) - expectedHOverW) <= 0.04
}

/** Whether stored crop metadata corresponds to a stacked dual-composite cover (top 2.35:1 + bottom 1:1). */
export function isStackedDualCover(crop?: { ratio235?: string; ratio11?: string }): boolean {
  const r235 = crop?.ratio235?.trim() ?? ''
  const r11 = crop?.ratio11?.trim() ?? ''
  return r235.startsWith('0_0_1_') && r235 !== '0_0_1_1' && r11.endsWith('_1_1') && r11 !== '0_0_1_1'
}

/**
 * Compute WeChat Official Account `pic_crop_235_1` (横图) and `pic_crop_1_1` (方图)
 * normalized coordinates (`X1_Y1_X2_Y2`, max 6 decimal places) for any image size.
 *
 * For stacked dual-composite covers (`900×1283`: top 2.35:1 + bottom 1:1), maps
 * `pic_crop_235_1` to the top band (`0_0_1_0.298519`) and `pic_crop_1_1` to the
 * bottom square (`0_0.298519_1_1`).
 */
export function computeCoverCrops(width: number, height: number): WechatCoverCrops {
  if (isStackedCoverDimensions(width, height)) {
    const splitY = fmtCoord(1 - width / height)
    return {
      picCrop235_1: `0_0_1_${splitY}`,
      picCrop1_1: `0_${splitY}_1_1`,
    }
  }
  return {
    picCrop235_1: centeredCropForRatio(width, height, 2.35),
    picCrop1_1: centeredCropForRatio(width, height, 1),
  }
}

interface CoverPalette {
  bg1: string
  bg2: string
  bg3: string
  glow: string
  badgeBg: string
  badgeInk: string
  ink: string
  subInk: string
  rule: string
}

const COVER_PALETTES: Record<ArticleTemplateId, CoverPalette> = {
  'editorial-sage': {
    bg1: '#0c4536',
    bg2: '#156d55',
    bg3: '#269473',
    glow: '#88e3bf',
    badgeBg: 'rgba(255,255,255,0.16)',
    badgeInk: '#e6faf1',
    ink: '#ffffff',
    subInk: '#d2f0e3',
    rule: 'rgba(255,255,255,0.22)',
  },
  'warm-paper': {
    bg1: '#59361a',
    bg2: '#8a552b',
    bg3: '#b97f4c',
    glow: '#f4d3a4',
    badgeBg: 'rgba(255,255,255,0.16)',
    badgeInk: '#fcf2e3',
    ink: '#ffffff',
    subInk: '#f3dfc6',
    rule: 'rgba(255,255,255,0.24)',
  },
  'minimalist-ink': {
    bg1: '#151716',
    bg2: '#292e2c',
    bg3: '#454c49',
    glow: '#b8c4bf',
    badgeBg: 'rgba(255,255,255,0.14)',
    badgeInk: '#eef2f0',
    ink: '#ffffff',
    subInk: '#cfd8d4',
    rule: 'rgba(255,255,255,0.2)',
  },
  'tech-slate': {
    bg1: '#102e52',
    bg2: '#1b4f87',
    bg3: '#3477bd',
    glow: '#8fc5f8',
    badgeBg: 'rgba(255,255,255,0.16)',
    badgeInk: '#e8f3fe',
    ink: '#ffffff',
    subInk: '#cfe4fa',
    rule: 'rgba(255,255,255,0.22)',
  },
}

function wrapCoverLines(text: string, maxUnits: number, maxLines: number): string[] {
  const clean = text.replaceAll(/\s+/g, ' ').trim()
  if (clean.length === 0) return []
  const lines: string[] = []
  let current = ''
  let units = 0
  for (const ch of clean) {
    const w = ch.charCodeAt(0) > 127 ? 1 : 0.56
    if (units + w > maxUnits && current.length > 0) {
      lines.push(current)
      if (lines.length >= maxLines) return lines
      current = ch === ' ' ? '' : ch
      units = ch === ' ' ? 0 : w
    } else {
      current += ch
      units += w
    }
  }
  if (current.length > 0 && lines.length < maxLines) lines.push(current)
  return lines
}

export interface RenderArticleCoverInput {
  title: string
  subtitle?: string
  author?: string
  templateId?: string
}

/**
 * Generate a stacked `900 × 1283` dual-aspect SVG cover image aligned with
 * `skills/wechat-mp-writer/scripts/compose_cover.py`:
 *   - Top    `900 × 383` (exact 2.35:1): message list / Top Stories / account profile banner
 *   - Bottom `900 × 900` (exact 1:1):   forward share card
 * Both zones are clipped cleanly and designed independently for their aspect ratio.
 */
export function renderArticleCoverSvg(input: RenderArticleCoverInput): string {
  const tpl = articleTemplateFor(input.templateId)
  const p = COVER_PALETTES[tpl.id]
  const font = 'PingFang SC, Hiragino Sans GB, Microsoft YaHei, Noto Sans CJK SC, sans-serif'

  const rawTitle = input.title.trim() || '公众号原创深度好文'
  const subtitle = (input.subtitle ?? '').trim()
  const badge = (input.author ?? '').trim() || tpl.name

  // --- Top panel: 900 × 383 (2.35:1 landscape banner) ---
  const wideTitleLines = wrapCoverLines(rawTitle, 14.5, 2)
  const wideSubLines = wrapCoverLines(subtitle, 24, 2)
  const wideTitleSize = wideTitleLines.length >= 2 ? 42 : 46
  const wideTitleLh = Math.round(wideTitleSize * 1.32)
  const wideSubLh = 30
  const wideBadgeH = 38
  const wideContentH =
    wideBadgeH + 20
    + wideTitleLines.length * wideTitleLh
    + (wideSubLines.length > 0 ? 14 + wideSubLines.length * wideSubLh : 0)
  let wideY = Math.max(40, Math.round((WX_COVER_WIDE_HEIGHT - wideContentH) / 2))

  const wideBadgeW = Math.min(280, Math.max(116, [...badge].length * 20 + 42))
  const wideBadgeY = wideY
  wideY += wideBadgeH + 20

  const wideTitleSvg = wideTitleLines
    .map((line, i) =>
      `<text x="84" y="${wideY + wideTitleSize * 0.82 + i * wideTitleLh}" font-size="${wideTitleSize}" font-weight="700" fill="${p.ink}" font-family="${font}">${escapeHtml(line)}</text>`,
    )
    .join('\n')
  const wideSubStartY = wideY + wideTitleLines.length * wideTitleLh + 14
  const wideSubSvg = wideSubLines
    .map((line, i) =>
      `<text x="84" y="${wideSubStartY + 20 + i * wideSubLh}" font-size="21" fill="${p.subInk}" font-family="${font}">${escapeHtml(line)}</text>`,
    )
    .join('\n')

  // --- Bottom panel: 900 × 900 (1:1 forward card, y offset = 383) ---
  const sqTop = WX_COVER_WIDE_HEIGHT
  const sqTitleLines = wrapCoverLines(rawTitle, 10.5, 3)
  const sqSubLines = wrapCoverLines(subtitle, 19, 3)
  const sqTitleSize = sqTitleLines.length >= 3 ? 52 : sqTitleLines.length === 2 ? 58 : 64
  const sqTitleLh = Math.round(sqTitleSize * 1.35)
  const sqSubLh = 40
  const sqBadgeH = 44
  const sqContentH =
    sqBadgeH + 34
    + sqTitleLines.length * sqTitleLh
    + (sqSubLines.length > 0 ? 28 + sqSubLines.length * sqSubLh : 0)
  let sqY = sqTop + Math.max(132, Math.round((WX_COVER_SQUARE_SIZE - 120 - sqContentH) / 2))

  const sqBadgeW = Math.min(340, Math.max(140, [...badge].length * 24 + 52))
  const sqBadgeX = (WX_COVER_SQUARE_SIZE - sqBadgeW) / 2
  const sqBadgeY = sqY
  sqY += sqBadgeH + 34

  const sqTitleSvg = sqTitleLines
    .map((line, i) =>
      `<text x="450" y="${sqY + sqTitleSize * 0.84 + i * sqTitleLh}" text-anchor="middle" font-size="${sqTitleSize}" font-weight="700" fill="${p.ink}" font-family="${font}">${escapeHtml(line)}</text>`,
    )
    .join('\n')
  const sqSubStartY = sqY + sqTitleLines.length * sqTitleLh + 28
  const sqSubSvg = sqSubLines
    .map((line, i) =>
      `<text x="450" y="${sqSubStartY + 24 + i * sqSubLh}" text-anchor="middle" font-size="26" fill="${p.subInk}" font-family="${font}">${escapeHtml(line)}</text>`,
    )
    .join('\n')

  // Decorative dot matrix for 1:1 square bottom-right corner
  const dots: string[] = []
  for (let gx = 710; gx <= 810; gx += 25) {
    for (let gy = sqTop + 710; gy <= sqTop + 810; gy += 25) {
      dots.push(`<circle cx="${gx}" cy="${gy}" r="3" fill="${p.ink}" opacity="0.18"/>`)
    }
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${WX_COVER_WIDTH}" height="${WX_COVER_HEIGHT}" viewBox="0 0 ${WX_COVER_WIDTH} ${WX_COVER_HEIGHT}">
  <defs>
    <linearGradient id="coverBgWide" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${p.bg1}"/>
      <stop offset="58%" stop-color="${p.bg2}"/>
      <stop offset="100%" stop-color="${p.bg3}"/>
    </linearGradient>
    <linearGradient id="coverBgSquare" x1="0" y1="0" x2="0.6" y2="1">
      <stop offset="0%" stop-color="${p.bg1}"/>
      <stop offset="52%" stop-color="${p.bg2}"/>
      <stop offset="100%" stop-color="${p.bg3}"/>
    </linearGradient>
    <radialGradient id="coverGlowWide" cx="78%" cy="32%" r="48%">
      <stop offset="0%" stop-color="${p.glow}" stop-opacity="0.24"/>
      <stop offset="100%" stop-color="${p.glow}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="coverGlowSquare" cx="50%" cy="38%" r="55%">
      <stop offset="0%" stop-color="${p.glow}" stop-opacity="0.22"/>
      <stop offset="100%" stop-color="${p.glow}" stop-opacity="0"/>
    </radialGradient>
    <clipPath id="clipWide"><rect x="0" y="0" width="${WX_COVER_WIDE_WIDTH}" height="${WX_COVER_WIDE_HEIGHT}"/></clipPath>
    <clipPath id="clipSquare"><rect x="0" y="${sqTop}" width="${WX_COVER_SQUARE_SIZE}" height="${WX_COVER_SQUARE_SIZE}"/></clipPath>
  </defs>

  <!-- Top 2.35:1 Banner (900 x 383) -->
  <g clip-path="url(#clipWide)">
    <rect x="0" y="0" width="${WX_COVER_WIDE_WIDTH}" height="${WX_COVER_WIDE_HEIGHT}" fill="url(#coverBgWide)"/>
    <rect x="0" y="0" width="${WX_COVER_WIDE_WIDTH}" height="${WX_COVER_WIDE_HEIGHT}" fill="url(#coverGlowWide)"/>
    <circle cx="810" cy="60" r="190" fill="none" stroke="${p.rule}" stroke-width="1.5"/>
    <circle cx="810" cy="60" r="120" fill="none" stroke="${p.rule}" stroke-width="1"/>
    <circle cx="84" cy="360" r="140" fill="none" stroke="${p.rule}" stroke-width="1"/>
    <rect x="52" y="46" width="6" height="${WX_COVER_WIDE_HEIGHT - 92}" rx="3" fill="${p.glow}" opacity="0.82"/>
    <rect x="84" y="${wideBadgeY}" width="${wideBadgeW}" height="${wideBadgeH}" rx="19" fill="${p.badgeBg}"/>
    <text x="${84 + wideBadgeW / 2}" y="${wideBadgeY + 25}" text-anchor="middle" font-size="18" font-weight="600" fill="${p.badgeInk}" font-family="${font}">${escapeHtml(badge)}</text>
    ${wideTitleSvg}
    ${wideSubSvg}
  </g>

  <!-- Bottom 1:1 Square Card (900 x 900) -->
  <g clip-path="url(#clipSquare)">
    <rect x="0" y="${sqTop}" width="${WX_COVER_SQUARE_SIZE}" height="${WX_COVER_SQUARE_SIZE}" fill="url(#coverBgSquare)"/>
    <rect x="0" y="${sqTop}" width="${WX_COVER_SQUARE_SIZE}" height="${WX_COVER_SQUARE_SIZE}" fill="url(#coverGlowSquare)"/>
    <circle cx="780" cy="${sqTop + 120}" r="220" fill="none" stroke="${p.rule}" stroke-width="1.5"/>
    <circle cx="110" cy="${sqTop + 760}" r="210" fill="none" stroke="${p.rule}" stroke-width="1.5"/>
    <rect x="52" y="${sqTop + 52}" width="${WX_COVER_SQUARE_SIZE - 104}" height="${WX_COVER_SQUARE_SIZE - 104}" rx="28" fill="none" stroke="${p.rule}" stroke-width="1.8"/>
    <rect x="410" y="${sqTop + 98}" width="80" height="6" rx="3" fill="${p.glow}" opacity="0.85"/>
    ${dots.join('\n    ')}
    <rect x="${sqBadgeX}" y="${sqBadgeY}" width="${sqBadgeW}" height="${sqBadgeH}" rx="22" fill="${p.badgeBg}"/>
    <text x="450" y="${sqBadgeY + 29}" text-anchor="middle" font-size="21" font-weight="600" fill="${p.badgeInk}" font-family="${font}">${escapeHtml(badge)}</text>
    ${sqTitleSvg}
    ${sqSubSvg}
    <line x1="250" y1="${sqTop + 786}" x2="650" y2="${sqTop + 786}" stroke="${p.rule}" stroke-width="1"/>
    <text x="450" y="${sqTop + 826}" text-anchor="middle" font-size="20" fill="${p.subInk}" opacity="0.86" font-family="${font}">公众号原创 · 深度阅读</text>
  </g>
</svg>`
}

/**
 * Automatically generate a clean, readable summary (digest) from an article's HTML body.
 * Prefers ending on a complete sentence boundary within `maxChars` (default 115, strictly <= 120 and <= 200).
 */
export function generateArticleDigest(title: string, html: string, maxChars = 115): string {
  const limit = Math.max(20, Math.min(WX_DIGEST_EDITOR_MAX, maxChars))
  const paras: string[] = []
  const re = /<p\b[^>]*>([\s\S]*?)<\/p>/gi
  let m: RegExpExecArray | null
  while ((m = re.exec(html)) !== null) {
    const clean = extractPlainTextFromHtml(m[1] ?? '').replaceAll(/\s+/g, ' ').trim()
    if (clean.length > 0) paras.push(clean)
  }
  const fallback = extractPlainTextFromHtml(html).replaceAll(/\s+/g, ' ').trim()
  const pool = paras.length > 0 ? paras.join(' ') : fallback
  const base = pool.length > 0 ? pool : title.trim()
  if (base.length === 0) return ''

  const chars = [...base]
  if (chars.length <= limit) return base

  const candidate = chars.slice(0, limit).join('')
  // Prefer snapping back to the last natural sentence delimiter if it retains at least 55% of the budget.
  const minKeep = Math.floor(limit * 0.55)
  const stops = ['。', '！', '？', '；', '.', '!', '?']
  let bestCut = -1
  for (let i = [...candidate].length - 1; i >= minKeep; i--) {
    if (stops.includes([...candidate][i]!)) {
      bestCut = i + 1
      break
    }
  }
  if (bestCut > 0) return [...candidate].slice(0, bestCut).join('')
  return `${sliceChars(candidate, limit - 1)}…`
}
