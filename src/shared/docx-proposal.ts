/**
 * Closed-schema proposal types and validator for `matrix_studio_edit_docx`.
 *
 * The model never authors raw OOXML XML or shell scripts. Every Word mutation
 * arrives as structured JSON validated here before touching the `.docx` DOM.
 */
import { BLOCK_BYTES, fits, isDocId, isRevision } from './doc.js'

export interface DocxRunInput {
  text: string
  bold?: boolean
  italic?: boolean
  underline?: boolean
  strike?: boolean
  color?: string
  highlight?: string
  fontSize?: number
}

export type DocxBlockInput =
  | { kind: 'heading'; level: 1 | 2 | 3 | 4 | 5 | 6; text?: string; runs?: DocxRunInput[]; align?: DocxAlign }
  | { kind: 'paragraph' | 'quote' | 'code'; text?: string; runs?: DocxRunInput[]; align?: DocxAlign }
  | { kind: 'list'; ordered?: boolean; items: string[] }
  | { kind: 'table'; headers?: string[]; rows: string[][] }
  | { kind: 'pageBreak' }
  | { kind: 'image'; imageSrc: string; alt?: string; widthPx?: number; heightPx?: number }

export type DocxAlign = 'left' | 'center' | 'right' | 'justify'

export interface DocxStyleFields {
  headingLevel?: 0 | 1 | 2 | 3 | 4 | 5 | 6
  align?: DocxAlign
  bold?: boolean
  italic?: boolean
  underline?: boolean
  color?: string
  background?: string
  highlight?: string
  fontSize?: number
}

export interface DocxReplaceEdit extends DocxStyleFields {
  target?: number
  text?: string
  blocks?: DocxBlockInput[]
  cells?: string[]
  imageSrc?: string
  alt?: string
}

export interface DocxStyleEdit extends DocxStyleFields {
  target?: number
  targets?: number[]
  blockId?: string
  rowIndex?: number
}

export type DocxProposal =
  | { mode: 'replace'; requestId?: string; edits: DocxReplaceEdit[] }
  | { mode: 'insert'; requestId?: string; position: 'before' | 'after' | 'end'; target?: number; blocks: DocxBlockInput[] }
  | { mode: 'delete'; requestId?: string; targets: number[] }
  | ({
    mode: 'style'
    requestId?: string
    target?: number
    targets?: number[]
    edits?: DocxStyleEdit[]
    blockId?: string
    rowIndex?: number
  } & DocxStyleFields)
  | { mode: 'document'; requestId?: string; baseDocRevision?: number; blocks: DocxBlockInput[] }

