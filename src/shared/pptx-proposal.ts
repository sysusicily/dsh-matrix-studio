/**
 * Closed-schema proposal types and validator for `matrix_studio_edit_pptx`.
 *
 * The model never authors raw DrawingML/PresentationML XML or shell scripts.
 * Every PowerPoint mutation arrives as structured JSON validated here before
 * touching the `.pptx` package DOM.
 */
import { BLOCK_BYTES, fits, isDocId, isRevision } from './doc.js'

export type PptxTheme = 'business' | 'dark' | 'warm' | 'minimal'
export type PptxSlideLayout = 'title' | 'section' | 'bullets' | 'twoColumn' | 'table' | 'imageText' | 'kpi' | 'blank'
export type PptxAlign = 'left' | 'center' | 'right' | 'justify'

export interface PptxKpiInput {
  value: string
  label: string
  note?: string
}

export interface PptxSlideInput {
  layout?: PptxSlideLayout
  title?: string
  subtitle?: string
  bullets?: string[]
  body?: string
  leftTitle?: string
  leftBullets?: string[]
  rightTitle?: string
  rightBullets?: string[]
  headers?: string[]
  rows?: string[][]
  kpis?: PptxKpiInput[]
  imageSrc?: string
  imageAlt?: string
  background?: string
  notes?: string
}

export interface PptxStyleFields {
  align?: PptxAlign
  bold?: boolean
  italic?: boolean
  underline?: boolean
  color?: string
  background?: string
  highlight?: string
  fontSize?: number
}

export interface PptxReplaceEdit extends PptxStyleFields {
  target?: number
  text?: string
  cells?: string[]
  imageSrc?: string
  alt?: string
}

export interface PptxStyleEdit extends PptxStyleFields {
  target?: number
  targets?: number[]
  blockId?: string
  rowIndex?: number
  slideNumber?: number
}

export type PptxProposal =
  | { mode: 'deck'; requestId?: string; baseDocRevision?: number; theme?: PptxTheme; slides: PptxSlideInput[] }
  | { mode: 'add_slide'; requestId?: string; position: 'before' | 'after' | 'end'; slideNumber?: number; theme?: PptxTheme; slides: PptxSlideInput[] }
  | { mode: 'duplicate_slide'; requestId?: string; slideNumber: number; position?: 'after' | 'end' }
  | { mode: 'delete_slide'; requestId?: string; slideNumbers: number[] }
  | { mode: 'reorder_slides'; requestId?: string; order?: number[]; from?: number; to?: number }
  | { mode: 'update_slide'; requestId?: string; slideNumber: number; background?: string; notes?: string; slide?: PptxSlideInput; theme?: PptxTheme }
  | { mode: 'replace'; requestId?: string; edits: PptxReplaceEdit[] }
  | ({
    mode: 'style'
    requestId?: string
    target?: number
    targets?: number[]
    edits?: PptxStyleEdit[]
    blockId?: string
    rowIndex?: number
    slideNumber?: number
  } & PptxStyleFields)

const THEMES = new Set<PptxTheme>(['business', 'dark', 'warm', 'minimal'])
const LAYOUTS = new Set<PptxSlideLayout>(['title', 'section', 'bullets', 'twoColumn', 'table', 'imageText', 'kpi', 'blank'])
const ALIGNS = new Set<PptxAlign>(['left', 'center', 'right', 'justify'])
const HEX_COLOR = /^#?(?:[0-9a-fA-F]{6}|[0-9a-fA-F]{3})$/