const HEX_COLOR = /^#?(?:[0-9a-fA-F]{6}|[0-9a-fA-F]{3})$/
const ALIGNS = new Set<DocxAlign>(['left', 'center', 'right', 'justify'])
const HIGHLIGHT_COLORS = new Set([
  'yellow', 'green', 'cyan', 'magenta', 'blue', 'red', 'darkBlue', 'darkCyan',
  'darkGreen', 'darkMagenta', 'darkRed', 'darkYellow', 'darkGray', 'lightGray', 'black', 'white',
])
const NAMED_BG_COLORS: Record<string, string> = {
  yellow: 'FFF2CC', lightyellow: 'FFF2CC', 'light-yellow': 'FFF2CC', gold: 'FFF2CC',
  黄色: 'FFF2CC', 浅黄: 'FFF2CC', 淡黄: 'FFF2CC', 标黄: 'FFF2CC', 浅黄色: 'FFF2CC', 淡黄色: 'FFF2CC',
  green: 'E2EFDA', lightgreen: 'E2EFDA', 绿色: 'E2EFDA', 浅绿: 'E2EFDA', 浅绿色: 'E2EFDA',
  blue: 'DDEBF7', lightblue: 'DDEBF7', 蓝色: 'DDEBF7', 浅蓝: 'DDEBF7', 浅蓝色: 'DDEBF7',
  darkblue: '1B365D', 深蓝: '1B365D', 深蓝色: '1B365D',
  red: 'FCE4D6', lightred: 'FCE4D6', 红色: 'FCE4D6', 浅红: 'FCE4D6', 浅红色: 'FCE4D6',
  orange: 'FCE4D6', 橙色: 'FCE4D6', 浅橙: 'FCE4D6',
  purple: 'EDE9FE', 紫色: 'EDE9FE', 浅紫: 'EDE9FE',
  gray: 'EDEDED', grey: 'EDEDED', lightgray: 'EDEDED', 灰色: 'EDEDED', 浅灰: 'EDEDED',
  pink: 'F8CBAD', 粉色: 'F8CBAD', 浅粉: 'F8CBAD',
  cyan: 'D9E1F2', 青色: 'D9E1F2', 浅青: 'D9E1F2',
  white: 'FFFFFF', 白色: 'FFFFFF',
  black: '1F2933', 黑色: '1F2933',
}
const NAMED_TEXT_COLORS: Record<string, string> = {
  ...NAMED_BG_COLORS,
  yellow: 'D97706', 黄色: 'D97706',
  green: '15803D', 绿色: '15803D',
  blue: '1D4ED8', 蓝色: '1D4ED8',
  red: 'DC2626', 红色: 'DC2626',
  orange: 'EA580C', 橙色: 'EA580C',
  purple: '7C3AED', 紫色: '7C3AED',
  gray: '64748B', grey: '64748B', 灰色: '64748B',
  white: 'FFFFFF', 白色: 'FFFFFF',
  black: '111827', 黑色: '111827',
}
const NAMED_HIGHLIGHT_COLORS: Record<string, string> = {
  黄色: 'yellow', 标黄: 'yellow', 浅黄: 'yellow', 淡黄: 'yellow', 浅黄色: 'yellow', 淡黄色: 'yellow',
  绿色: 'green', 标绿: 'green', 浅绿: 'green', 浅绿色: 'green',
  青色: 'cyan', 标青: 'cyan', 浅青: 'cyan',
  蓝色: 'blue', 标蓝: 'blue', 浅蓝: 'blue', 浅蓝色: 'blue',
  红色: 'red', 标红: 'red', 浅红: 'red', 浅红色: 'red',
  粉色: 'magenta', 紫色: 'magenta', 灰色: 'lightGray', 浅灰: 'lightGray', 黑色: 'black', 白色: 'white',
}

function parseDocxTextColor(raw: unknown, label: string): { ok: true; hex: string } | { ok: false; reason: string } {
  if (typeof raw !== 'string') {
    return { ok: false, reason: `${label} 必须是 6 位十六进制颜色或常见色名（如 "185ABD" / "red" / "红色"）。` }
  }
  const trimmed = raw.trim()
  const mapped = NAMED_TEXT_COLORS[trimmed.toLowerCase()] ?? NAMED_TEXT_COLORS[trimmed]
  if (mapped) return { ok: true, hex: mapped }
  if (HEX_COLOR.test(trimmed)) return { ok: true, hex: normalizeHex(trimmed) }
  return { ok: false, reason: `${label} 必须是 6 位十六进制颜色或常见色名（如 "185ABD" / "red" / "红色"）。` }
}

function parseDocxHighlightColor(raw: unknown, label: string): { ok: true; highlight?: string; fallbackBg?: string } | { ok: false; reason: string } {
  if (typeof raw !== 'string') {
    return { ok: false, reason: `${label} 必须是 Word 标准高亮色名或中文色名（如 "yellow" / "标黄" / "绿色"）。` }
  }
  const trimmed = raw.trim()
  const mapped = HIGHLIGHT_COLORS.has(trimmed) ? trimmed : (NAMED_HIGHLIGHT_COLORS[trimmed] ?? NAMED_HIGHLIGHT_COLORS[trimmed.toLowerCase()])
  if (mapped) return { ok: true, highlight: mapped }
  if (HEX_COLOR.test(trimmed)) return { ok: true, fallbackBg: normalizeHex(trimmed) }
  return { ok: false, reason: `${label} 必须是 Word 标准高亮色名或中文色名（如 "yellow" / "标黄" / "绿色"）。` }
}