const NAMED_COLORS: Record<string, string> = {
  yellow: 'FFF2CC', lightyellow: 'FFF2CC', 'light-yellow': 'FFF2CC', gold: 'FFF2CC',
  黄色: 'FFF2CC', 浅黄: 'FFF2CC', 淡黄: 'FFF2CC', 标黄: 'FFF2CC', 浅黄色: 'FFF2CC', 淡黄色: 'FFF2CC',
  green: 'E2EFDA', lightgreen: 'E2EFDA', 绿色: 'E2EFDA', 浅绿: 'E2EFDA', 浅绿色: 'E2EFDA',
  blue: 'DDEBF7', lightblue: 'DDEBF7', 蓝色: 'DDEBF7', 浅蓝: 'DDEBF7', 浅蓝色: 'DDEBF7',
  darkblue: '1B365D', 深蓝: '1B365D', 深蓝色: '1B365D',
  red: 'FCE4D6', lightred: 'FCE4D6', 红色: 'FCE4D6', 浅红: 'FCE4D6', 浅红色: 'FCE4D6',
  orange: 'FCE4D6', 橙色: 'FCE4D6', 浅橙: 'FCE4D6',
  gray: 'EDEDED', grey: 'EDEDED', lightgray: 'EDEDED', 灰色: 'EDEDED', 浅灰: 'EDEDED',
  pink: 'F8CBAD', 粉色: 'F8CBAD', 浅粉: 'F8CBAD',
  cyan: 'D9E1F2', 青色: 'D9E1F2', 浅青: 'D9E1F2',
  white: 'FFFFFF', 白色: 'FFFFFF',
  black: '1F2933', 黑色: '1F2933',
}

const NAMED_TEXT_COLORS: Record<string, string> = {
  ...NAMED_COLORS,
  yellow: 'D97706', 黄色: 'D97706',
  green: '15803D', 绿色: '15803D',
  blue: '1D4ED8', 蓝色: '1D4ED8',
  red: 'DC2626', 红色: 'DC2626',
  orange: 'EA580C', 橙色: 'EA580C',
  gray: '64748B', grey: '64748B', 灰色: '64748B',
  white: 'FFFFFF', 白色: 'FFFFFF',
  black: '111827', 黑色: '111827',
}

function isValidStr(value: unknown, maxBytes = BLOCK_BYTES): value is string {
  return typeof value === 'string' && fits(value, maxBytes) && !/[\0\p{Cs}]/u.test(value)
}

function normalizeHex(raw: string): string {
  const clean = raw.startsWith('#') ? raw.slice(1).toUpperCase() : raw.toUpperCase()
  if (clean.length === 3) return `${clean[0]}${clean[0]}${clean[1]}${clean[1]}${clean[2]}${clean[2]}`
  return clean
}

function parseColor(raw: unknown, namedMap: Record<string, string>, label: string): { ok: true; hex: string } | { ok: false; reason: string } {
  if (typeof raw !== 'string') {
    return { ok: false, reason: `${label} 必须是 6 位十六进制颜色或常见色名（如 "FFF2CC" / "yellow" / "黄色"）。` }
  }
  const trimmed = raw.trim()
  const mapped = namedMap[trimmed.toLowerCase()] ?? namedMap[trimmed]
  if (mapped) return { ok: true, hex: mapped }
  if (HEX_COLOR.test(trimmed)) return { ok: true, hex: normalizeHex(trimmed) }
  return { ok: false, reason: `${label} 必须是 6 位十六进制颜色或常见色名（如 "FFF2CC" / "yellow" / "黄色"）。` }
}

function parseStringArray(raw: unknown, label: string, maxLen: number): { ok: true; items: string[] } | { ok: false; reason: string } {
  if (!Array.isArray(raw) || raw.length > maxLen) {
    return { ok: false, reason: `${label} 必须是长度不超过 ${maxLen} 的字符串数组。` }
  }
  const out: string[] = []
  for (let i = 0; i < raw.length; i++) {
    if (!isValidStr(raw[i], 8192)) return { ok: false, reason: `${label}[${i}] 必须是合法字符串。` }
    out.push(raw[i] as string)
  }
  return { ok: true, items: out }
}