function isValidStr(value: unknown, maxBytes = BLOCK_BYTES): value is string {
  return typeof value === 'string' && fits(value, maxBytes) && !/[\0\p{Cs}]/u.test(value)
}

function badStr(value: unknown, maxBytes = BLOCK_BYTES): boolean {
  return !isValidStr(value, maxBytes)
}

function normalizeHex(raw: string): string {
  const clean = raw.startsWith('#') ? raw.slice(1).toUpperCase() : raw.toUpperCase()
  if (clean.length === 3) return `${clean[0]}${clean[0]}${clean[1]}${clean[1]}${clean[2]}${clean[2]}`
  return clean
}

function parseRun(raw: unknown, label: string): { ok: true; run: DocxRunInput } | { ok: false; reason: string } {
  if (raw === null || typeof raw !== 'object' || Array.isArray(raw)) {
    return { ok: false, reason: `${label} 必须是 JSON 对象。` }
  }
  const obj = raw as Record<string, unknown>
  const allowed = new Set(['text', 'bold', 'italic', 'underline', 'strike', 'color', 'highlight', 'fontSize'])
  const extra = Object.keys(obj).filter(k => !allowed.has(k))
  if (extra.length > 0) return { ok: false, reason: `${label} 包含不支持的字段：${extra.join(', ')}。` }
  if (!isValidStr(obj.text)) return { ok: false, reason: `${label}.text 必须是合法字符串。` }
  const out: DocxRunInput = { text: obj.text }
  for (const flag of ['bold', 'italic', 'underline', 'strike'] as const) {
    if (obj[flag] !== undefined) {
      if (typeof obj[flag] !== 'boolean') return { ok: false, reason: `${label}.${flag} 必须是布尔值。` }
      out[flag] = obj[flag]
    }
  }
  if (obj.color !== undefined) {
    const parsed = parseDocxTextColor(obj.color, `${label}.color`)
    if (!parsed.ok) return parsed
    out.color = parsed.hex
  }
  if (obj.highlight !== undefined) {
    const parsed = parseDocxHighlightColor(obj.highlight, `${label}.highlight`)
    if (!parsed.ok || !parsed.highlight) {
      return { ok: false, reason: `${label}.highlight 必须是 Word 标准高亮色名或中文色名（如 "yellow"、"标黄"、"绿色"）。` }
    }
    out.highlight = parsed.highlight
  }
  if (obj.fontSize !== undefined) {
    if (typeof obj.fontSize !== 'number' || !Number.isFinite(obj.fontSize) || obj.fontSize < 6 || obj.fontSize > 96) {
      return { ok: false, reason: `${label}.fontSize 必须是 6~96 之间的磅值数字。` }
    }
    out.fontSize = obj.fontSize
  }
  return { ok: true, run: out }
}

function parseBlock(raw: unknown, label: string): { ok: true; block: DocxBlockInput } | { ok: false; reason: string } {
  if (raw === null || typeof raw !== 'object' || Array.isArray(raw)) {
    return { ok: false, reason: `${label} 必须是 JSON 对象。` }
  }
  const obj = raw as Record<string, unknown>
  const kind = obj.kind
  if (kind === 'pageBreak') {
    const extra = Object.keys(obj).filter(k => k !== 'kind')
    if (extra.length > 0) return { ok: false, reason: `${label} (pageBreak) 不支持额外字段：${extra.join(', ')}。` }
    return { ok: true, block: { kind: 'pageBreak' } }
  }
  if (kind === 'heading' || kind === 'paragraph' || kind === 'quote' || kind === 'code') {
    const allowed = new Set(kind === 'heading' ? ['kind', 'level', 'text', 'runs', 'align'] : ['kind', 'text', 'runs', 'align'])
    const extra = Object.keys(obj).filter(k => !allowed.has(k))
    if (extra.length > 0) return { ok: false, reason: `${label} 包含不支持的字段：${extra.join(', ')}。` }
    let align: DocxAlign | undefined
    if (obj.align !== undefined) {
      if (typeof obj.align !== 'string' || !ALIGNS.has(obj.align as DocxAlign)) {
        return { ok: false, reason: `${label}.align 仅支持 left / center / right / justify。` }
      }
      align = obj.align as DocxAlign
    }
    let text: string | undefined
    let runs: DocxRunInput[] | undefined
    if (obj.runs !== undefined) {
      if (!Array.isArray(obj.runs) || obj.runs.length === 0 || obj.runs.length > 200) {
        return { ok: false, reason: `${label}.runs 必须是包含 1~200 项的数组。` }
      }
      runs = []
      for (let i = 0; i < obj.runs.length; i++) {
        const parsed = parseRun(obj.runs[i], `${label}.runs[${i}]`)
        if (!parsed.ok) return parsed
        runs.push(parsed.run)
      }
    } else if (obj.text !== undefined) {
      if (!isValidStr(obj.text)) return { ok: false, reason: `${label}.text 必须是有效字符串。` }
      text = obj.text
    } else {
      return { ok: false, reason: `${label} 必须提供 text 或 runs。` }
    }
    if (kind === 'heading') {
      const lv = obj.level
      if (lv !== 1 && lv !== 2 && lv !== 3 && lv !== 4 && lv !== 5 && lv !== 6) {
        return { ok: false, reason: `${label}.level 必须是 1~6 的整数。` }
      }
      return { ok: true, block: { kind, level: lv, ...(text !== undefined ? { text } : {}), ...(runs ? { runs } : {}), ...(align ? { align } : {}) } }
    }
    return { ok: true, block: { kind, ...(text !== undefined ? { text } : {}), ...(runs ? { runs } : {}), ...(align ? { align } : {}) } }
  }
  if (kind === 'list') {
    const extra = Object.keys(obj).filter(k => k !== 'kind' && k !== 'ordered' && k !== 'items')
    if (extra.length > 0) return { ok: false, reason: `${label} 包含不支持的字段：${extra.join(', ')}。` }
    if (obj.ordered !== undefined && typeof obj.ordered !== 'boolean') {
      return { ok: false, reason: `${label}.ordered 必须是布尔值。` }
    }
    if (!Array.isArray(obj.items) || obj.items.length === 0 || obj.items.length > 200) {
      return { ok: false, reason: `${label}.items 必须是 1~200 条字符串数组。` }
    }
    const items: string[] = []
    for (let i = 0; i < obj.items.length; i++) {
      if (badStr(obj.items[i])) return { ok: false, reason: `${label}.items[${i}] 必须是有效字符串。` }
      items.push(obj.items[i] as string)
    }
    return { ok: true, block: { kind: 'list', ordered: obj.ordered === true, items } }
  }
  if (kind === 'table') {
    const extra = Object.keys(obj).filter(k => k !== 'kind' && k !== 'headers' && k !== 'rows')
    if (extra.length > 0) return { ok: false, reason: `${label} 包含不支持的字段：${extra.join(', ')}。` }
    let headers: string[] | undefined
    if (obj.headers !== undefined) {
      if (!Array.isArray(obj.headers) || obj.headers.length === 0 || obj.headers.length > 30) {
        return { ok: false, reason: `${label}.headers 必须是 1~30 列的字符串数组。` }
      }
      headers = []
      for (let i = 0; i < obj.headers.length; i++) {
        if (badStr(obj.headers[i])) return { ok: false, reason: `${label}.headers[${i}] 必须是有效字符串。` }
        headers.push(obj.headers[i] as string)
      }
    }
    if (!Array.isArray(obj.rows) || obj.rows.length === 0 || obj.rows.length > 200) {
      return { ok: false, reason: `${label}.rows 必须是 1~200 行的二维字符串数组。` }
    }
    const expectedCols = headers?.length ?? (Array.isArray(obj.rows[0]) ? obj.rows[0].length : 0)
    if (expectedCols <= 0 || expectedCols > 30) {
      return { ok: false, reason: `${label} 表格列数必须在 1~30 之间。` }
    }
    const rows: string[][] = []
    for (let r = 0; r < obj.rows.length; r++) {
      const row = obj.rows[r]
      if (!Array.isArray(row) || row.length !== expectedCols) {
        return { ok: false, reason: `${label}.rows[${r}] 列数必须与表头/首行一致（期望 ${expectedCols} 列）。` }
      }
      const cleanRow: string[] = []
      for (let c = 0; c < row.length; c++) {
        if (badStr(row[c])) return { ok: false, reason: `${label}.rows[${r}][${c}] 必须是有效字符串。` }
        cleanRow.push(row[c] as string)
      }
      rows.push(cleanRow)
    }
    return { ok: true, block: { kind: 'table', ...(headers ? { headers } : {}), rows } }
  }
  if (kind === 'image') {
    const extra = Object.keys(obj).filter(k => !['kind', 'imageSrc', 'alt', 'widthPx', 'heightPx'].includes(k))
    if (extra.length > 0) return { ok: false, reason: `${label} 包含不支持的字段：${extra.join(', ')}。` }
    if (typeof obj.imageSrc !== 'string' || !obj.imageSrc.trim() || obj.imageSrc.length > 12 * 1024 * 1024 || /[\0\p{Cs}]/u.test(obj.imageSrc)) {
      return { ok: false, reason: `${label}.imageSrc 必须是本地绝对路径或 data:image/*。` }
    }
    if (obj.alt !== undefined && badStr(obj.alt, 4096)) {
      return { ok: false, reason: `${label}.alt 必须是有效字符串（≤ 4KB）。` }
    }
    const widthPx = obj.widthPx !== undefined ? Number(obj.widthPx) : undefined
    const heightPx = obj.heightPx !== undefined ? Number(obj.heightPx) : undefined
    if (widthPx !== undefined && (!Number.isFinite(widthPx) || widthPx < 16 || widthPx > 2000)) {
      return { ok: false, reason: `${label}.widthPx 必须在 16~2000 之间。` }
    }
    if (heightPx !== undefined && (!Number.isFinite(heightPx) || heightPx < 16 || heightPx > 2000)) {
      return { ok: false, reason: `${label}.heightPx 必须在 16~2000 之间。` }
    }
    return {
      ok: true,
      block: {
        kind: 'image',
        imageSrc: obj.imageSrc.trim(),
        ...(obj.alt !== undefined ? { alt: obj.alt as string } : {}),
        ...(widthPx !== undefined ? { widthPx } : {}),
        ...(heightPx !== undefined ? { heightPx } : {}),
      },
    }
  }
  return { ok: false, reason: `${label}.kind 无效（支持 heading / paragraph / quote / code / list / table / pageBreak / image）。` }
}