function parseSlideInput(raw: unknown, label: string): { ok: true; slide: PptxSlideInput } | { ok: false; reason: string } {
  if (raw === null || typeof raw !== 'object' || Array.isArray(raw)) {
    return { ok: false, reason: `${label} 必须是 JSON 对象。` }
  }
  const obj = raw as Record<string, unknown>
  const allowed = new Set([
    'layout', 'title', 'subtitle', 'bullets', 'body',
    'leftTitle', 'leftBullets', 'rightTitle', 'rightBullets',
    'headers', 'rows', 'kpis', 'imageSrc', 'imageAlt', 'background', 'notes',
  ])
  const extra = Object.keys(obj).filter(k => !allowed.has(k))
  if (extra.length > 0) return { ok: false, reason: `${label} 包含不支持的字段：${extra.join(', ')}。` }
  const slide: PptxSlideInput = {}
  if (obj.layout !== undefined) {
    if (typeof obj.layout !== 'string' || !LAYOUTS.has(obj.layout as PptxSlideLayout)) {
      return { ok: false, reason: `${label}.layout 仅支持 title / section / bullets / twoColumn / table / imageText / kpi / blank。` }
    }
    slide.layout = obj.layout as PptxSlideLayout
  }
  for (const field of ['title', 'subtitle', 'body', 'leftTitle', 'rightTitle', 'imageAlt', 'notes'] as const) {
    if (obj[field] !== undefined) {
      if (!isValidStr(obj[field], 8192)) return { ok: false, reason: `${label}.${field} 必须是合法字符串。` }
      slide[field] = obj[field] as string
    }
  }
  for (const field of ['bullets', 'leftBullets', 'rightBullets'] as const) {
    if (obj[field] !== undefined) {
      const parsed = parseStringArray(obj[field], `${label}.${field}`, 40)
      if (!parsed.ok) return parsed
      slide[field] = parsed.items
    }
  }
  if (obj.headers !== undefined) {
    const parsed = parseStringArray(obj.headers, `${label}.headers`, 20)
    if (!parsed.ok) return parsed
    if (parsed.items.length === 0) return { ok: false, reason: `${label}.headers 不能为空。` }
    slide.headers = parsed.items
  }
  if (obj.rows !== undefined) {
    if (!Array.isArray(obj.rows) || obj.rows.length > 50) {
      return { ok: false, reason: `${label}.rows 必须是最多 50 行的二维字符串数组。` }
    }
    const expectedCols = slide.headers?.length ?? (Array.isArray(obj.rows[0]) ? obj.rows[0].length : 0)
    if (obj.rows.length > 0 && (expectedCols <= 0 || expectedCols > 20)) {
      return { ok: false, reason: `${label}.rows 列数必须在 1~20 之间。` }
    }
    const rows: string[][] = []
    for (let r = 0; r < obj.rows.length; r++) {
      const parsedRow = parseStringArray(obj.rows[r], `${label}.rows[${r}]`, 20)
      if (!parsedRow.ok) return parsedRow
      if (parsedRow.items.length !== expectedCols) {
        return { ok: false, reason: `${label}.rows[${r}] 列数必须与表头/首行一致（期望 ${expectedCols} 列）。` }
      }
      rows.push(parsedRow.items)
    }
    slide.rows = rows
  }
  if (obj.kpis !== undefined) {
    if (!Array.isArray(obj.kpis) || obj.kpis.length === 0 || obj.kpis.length > 6) {
      return { ok: false, reason: `${label}.kpis 必须是 1~6 项指标数组。` }
    }
    const kpis: PptxKpiInput[] = []
    for (let i = 0; i < obj.kpis.length; i++) {
      const item = obj.kpis[i]
      if (item === null || typeof item !== 'object' || Array.isArray(item)) {
        return { ok: false, reason: `${label}.kpis[${i}] 必须是对象。` }
      }
      const k = item as Record<string, unknown>
      const kExtra = Object.keys(k).filter(key => key !== 'value' && key !== 'label' && key !== 'note')
      if (kExtra.length > 0) return { ok: false, reason: `${label}.kpis[${i}] 包含不支持的字段：${kExtra.join(', ')}。` }
      if (!isValidStr(k.value, 256) || !isValidStr(k.label, 512)) {
        return { ok: false, reason: `${label}.kpis[${i}] 必须包含有效 value 与 label 字符串。` }
      }
      if (k.note !== undefined && !isValidStr(k.note, 512)) {
        return { ok: false, reason: `${label}.kpis[${i}].note 必须是合法字符串。` }
      }
      kpis.push({
        value: k.value,
        label: k.label,
        ...(k.note !== undefined ? { note: k.note as string } : {}),
      })
    }
    slide.kpis = kpis
  }
  if (obj.imageSrc !== undefined) {
    if (typeof obj.imageSrc !== 'string' || !obj.imageSrc.trim() || obj.imageSrc.length > 12 * 1024 * 1024 || /[\0\p{Cs}]/u.test(obj.imageSrc)) {
      return { ok: false, reason: `${label}.imageSrc 必须是本地绝对路径或 data:image/*。` }
    }
    slide.imageSrc = obj.imageSrc.trim()
  }
  if (obj.background !== undefined) {
    const parsedColor = parseColor(obj.background, NAMED_COLORS, `${label}.background`)
    if (!parsedColor.ok) return parsedColor
    slide.background = parsedColor.hex
  }
  return { ok: true, slide }
}

function parseSlidesArray(raw: unknown, label: string, max = 60): { ok: true; slides: PptxSlideInput[] } | { ok: false; reason: string } {
  if (!Array.isArray(raw) || raw.length === 0 || raw.length > max) {
    return { ok: false, reason: `${label} 必须是包含 1~${max} 页幻灯片的数组。` }
  }
  const slides: PptxSlideInput[] = []
  for (let i = 0; i < raw.length; i++) {
    const parsed = parseSlideInput(raw[i], `${label}[${i}]`)
    if (!parsed.ok) return parsed
    slides.push(parsed.slide)
  }
  return { ok: true, slides }
}

const PPTX_STYLE_KEYS = ['align', 'bold', 'italic', 'underline', 'color', 'background', 'highlight', 'fontSize'] as const

function parsePptxStyleFields(
  obj: Record<string, unknown>,
  label: string,
): { ok: true; style: PptxStyleFields; hasStyle: boolean } | { ok: false; reason: string } {
  const out: PptxStyleFields = {}
  if (obj.align !== undefined) {
    if (typeof obj.align !== 'string' || !ALIGNS.has(obj.align as PptxAlign)) {
      return { ok: false, reason: `${label} 的 align 仅支持 left / center / right / justify。` }
    }
    out.align = obj.align as PptxAlign
  }
  for (const flag of ['bold', 'italic', 'underline'] as const) {
    if (obj[flag] !== undefined) {
      if (typeof obj[flag] !== 'boolean') return { ok: false, reason: `${label} 的 ${flag} 必须是布尔值。` }
      out[flag] = obj[flag]
    }
  }
  if (obj.color !== undefined) {
    const parsed = parseColor(obj.color, NAMED_TEXT_COLORS, `${label}.color`)
    if (!parsed.ok) return parsed
    out.color = parsed.hex
  }
  if (obj.background !== undefined) {
    const parsed = parseColor(obj.background, NAMED_COLORS, `${label}.background`)
    if (!parsed.ok) return parsed
    out.background = parsed.hex
  }
  if (obj.highlight !== undefined) {
    const parsed = parseColor(obj.highlight, NAMED_COLORS, `${label}.highlight`)
    if (!parsed.ok) return parsed
    out.highlight = parsed.hex
  }
  if (obj.fontSize !== undefined) {
    if (typeof obj.fontSize !== 'number' || !Number.isFinite(obj.fontSize) || obj.fontSize < 6 || obj.fontSize > 120) {
      return { ok: false, reason: `${label} 的 fontSize 必须是 6~120 之间的磅值数字。` }
    }
    out.fontSize = obj.fontSize
  }
  const hasStyle = out.align !== undefined || out.bold !== undefined || out.italic !== undefined
    || out.underline !== undefined || out.color !== undefined || out.background !== undefined
    || out.highlight !== undefined || out.fontSize !== undefined
  return { ok: true, style: out, hasStyle }
}

function parseTargetArray(raw: unknown, label: string): { ok: true; targets: number[] } | { ok: false; reason: string } {
  if (!Array.isArray(raw) || raw.length === 0 || raw.length > 50) {
    return { ok: false, reason: `${label} 必须是包含 1~50 个正整数序号的数组。` }
  }
  const targets: number[] = []
  const seen = new Set<number>()
  for (let i = 0; i < raw.length; i++) {
    if (!isRevision(raw[i])) return { ok: false, reason: `${label}[${i}] 必须是正整数。` }
    const n = raw[i] as number
    if (!seen.has(n)) {
      seen.add(n)
      targets.push(n)
    }
  }
  return { ok: true, targets }
}