function parseBlocksArray(raw: unknown, label: string, max = 300): { ok: true; blocks: DocxBlockInput[] } | { ok: false; reason: string } {
  if (!Array.isArray(raw) || raw.length === 0 || raw.length > max) {
    return { ok: false, reason: `${label} 必须是包含 1~${max} 个结构化块的数组。` }
  }
  const blocks: DocxBlockInput[] = []
  for (let i = 0; i < raw.length; i++) {
    const parsed = parseBlock(raw[i], `${label}[${i}]`)
    if (!parsed.ok) return parsed
    blocks.push(parsed.block)
  }
  return { ok: true, blocks }
}

const DOCX_STYLE_KEYS = ['headingLevel', 'align', 'bold', 'italic', 'underline', 'color', 'background', 'highlight', 'fontSize'] as const

function parseDocxStyleFields(
  obj: Record<string, unknown>,
  label: string,
): { ok: true; style: DocxStyleFields; hasStyle: boolean } | { ok: false; reason: string } {
  const out: DocxStyleFields = {}
  if (obj.headingLevel !== undefined) {
    if (typeof obj.headingLevel !== 'number' || !Number.isInteger(obj.headingLevel) || obj.headingLevel < 0 || obj.headingLevel > 6) {
      return { ok: false, reason: `${label} 的 headingLevel 必须是 0~6 的整数（0 表示正文）。` }
    }
    out.headingLevel = obj.headingLevel as 0 | 1 | 2 | 3 | 4 | 5 | 6
  }
  if (obj.align !== undefined) {
    if (typeof obj.align !== 'string' || !ALIGNS.has(obj.align as DocxAlign)) {
      return { ok: false, reason: `${label} 的 align 仅支持 left / center / right / justify。` }
    }
    out.align = obj.align as DocxAlign
  }
  for (const flag of ['bold', 'italic', 'underline'] as const) {
    if (obj[flag] !== undefined) {
      if (typeof obj[flag] !== 'boolean') return { ok: false, reason: `${label} 的 ${flag} 必须是布尔值。` }
      out[flag] = obj[flag]
    }
  }
  if (obj.color !== undefined) {
    const parsed = parseDocxTextColor(obj.color, `${label}.color`)
    if (!parsed.ok) return parsed
    out.color = parsed.hex
  }
  if (obj.background !== undefined) {
    if (typeof obj.background !== 'string') {
      return { ok: false, reason: `${label} 的 background 必须是 6 位十六进制颜色或常见色名（如 "FFF2CC" / "yellow"）。` }
    }
    const trimmed = obj.background.trim()
    const mapped = NAMED_BG_COLORS[trimmed.toLowerCase()] ?? NAMED_BG_COLORS[trimmed]
    if (mapped) {
      out.background = mapped
    } else if (HEX_COLOR.test(trimmed)) {
      out.background = normalizeHex(trimmed)
    } else {
      return { ok: false, reason: `${label} 的 background 必须是 6 位十六进制颜色或常见色名（如 "FFF2CC" / "yellow"）。` }
    }
  }
  if (obj.highlight !== undefined) {
    const parsed = parseDocxHighlightColor(obj.highlight, `${label}.highlight`)
    if (!parsed.ok) return parsed
    if (parsed.highlight) out.highlight = parsed.highlight
    else if (parsed.fallbackBg) out.background ??= parsed.fallbackBg
  }
  if (obj.fontSize !== undefined) {
    if (typeof obj.fontSize !== 'number' || !Number.isFinite(obj.fontSize) || obj.fontSize < 6 || obj.fontSize > 96) {
      return { ok: false, reason: `${label} 的 fontSize 必须是 6~96 之间的磅值数字。` }
    }
    out.fontSize = obj.fontSize
  }
  const hasStyle = out.headingLevel !== undefined || out.align !== undefined || out.bold !== undefined
    || out.italic !== undefined || out.underline !== undefined || out.color !== undefined
    || out.background !== undefined || out.highlight !== undefined || out.fontSize !== undefined
  return { ok: true, style: out, hasStyle }
}

function parseDocxTargetArray(raw: unknown, label: string): { ok: true; targets: number[] } | { ok: false; reason: string } {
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

function parseStyleItem(raw: unknown, label: string): { ok: true; edit: DocxStyleEdit } | { ok: false; reason: string } {
  if (raw === null || typeof raw !== 'object' || Array.isArray(raw)) {
    return { ok: false, reason: `${label} 必须是 JSON 对象。` }
  }
  const obj = raw as Record<string, unknown>
  const allowed = new Set(['target', 'targets', 'blockId', 'rowIndex', ...DOCX_STYLE_KEYS])
  const extra = Object.keys(obj).filter(k => !allowed.has(k))
  if (extra.length > 0) return { ok: false, reason: `${label} 包含不支持的字段：${extra.join(', ')}。` }
  const out: DocxStyleEdit = {}
  if (obj.target !== undefined) {
    if (!isRevision(obj.target)) return { ok: false, reason: `${label} 的 target 必须是正整数。` }
    out.target = obj.target
  }
  if (obj.targets !== undefined) {
    const parsed = parseDocxTargetArray(obj.targets, `${label}.targets`)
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
  const styleParsed = parseDocxStyleFields(obj, label)
  if (!styleParsed.ok) return styleParsed
  if (!styleParsed.hasStyle) {
    return { ok: false, reason: `${label} 至少需要提供一项样式属性（headingLevel / align / bold / italic / underline / color / background / highlight / fontSize）。` }
  }
  return { ok: true, edit: { ...out, ...styleParsed.style } }
}

function parseReplaceItem(raw: unknown, label: string): { ok: true; edit: DocxReplaceEdit } | { ok: false; reason: string } {
  if (raw === null || typeof raw !== 'object' || Array.isArray(raw)) {
    return { ok: false, reason: `${label} 必须是 JSON 对象。` }
  }
  const obj = raw as Record<string, unknown>
  const allowed = new Set(['target', 'text', 'blocks', 'cells', 'imageSrc', 'alt', ...DOCX_STYLE_KEYS])
  const extra = Object.keys(obj).filter(k => !allowed.has(k))
  if (extra.length > 0) {
    return { ok: false, reason: `${label} 包含不支持的字段：${extra.join(', ')}（仅支持 target / text / blocks / cells / imageSrc / alt 及可选样式字段）。` }
  }
  const out: DocxReplaceEdit = {}
  if (obj.target !== undefined) {
    if (!isRevision(obj.target)) return { ok: false, reason: `${label}.target 必须是正整数序号。` }
    out.target = obj.target
  }
  if (obj.text !== undefined) {
    if (!isValidStr(obj.text)) return { ok: false, reason: `${label}.text 必须是有效纯文本字符串。` }
    out.text = obj.text
  }
  if (obj.blocks !== undefined) {
    const parsed = parseBlocksArray(obj.blocks, `${label}.blocks`, 50)
    if (!parsed.ok) return parsed
    out.blocks = parsed.blocks
  }
  if (obj.cells !== undefined) {
    if (!Array.isArray(obj.cells) || obj.cells.length === 0 || obj.cells.length > 500) {
      return { ok: false, reason: `${label}.cells 必须是 1~500 个字符串的数组。` }
    }
    const cells: string[] = []
    for (let i = 0; i < obj.cells.length; i++) {
      if (badStr(obj.cells[i])) return { ok: false, reason: `${label}.cells[${i}] 必须是有效字符串。` }
      cells.push(obj.cells[i] as string)
    }
    out.cells = cells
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
  const styleParsed = parseDocxStyleFields(obj, label)
  if (!styleParsed.ok) return styleParsed
  if (out.text === undefined && out.blocks === undefined && out.cells === undefined && out.imageSrc === undefined && out.alt === undefined && !styleParsed.hasStyle) {
    return { ok: false, reason: `${label} 缺少替换内容，请至少提供 text / blocks / cells / imageSrc / alt 之一。` }
  }
  return { ok: true, edit: { ...out, ...styleParsed.style } }
}

export function parseDocxProposalResult(value: unknown): { ok: true; proposal: DocxProposal } | { ok: false; reason: string } {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    return { ok: false, reason: '参数必须是 JSON 对象。' }
  }
  const rawObj = value as Record<string, unknown>
  let obj = rawObj
  if (Object.hasOwn(rawObj, 'prose') && rawObj.prose !== undefined) {
    if (badStr(rawObj.prose, 8192)) return { ok: false, reason: 'prose 必须是字符串（≤ 8KB）。' }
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
  if (mode !== 'document' && Object.hasOwn(obj, 'baseDocRevision')) {
    if (obj.baseDocRevision !== undefined && !isRevision(obj.baseDocRevision)) {
      return { ok: false, reason: 'baseDocRevision 必须是正整数。' }
    }
    const { baseDocRevision: _b, ...rest } = obj
    obj = rest
  }
  if (mode === 'replace') {
    if (Array.isArray(obj.edits)) {
      const extra = Object.keys(obj).filter(k => k !== 'mode' && k !== 'requestId' && k !== 'edits')
      if (extra.length > 0) return { ok: false, reason: `mode="replace" 包含不支持的字段：${extra.join(', ')}。` }
      if (obj.edits.length === 0 || obj.edits.length > 50) {
        return { ok: false, reason: 'mode="replace" 的 edits 必须包含 1~50 条编辑项。' }
      }
      const edits: DocxReplaceEdit[] = []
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
  if (mode === 'insert') {
    const extra = Object.keys(obj).filter(k => !['mode', 'requestId', 'position', 'target', 'blocks'].includes(k))
    if (extra.length > 0) return { ok: false, reason: `mode="insert" 包含不支持的字段：${extra.join(', ')}。` }
    const position = obj.position
    if (position !== 'before' && position !== 'after' && position !== 'end') {
      return { ok: false, reason: 'mode="insert" 的 position 仅支持 before / after / end。' }
    }
    let target: number | undefined
    if (obj.target !== undefined) {
      if (!isRevision(obj.target)) return { ok: false, reason: 'mode="insert" 的 target 必须是正整数。' }
      target = obj.target
    }
    const parsed = parseBlocksArray(obj.blocks, 'blocks', 100)
    if (!parsed.ok) return parsed
    return {
      ok: true,
      proposal: { mode: 'insert', ...(requestId !== undefined ? { requestId } : {}), position, ...(target !== undefined ? { target } : {}), blocks: parsed.blocks },
    }
  }
  if (mode === 'delete') {
    const extra = Object.keys(obj).filter(k => k !== 'mode' && k !== 'requestId' && k !== 'targets')
    if (extra.length > 0) return { ok: false, reason: `mode="delete" 包含不支持的字段：${extra.join(', ')}。` }
    if (!Array.isArray(obj.targets) || obj.targets.length === 0 || obj.targets.length > 50) {
      return { ok: false, reason: 'mode="delete" 的 targets 必须是 1~50 个正整数序号数组。' }
    }
    const targets: number[] = []
    for (let i = 0; i < obj.targets.length; i++) {
      if (!isRevision(obj.targets[i])) return { ok: false, reason: `targets[${i}] 必须是正整数。` }
      targets.push(obj.targets[i] as number)
    }
    return { ok: true, proposal: { mode: 'delete', ...(requestId !== undefined ? { requestId } : {}), targets } }
  }
  if (mode === 'style') {
    if (Array.isArray(obj.edits)) {
      const extra = Object.keys(obj).filter(k => k !== 'mode' && k !== 'requestId' && k !== 'edits')
      if (extra.length > 0) return { ok: false, reason: `mode="style" 包含不支持的字段：${extra.join(', ')}。` }
      if (obj.edits.length === 0 || obj.edits.length > 50) {
        return { ok: false, reason: 'mode="style" 的 edits 必须包含 1~50 条样式项。' }
      }
      const edits: DocxStyleEdit[] = []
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
  if (mode === 'document') {
    const extra = Object.keys(obj).filter(k => !['mode', 'requestId', 'baseDocRevision', 'blocks'].includes(k))
    if (extra.length > 0) return { ok: false, reason: `mode="document" 包含不支持的字段：${extra.join(', ')}。` }
    let baseDocRevision: number | undefined
    if (obj.baseDocRevision !== undefined) {
      if (!isRevision(obj.baseDocRevision)) return { ok: false, reason: 'mode="document" 的 baseDocRevision 必须是正整数。' }
      baseDocRevision = obj.baseDocRevision
    }
    const parsed = parseBlocksArray(obj.blocks, 'blocks', 300)
    if (!parsed.ok) return parsed
    return {
      ok: true,
      proposal: { mode: 'document', ...(requestId !== undefined ? { requestId } : {}), ...(baseDocRevision !== undefined ? { baseDocRevision } : {}), blocks: parsed.blocks },
    }
  }
  return { ok: false, reason: `不支持的 mode 值：${String(mode)}（仅支持 replace / insert / delete / style / document）。` }
}