function parseStyleItem(raw: unknown, label: string): { ok: true; edit: PptxStyleEdit } | { ok: false; reason: string } {
  if (raw === null || typeof raw !== 'object' || Array.isArray(raw)) {
    return { ok: false, reason: `${label} 必须是 JSON 对象。` }
  }
  const obj = raw as Record<string, unknown>
  const allowed = new Set(['target', 'targets', 'blockId', 'rowIndex', 'slideNumber', ...PPTX_STYLE_KEYS])
  const extra = Object.keys(obj).filter(k => !allowed.has(k))
  if (extra.length > 0) return { ok: false, reason: `${label} 包含不支持的字段：${extra.join(', ')}。` }
  const out: PptxStyleEdit = {}
  if (obj.target !== undefined) {
    if (!isRevision(obj.target)) return { ok: false, reason: `${label} 的 target 必须是正整数。` }
    out.target = obj.target
  }
  if (obj.targets !== undefined) {
    const parsed = parseTargetArray(obj.targets, `${label}.targets`)
    if (!parsed.ok) return parsed
    out.targets = parsed.targets
  }
  if (obj.blockId !== undefined) {
    if (!isDocId(obj.blockId)) return { ok: false, reason: `${label} 的 blockId 无效。` }
    out.blockId = obj.blockId
  }
  if (obj.rowIndex !== undefined) {
    if (typeof obj.rowIndex !== 'number' || !Number.isInteger(obj.rowIndex) || obj.rowIndex < 0) {
      return { ok: false, reason: `${label} 的 rowIndex 必须是非负整数。` }
    }
    out.rowIndex = obj.rowIndex
  }
  if (obj.slideNumber !== undefined) {
    if (!isRevision(obj.slideNumber)) return { ok: false, reason: `${label} 的 slideNumber 必须是 1 起算的正整数。` }
    out.slideNumber = obj.slideNumber
  }
  const styleParsed = parsePptxStyleFields(obj, label)
  if (!styleParsed.ok) return styleParsed
  if (!styleParsed.hasStyle) {
    return { ok: false, reason: `${label} 至少需要提供一项样式属性（align / bold / italic / underline / color / background / highlight / fontSize）。` }
  }
  return { ok: true, edit: { ...out, ...styleParsed.style } }
}

function parseReplaceItem(raw: unknown, label: string): { ok: true; edit: PptxReplaceEdit } | { ok: false; reason: string } {
  if (raw === null || typeof raw !== 'object' || Array.isArray(raw)) {
    return { ok: false, reason: `${label} 必须是 JSON 对象。` }
  }
  const obj = raw as Record<string, unknown>
  const allowed = new Set(['target', 'text', 'cells', 'imageSrc', 'alt', ...PPTX_STYLE_KEYS])
  const extra = Object.keys(obj).filter(k => !allowed.has(k))
  if (extra.length > 0) {
    return { ok: false, reason: `${label} 包含不支持的字段：${extra.join(', ')}（仅支持 target / text / cells / imageSrc / alt 及可选样式字段）。` }
  }
  const out: PptxReplaceEdit = {}
  if (obj.target !== undefined) {
    if (!isRevision(obj.target)) return { ok: false, reason: `${label}.target 必须是正整数序号。` }
    out.target = obj.target
  }
  if (obj.text !== undefined) {
    if (!isValidStr(obj.text)) return { ok: false, reason: `${label}.text 必须是合法纯文本字符串。` }
    out.text = obj.text
  }
  if (obj.cells !== undefined) {
    const parsed = parseStringArray(obj.cells, `${label}.cells`, 500)
    if (!parsed.ok) return parsed
    if (parsed.items.length === 0) return { ok: false, reason: `${label}.cells 不能为空数组。` }
    out.cells = parsed.items
  }
  if (obj.imageSrc !== undefined) {
    if (typeof obj.imageSrc !== 'string' || !obj.imageSrc.trim() || obj.imageSrc.length > 12 * 1024 * 1024 || /[\0\p{Cs}]/u.test(obj.imageSrc)) {
      return { ok: false, reason: `${label}.imageSrc 必须是有效的本地绝对路径或 data:image/*。` }
    }
    out.imageSrc = obj.imageSrc.trim()
  }
  if (obj.alt !== undefined) {
    if (!isValidStr(obj.alt, 4096)) return { ok: false, reason: `${label}.alt 必须是有效字符串（≤ 4KB）。` }
    out.alt = obj.alt
  }
  const styleParsed = parsePptxStyleFields(obj, label)
  if (!styleParsed.ok) return styleParsed
  if (out.text === undefined && out.cells === undefined && out.imageSrc === undefined && out.alt === undefined && !styleParsed.hasStyle) {
    return { ok: false, reason: `${label} 缺少替换内容，请至少提供 text / cells / imageSrc / alt 之一。` }
  }
  return { ok: true, edit: { ...out, ...styleParsed.style } }
}

export function parsePptxProposalResult(value: unknown): { ok: true; proposal: PptxProposal } | { ok: false; reason: string } {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    return { ok: false, reason: '参数必须是 JSON 对象。' }
  }
  const rawObj = value as Record<string, unknown>
  let obj = rawObj
  if (Object.hasOwn(rawObj, 'prose') && rawObj.prose !== undefined) {
    if (!isValidStr(rawObj.prose, 8192)) return { ok: false, reason: 'prose 必须是字符串（≤ 8KB）。' }
    const { prose: _p, ...rest } = rawObj
    obj = rest
  }
  const requestId = obj.requestId
  if (requestId !== undefined && !isDocId(requestId)) {
    return { ok: false, reason: 'requestId 格式无效。' }
  }
  const mode = obj.mode
  // Harmless context metadata (e.g. baseDocRevision) is tolerated on all modes
  // so models echoing revision from docContextText are never rejected.
  if (mode !== 'deck' && Object.hasOwn(obj, 'baseDocRevision')) {
    if (obj.baseDocRevision !== undefined && !isRevision(obj.baseDocRevision)) {
      return { ok: false, reason: 'baseDocRevision 必须是正整数。' }
    }
    const { baseDocRevision: _b, ...rest } = obj
    obj = rest
  }

  if (mode === 'deck') {
    const extra = Object.keys(obj).filter(k => !['mode', 'requestId', 'baseDocRevision', 'theme', 'slides'].includes(k))
    if (extra.length > 0) return { ok: false, reason: `mode="deck" 包含不支持的字段：${extra.join(', ')}。` }
    let baseDocRevision: number | undefined
    if (obj.baseDocRevision !== undefined) {
      if (!isRevision(obj.baseDocRevision)) return { ok: false, reason: 'mode="deck" 的 baseDocRevision 必须是正整数。' }
      baseDocRevision = obj.baseDocRevision
    }
    let theme: PptxTheme | undefined
    if (obj.theme !== undefined) {
      if (typeof obj.theme !== 'string' || !THEMES.has(obj.theme as PptxTheme)) {
        return { ok: false, reason: 'mode="deck" 的 theme 仅支持 business / dark / warm / minimal。' }
      }
      theme = obj.theme as PptxTheme
    }
    const parsed = parseSlidesArray(obj.slides, 'slides', 60)
    if (!parsed.ok) return parsed
    return {
      ok: true,
      proposal: {
        mode: 'deck',
        ...(requestId !== undefined ? { requestId } : {}),
        ...(baseDocRevision !== undefined ? { baseDocRevision } : {}),
        ...(theme ? { theme } : {}),
        slides: parsed.slides,
      },
    }
  }

  if (mode === 'add_slide') {
    const extra = Object.keys(obj).filter(k => !['mode', 'requestId', 'position', 'slideNumber', 'theme', 'slides'].includes(k))
    if (extra.length > 0) return { ok: false, reason: `mode="add_slide" 包含不支持的字段：${extra.join(', ')}。` }
    const position = obj.position ?? 'end'
    if (position !== 'before' && position !== 'after' && position !== 'end') {
      return { ok: false, reason: 'mode="add_slide" 的 position 仅支持 before / after / end。' }
    }
    let slideNumber: number | undefined
    if (obj.slideNumber !== undefined) {
      if (!isRevision(obj.slideNumber)) return { ok: false, reason: 'mode="add_slide" 的 slideNumber 必须是 1 起算的正整数。' }
      slideNumber = obj.slideNumber
    }
    let theme: PptxTheme | undefined
    if (obj.theme !== undefined) {
      if (typeof obj.theme !== 'string' || !THEMES.has(obj.theme as PptxTheme)) {
        return { ok: false, reason: 'mode="add_slide" 的 theme 仅支持 business / dark / warm / minimal。' }
      }
      theme = obj.theme as PptxTheme
    }
    const parsed = parseSlidesArray(obj.slides, 'slides', 20)
    if (!parsed.ok) return parsed
    return {
      ok: true,
      proposal: {
        mode: 'add_slide',
        ...(requestId !== undefined ? { requestId } : {}),
        position,
        ...(slideNumber !== undefined ? { slideNumber } : {}),
        ...(theme ? { theme } : {}),
        slides: parsed.slides,
      },
    }
  }

  if (mode === 'duplicate_slide') {
    const extra = Object.keys(obj).filter(k => !['mode', 'requestId', 'slideNumber', 'position'].includes(k))
    if (extra.length > 0) return { ok: false, reason: `mode="duplicate_slide" 包含不支持的字段：${extra.join(', ')}。` }
    if (!isRevision(obj.slideNumber)) {
      return { ok: false, reason: 'mode="duplicate_slide" 的 slideNumber 必须是 1 起算的正整数。' }
    }
    const position = obj.position ?? 'after'
    if (position !== 'after' && position !== 'end') {
      return { ok: false, reason: 'mode="duplicate_slide" 的 position 仅支持 after / end。' }
    }
    return {
      ok: true,
      proposal: {
        mode: 'duplicate_slide',
        ...(requestId !== undefined ? { requestId } : {}),
        slideNumber: obj.slideNumber,
        position,
      },
    }
  }

  if (mode === 'delete_slide') {
    const extra = Object.keys(obj).filter(k => !['mode', 'requestId', 'slideNumbers'].includes(k))
    if (extra.length > 0) return { ok: false, reason: `mode="delete_slide" 包含不支持的字段：${extra.join(', ')}。` }
    if (!Array.isArray(obj.slideNumbers) || obj.slideNumbers.length === 0 || obj.slideNumbers.length > 50) {
      return { ok: false, reason: 'mode="delete_slide" 的 slideNumbers 必须是 1~50 个正整数页码数组。' }
    }
    const slideNumbers: number[] = []
    for (let i = 0; i < obj.slideNumbers.length; i++) {
      if (!isRevision(obj.slideNumbers[i])) return { ok: false, reason: `slideNumbers[${i}] 必须是 1 起算的正整数页码。` }
      slideNumbers.push(obj.slideNumbers[i] as number)
    }
    return {
      ok: true,
      proposal: {
        mode: 'delete_slide',
        ...(requestId !== undefined ? { requestId } : {}),
        slideNumbers: [...new Set(slideNumbers)],
      },
    }
  }

  if (mode === 'reorder_slides') {
    const extra = Object.keys(obj).filter(k => !['mode', 'requestId', 'order', 'from', 'to'].includes(k))
    if (extra.length > 0) return { ok: false, reason: `mode="reorder_slides" 包含不支持的字段：${extra.join(', ')}。` }
    if (obj.order !== undefined) {
      if (!Array.isArray(obj.order) || obj.order.length === 0 || obj.order.length > 200) {
        return { ok: false, reason: 'mode="reorder_slides" 的 order 必须是非空页码数组。' }
      }
      const order: number[] = []
      const seen = new Set<number>()
      for (let i = 0; i < obj.order.length; i++) {
        if (!isRevision(obj.order[i])) return { ok: false, reason: `order[${i}] 必须是正整数页码。` }
        const n = obj.order[i] as number
        if (seen.has(n)) return { ok: false, reason: `order 中存在重复页码：${n}。` }
        seen.add(n)
        order.push(n)
      }
      return {
        ok: true,
        proposal: { mode: 'reorder_slides', ...(requestId !== undefined ? { requestId } : {}), order },
      }
    }
    if (!isRevision(obj.from) || !isRevision(obj.to)) {
      return { ok: false, reason: 'mode="reorder_slides" 需要传入 order 数组或 from/to 页码。' }
    }
    return {
      ok: true,
      proposal: { mode: 'reorder_slides', ...(requestId !== undefined ? { requestId } : {}), from: obj.from, to: obj.to },
    }
  }

  if (mode === 'update_slide') {
    const extra = Object.keys(obj).filter(k => !['mode', 'requestId', 'slideNumber', 'background', 'notes', 'slide', 'theme'].includes(k))
    if (extra.length > 0) return { ok: false, reason: `mode="update_slide" 包含不支持的字段：${extra.join(', ')}。` }
    if (!isRevision(obj.slideNumber)) {
      return { ok: false, reason: 'mode="update_slide" 的 slideNumber 必须是 1 起算的正整数。' }
    }
    const out: Extract<PptxProposal, { mode: 'update_slide' }> = {
      mode: 'update_slide',
      ...(requestId !== undefined ? { requestId } : {}),
      slideNumber: obj.slideNumber,
    }
    if (obj.background !== undefined) {
      const parsedColor = parseColor(obj.background, NAMED_COLORS, 'mode="update_slide".background')
      if (!parsedColor.ok) return parsedColor
      out.background = parsedColor.hex
    }
    if (obj.notes !== undefined) {
      if (!isValidStr(obj.notes, 8192)) return { ok: false, reason: 'mode="update_slide".notes 必须是合法字符串（≤ 8KB）。' }
      out.notes = obj.notes
    }
    if (obj.theme !== undefined) {
      if (typeof obj.theme !== 'string' || !THEMES.has(obj.theme as PptxTheme)) {
        return { ok: false, reason: 'mode="update_slide" 的 theme 仅支持 business / dark / warm / minimal。' }
      }
      out.theme = obj.theme as PptxTheme
    }
    if (obj.slide !== undefined) {
      const parsedSlide = parseSlideInput(obj.slide, 'mode="update_slide".slide')
      if (!parsedSlide.ok) return parsedSlide
      out.slide = parsedSlide.slide
    }
    if (out.background === undefined && out.notes === undefined && out.slide === undefined) {
      return { ok: false, reason: 'mode="update_slide" 至少需要提供 background / notes / slide 之一。' }
    }
    return { ok: true, proposal: out }
  }

  if (mode === 'replace') {
    if (Array.isArray(obj.edits)) {
      const extra = Object.keys(obj).filter(k => k !== 'mode' && k !== 'requestId' && k !== 'edits')
      if (extra.length > 0) return { ok: false, reason: `mode="replace" 包含不支持的字段：${extra.join(', ')}。` }
      if (obj.edits.length === 0 || obj.edits.length > 50) {
        return { ok: false, reason: 'mode="replace" 的 edits 必须包含 1~50 条编辑项。' }
      }
      const edits: PptxReplaceEdit[] = []
      const seen = new Set<number>()
      for (let i = 0; i < obj.edits.length; i++) {
        const parsed = parseReplaceItem(obj.edits[i], `edits[${i}]`)
        if (!parsed.ok) return parsed
        if (parsed.edit.target !== undefined) {
          if (seen.has(parsed.edit.target)) return { ok: false, reason: `edits 中存在重复的 target：${parsed.edit.target}。` }
          seen.add(parsed.edit.target)
        }
        edits.push(parsed.edit)
      }
      return { ok: true, proposal: { mode: 'replace', ...(requestId !== undefined ? { requestId } : {}), edits } }
    }
    const { mode: _m, requestId: _r, ...rest } = obj
    const single = parseReplaceItem(rest, 'mode="replace"')
    if (!single.ok) return single
    return { ok: true, proposal: { mode: 'replace', ...(requestId !== undefined ? { requestId } : {}), edits: [single.edit] } }
  }

  if (mode === 'style') {
    if (Array.isArray(obj.edits)) {
      const extra = Object.keys(obj).filter(k => k !== 'mode' && k !== 'requestId' && k !== 'edits')
      if (extra.length > 0) return { ok: false, reason: `mode="style" 包含不支持的字段：${extra.join(', ')}。` }
      if (obj.edits.length === 0 || obj.edits.length > 50) {
        return { ok: false, reason: 'mode="style" 的 edits 必须包含 1~50 条样式项。' }
      }
      const edits: PptxStyleEdit[] = []
      for (let i = 0; i < obj.edits.length; i++) {
        const parsed = parseStyleItem(obj.edits[i], `edits[${i}]`)
        if (!parsed.ok) return parsed
        edits.push(parsed.edit)
      }
      return { ok: true, proposal: { mode: 'style', ...(requestId !== undefined ? { requestId } : {}), edits } }
    }
    const { mode: _m, requestId: _r, ...rest } = obj
    const parsed = parseStyleItem(rest, 'mode="style"')
    if (!parsed.ok) return parsed
    return { ok: true, proposal: { mode: 'style', ...(requestId !== undefined ? { requestId } : {}), ...parsed.edit } }
  }

  return { ok: false, reason: `不支持的 mode 值：${String(mode)}（仅支持 deck / add_slide / duplicate_slide / delete_slide / reorder_slides / update_slide / replace / style）。` }
}
