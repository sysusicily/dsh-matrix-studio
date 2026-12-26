import { buildRawHtmlMap, sliceRawHtml } from './doc-raw.js'
import { DOC_STYLE_GUIDE } from './doc-theme.js'

export type DocFormat = 'html' | 'markdown' | 'docx' | 'pptx'
export type DocAuthor = 'human' | 'agent' | 'import'
export type OoxmlOpaqueKind = 'chart' | 'math' | 'smartart' | 'drawing' | 'sdt' | 'other'
export type Mark = { type: 'strong' | 'em' | 'underline' | 'strike' | 'code' }
  | { type: 'link'; href: string; title?: string }
  | { type: 'color'; hex: string }
  | { type: 'highlight'; color: string }
export type Run = { text: string; marks: Mark[] } | { break: true }
export type Leaf = { id: string; runs: Run[]; bg?: string }
export interface PptxParaMeta {
  align?: 'l' | 'ctr' | 'r' | 'just'
  bullet?: boolean
  fontPt?: number
}
export interface PptxShapeBox {
  id: string
  x: number; y: number; w: number; h: number
  fill?: string
  border?: string
  rounded?: boolean
  valign?: 't' | 'ctr' | 'b'
  blockIds: string[]
  paraMeta?: PptxParaMeta[]
}
export type Body =
  | { kind: 'paragraph' | 'quote' | 'code'; leaf: Leaf }
  | { kind: 'heading'; level: 1 | 2 | 3 | 4 | 5 | 6; leaf: Leaf }
  | { kind: 'list'; ordered: boolean; items: Leaf[] }
  | { kind: 'table'; headers: boolean; rows: Leaf[][] }
  | { kind: 'image'; assetId: string; alt: string; caption: Leaf }
  | { kind: 'hr' }
  /**
   * One sanitized HTML fragment, kept verbatim because the block kinds above
   * cannot express it.
   *
   * The document's blocks are a structured model, which is what gives anchored
   * character edits and per-block revisions. Everything a writer actually uses
   * — headings, lists, tables, quotes — fits that model. The rest of the HTML
   * vocabulary (definition lists, details, marks, ruby, semantic inline tags)
   * does not, and flattening it to plain text would lose the author's markup.
   * So a fragment that the model cannot express becomes this kind instead: it
   * is sanitized against the full content whitelist, renders as one element, and
   * is revised as a whole rather than character by character.
   */
  | { kind: 'html'; html: string }
  /**
   * Read-only preserved native OOXML object (chart, OMML equation, SmartArt,
   * floating drawing, SDT) in a Word document. Never character-edited; kept
   * verbatim inside the underlying `.docx` package.
   */
  | { kind: 'opaque'; ooxmlKind: OoxmlOpaqueKind; summary: string }
  /**
   * Lightweight flat header separating slides in a PowerPoint (`.pptx`)
   * projection so every `[data-block]` remains a direct child of `.doc-content`.
   */
  | {
      kind: 'slide'
      slideId: string
      index: number
      layout?: string
      bg?: string
      notes?: string
      ratio?: number
      boxes?: PptxShapeBox[]
    }
export type DocBlock = Body & {
  id: string; revision: number; author: DocAuthor; updatedAt: string
}
export interface DocDocument {
  schemaVersion: 1; workId: string; format: DocFormat; lang: string
  revision: number; epoch: number; blocks: DocBlock[]; updatedAt: string
  /**
   * Preserved original HTML when an imported page relies on `<script>` for
   * rendering or interactivity. Shown only in an isolated `sandbox="allow-scripts"`
   * preview (never with `allow-same-origin`) and preserved on export / browser open.
   */
  rawHtml?: string
}
export type TableScope = 'cell' | 'row' | 'col' | 'table'
export interface ElementLocator {
  path: number[]
  tag: string
}
export interface TableLocator {
  scope: TableScope
  rowIndex?: number
  colIndex?: number
  rowCount?: number
  colCount?: number
  tablePath?: number[]
}
export interface InteractiveLocator {
  selector: string
  tag: string
  kind?: string
  outerHtml?: string
}
export interface Anchor {
  rangeId: string; blockId: string; leafId: string; baseRevision: number
  start: number; end: number; quote: string; html?: string
  domPath?: ElementLocator
  table?: TableLocator
  interactive?: InteractiveLocator
}
export interface ImageRef {
  refId: string; ordinal: number; blockId: string; baseRevision: number
  assetId: string; sha256: string; mime: 'image/png' | 'image/jpeg' | 'image/webp'
  width: number; height: number; alt: string
  domPath?: ElementLocator
}
export type DocAsset = Omit<ImageRef, 'refId' | 'ordinal' | 'blockId' | 'baseRevision'>
export type DocVersion = { revision: number; updatedAt: string; author: DocAuthor; source: string }
export interface DocSelection {
  id: string; workId: string; epoch: number; revisionSnapshot: number
  ranges: Anchor[]; images: ImageRef[]; createdAt: string
}
export type Scope = { mode: 'ask'; selection: DocSelection }
  | { mode: 'ranges'; selection: DocSelection }
  | { mode: 'document'; baseDocRevision: number; epoch: number }
export interface TurnContext {
  workId: string; sessionId: string; requestId: string; scope: Scope
}
export interface ReplaceEdit {
  target?: number
  text?: string
  html?: string
  cells?: string[]
  imageSrc?: string
  alt?: string
  caption?: string
  /** Exact substring to find in interactive `rawHtml` (must match uniquely). */
  find?: string
  /** Replacement substring for interactive `rawHtml` (empty string deletes `find`). */
  replace?: string
}
export type Proposal =
  | { kind: 'ranges'; requestId: string; edits: Array<{
      rangeId: string; baseRevision: number; replacementText: string
    }> }
  | { kind: 'blocks'; requestId: string; blocks: Array<{
      blockId: string; baseRevision: number; html: string
    }> }
  | { kind: 'document'; requestId: string; baseDocRevision: number; html: string }
  | { mode: 'replace'; requestId?: string; edits: ReplaceEdit[] }
  | { mode: 'inspect'; requestId?: string; startLine?: number; endLine?: number; query?: string }
  | { mode: 'regenerate'; requestId?: string; reason: string; html: string }
export type DocPatch = { turn: TurnContext; proposal: Proposal; opId: string }
export type DocEdit = {
  opId: string; epoch: number; baseDocRevision: number
  changes: Array<{ blockId: string; baseRevision: number; body: Body }>
}
export type CommitResult =
  | { status: 'accepted' | 'unchanged'; revision: number; document: DocDocument; blocks?: DocBlock[] }
  | { status: 'stale' | 'missing' | 'invalid' | 'too-large' | 'io-error'; ids: string[] }

export type ConditionalDocResult = DocDocument | { unchanged: true; revision: number }

/** The one tool name the model calls to write into an HTML document (ASCII identifier for LLM API). */
export const DOC_TOOL_NAME = 'matrix_studio_edit_doc'

/**
 * Tool name per document format.
 *
 * Each format gets its own tool so a document conversation asks for the shape
 * that format can actually hold, and so the registry can host several at once
 * without one shadowing another. Adding Word or a slide deck means adding one
 * line here and one definition beside it — nothing else has to learn the name.
 * @param format - the document's format.
 * @returns the model-facing tool name for that format.
 */
export function docToolName(format: DocFormat): string {
  switch (format) {
    case 'html': return DOC_TOOL_NAME
    case 'markdown': return 'matrix_studio_edit_markdown'
    case 'docx': return 'matrix_studio_edit_docx'
    case 'pptx': return 'matrix_studio_edit_pptx'
  }
}
export const DOC_BYTES = 2 * 1024 * 1024
export const BLOCK_BYTES = 100 * 1024

export function docId(): string {
  // Web hosts served over a LAN may not expose secure-context randomUUID.
  const crypto = globalThis.crypto
  if (crypto.randomUUID) return crypto.randomUUID()
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, '0')).join('')
}

export function leaves(body: Body): Leaf[] {
  switch (body.kind) {
    // An `html` fragment, `opaque` OOXML object, or `slide` header has no addressable leaf.
    case 'hr': case 'html': case 'opaque': case 'slide': return []
    case 'image': return [body.caption]
    case 'list': return body.items
    case 'table': return body.rows.flat()
    default: return [body.leaf]
  }
}

export function leafText(leaf: Leaf): string {
  return leaf.runs.map(r => 'text' in r ? r.text : '\n').join('')
}

export function isDocId(value: unknown): value is string {
  return typeof value === 'string' && /^[\w:.-]{1,128}$/.test(value) && value !== '.' && value !== '..'
}

export function isRevision(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value > 0
}

export function exact(value: unknown, keys: string[]): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    && Object.keys(value).length === keys.length && keys.every(k => Object.hasOwn(value, k))
}

const sharedTextEncoder = new TextEncoder()

export function fits(value: string, bytes: number): boolean {
  if (value.length * 3 <= bytes) return true
  return value.length <= bytes && sharedTextEncoder.encode(value).length <= bytes
}

/**
 * The last `doc-edit-v1` fence inside one assistant message.
 * A host without a tool registry can still be asked for the fenced fallback,
 * and that answer arrives as prose around the fence.
 */
export function fenceProposal(text: string): Proposal | null {
  if (text.length > DOC_BYTES * 6 + 4096) return null
  const fences = [...text.matchAll(/```doc-edit-v1\r?\n([\s\S]*?)\r?\n```/g)]
  const body = fences.at(-1)?.[1]
  if (body === undefined) return null
  try { return parseProposal(JSON.parse(body)) } catch { return null }
}

function parseReplaceEditDetail(raw: unknown, label: string): { ok: true; edit: ReplaceEdit } | { ok: false; reason: string } {
  if (raw === null || typeof raw !== 'object' || Array.isArray(raw)) {
    return { ok: false, reason: `${label} 必须是 JSON 对象。` }
  }
  const obj = raw as Record<string, unknown>
  const allowed = new Set(['target', 'text', 'html', 'cells', 'imageSrc', 'alt', 'caption', 'find', 'replace'])
  const extra = Object.keys(obj).filter(k => !allowed.has(k))
  if (extra.length > 0) {
    return { ok: false, reason: `${label} 包含不支持的字段：${extra.join(', ')}（仅支持 target / text / html / cells / imageSrc / alt / caption / find / replace）。` }
  }
  const out: ReplaceEdit = {}
  if (obj.target !== undefined) {
    if (!isRevision(obj.target)) {
      return { ok: false, reason: `${label}.target 必须是正整数序号（如 1）。` }
    }
    out.target = obj.target
  }
  if (obj.text !== undefined) {
    if (typeof obj.text !== 'string') return { ok: false, reason: `${label}.text 必须是字符串。` }
    if (!fits(obj.text, BLOCK_BYTES)) return { ok: false, reason: `${label}.text 超出单块大小限制（${Math.floor(BLOCK_BYTES / 1024)}KB）。` }
    if (/[\0\p{Cs}]/u.test(obj.text)) return { ok: false, reason: `${label}.text 包含非法控制字符或孤立代理项。` }
    out.text = obj.text
  }
  if (obj.html !== undefined) {
    if (typeof obj.html !== 'string' || !obj.html.trim()) return { ok: false, reason: `${label}.html 必须是非空 HTML 字符串。` }
    if (!fits(obj.html, BLOCK_BYTES)) return { ok: false, reason: `${label}.html 超出单块大小限制（${Math.floor(BLOCK_BYTES / 1024)}KB），请精简或拆分内容。` }
    if (/[\0\p{Cs}]/u.test(obj.html)) return { ok: false, reason: `${label}.html 包含非法控制字符或孤立代理项。` }
    out.html = obj.html
  }
  if (obj.cells !== undefined) {
    if (!Array.isArray(obj.cells) || obj.cells.length === 0 || obj.cells.length > 500) {
      return { ok: false, reason: `${label}.cells 必须是包含 1~500 个字符串的数组。` }
    }
    const cells: string[] = []
    for (let i = 0; i < obj.cells.length; i++) {
      const c = obj.cells[i]
      if (typeof c !== 'string' || !fits(c, BLOCK_BYTES) || /[\0\p{Cs}]/u.test(c)) {
        return { ok: false, reason: `${label}.cells[${i}] 必须是有效字符串且不超过单块大小限制。` }
      }
      cells.push(c)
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
    if (typeof obj.alt !== 'string' || !fits(obj.alt, 4096) || /[\0\p{Cs}]/u.test(obj.alt)) {
      return { ok: false, reason: `${label}.alt 必须是有效字符串（不超过 4KB）。` }
    }
    out.alt = obj.alt
  }
  if (obj.caption !== undefined) {
    if (typeof obj.caption !== 'string' || !fits(obj.caption, 4096) || /[\0\p{Cs}]/u.test(obj.caption)) {
      return { ok: false, reason: `${label}.caption 必须是有效字符串（不超过 4KB）。` }
    }
    out.caption = obj.caption
  }
  if (obj.find !== undefined || obj.replace !== undefined) {
    if (typeof obj.find !== 'string' || !obj.find.length || !fits(obj.find, BLOCK_BYTES) || /[\0\p{Cs}]/u.test(obj.find)) {
      return { ok: false, reason: `${label}.find 必须是非空字符串且不超过单块大小限制。` }
    }
    if (typeof obj.replace !== 'string' || !fits(obj.replace, BLOCK_BYTES) || /[\0\p{Cs}]/u.test(obj.replace)) {
      return { ok: false, reason: `${label}.replace 必须是有效字符串且不超过单块大小限制。` }
    }
    if (out.text !== undefined || out.html !== undefined || out.cells !== undefined || out.imageSrc !== undefined) {
      return { ok: false, reason: `${label} 的 find/replace 补丁不能与 text/html/cells/imageSrc 混用。` }
    }
    out.find = obj.find
    out.replace = obj.replace
  }
  const hasPayload = out.text !== undefined || out.html !== undefined || out.cells !== undefined
    || out.imageSrc !== undefined || out.alt !== undefined || out.caption !== undefined
    || (out.find !== undefined && out.replace !== undefined)
  if (!hasPayload) {
    return { ok: false, reason: `${label} 缺少替换内容，请至少提供 text / html / cells / imageSrc / alt / caption 或 find+replace 之一。` }
  }
  return { ok: true, edit: out }
}

/** Parse a proposal and return an actionable error message when rejected. */
export function parseProposalResult(value: unknown): { ok: true; proposal: Proposal } | { ok: false; reason: string } {
  if (typeof value === 'string') {
    if (value.length > DOC_BYTES * 6 + 1024) return { ok: false, reason: '提案文本超出最大长度限制。' }
    const fence = /^```doc-edit-v1\r?\n([\s\S]+)\r?\n```$/.exec(value.trim())
    if (!fence) return { ok: false, reason: '字符串输入必须是独立的 doc-edit-v1 代码围栏。' }
    try { value = JSON.parse(fence[1]) } catch { return { ok: false, reason: 'doc-edit-v1 围栏内不是合法的 JSON。' } }
  }
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    return { ok: false, reason: '参数必须是 JSON 对象。' }
  }
  const rawObj = value as Record<string, unknown>
  let obj = rawObj
  if (Object.hasOwn(rawObj, 'prose') && rawObj.prose !== undefined) {
    if (typeof rawObj.prose !== 'string' || !fits(rawObj.prose, 8192)) {
      return { ok: false, reason: 'prose 字段必须是字符串（不超过 8KB）。' }
    }
    const { prose: _prose, ...rest } = rawObj
    obj = rest
  }
  if ('mode' in obj) {
    const requestId = obj.requestId
    if (requestId !== undefined && !isDocId(requestId)) {
      return { ok: false, reason: 'requestId 格式无效。' }
    }
    if (obj.mode === 'inspect') {
      const allowed = new Set(['mode', 'requestId', 'startLine', 'endLine', 'query'])
      const extra = Object.keys(obj).filter(k => !allowed.has(k))
      if (extra.length > 0) {
        return { ok: false, reason: `mode="inspect" 包含不支持的字段：${extra.join(', ')}（仅支持 mode、requestId、startLine、endLine、query）。` }
      }
      const startLine = obj.startLine
      const endLine = obj.endLine
      const query = obj.query
      if (startLine !== undefined && !isRevision(startLine)) {
        return { ok: false, reason: 'mode="inspect" 的 startLine 必须是正整数。' }
      }
      if (endLine !== undefined && (!isRevision(endLine) || (startLine !== undefined && endLine < startLine))) {
        return { ok: false, reason: 'mode="inspect" 的 endLine 必须是大于等于 startLine 的正整数。' }
      }
      if (query !== undefined && (typeof query !== 'string' || !query.trim() || !fits(query, 256) || /[\0\p{Cs}]/u.test(query))) {
        return { ok: false, reason: 'mode="inspect" 的 query 必须是非空字符串（不超过 256 字节）。' }
      }
      if (startLine === undefined && query === undefined) {
        return { ok: false, reason: 'mode="inspect" 必须提供 startLine 或 query 至少之一。' }
      }
      return {
        ok: true,
        proposal: {
          mode: 'inspect',
          ...(requestId !== undefined ? { requestId } : {}),
          ...(startLine !== undefined ? { startLine } : {}),
          ...(endLine !== undefined ? { endLine } : {}),
          ...(query !== undefined ? { query: query.trim() } : {}),
        },
      }
    }
    if (obj.mode === 'regenerate') {
      const allowed = new Set(['mode', 'requestId', 'reason', 'html'])
      const extra = Object.keys(obj).filter(k => !allowed.has(k))
      if (extra.length > 0) {
        return { ok: false, reason: `mode="regenerate" 包含不支持的字段：${extra.join(', ')}（仅支持 mode、requestId、reason、html、prose）。` }
      }
      if (typeof obj.reason !== 'string' || !obj.reason.trim() || !fits(obj.reason, 2000)) {
        return { ok: false, reason: 'mode="regenerate" 缺少有效的必填字段 reason（不超过 2000 字节）。' }
      }
      if (typeof obj.html !== 'string' || !obj.html.trim()) {
        return { ok: false, reason: 'mode="regenerate" 缺少有效的必填字段 html。' }
      }
      if (!fits(obj.html, DOC_BYTES)) {
        return { ok: false, reason: `mode="regenerate" 的 html 超出整篇大小限制（${Math.floor(DOC_BYTES / (1024 * 1024))}MB）。` }
      }
      return {
        ok: true,
        proposal: {
          mode: 'regenerate',
          ...(requestId !== undefined ? { requestId } : {}),
          reason: obj.reason.trim(),
          html: obj.html,
        },
      }
    }
    if (obj.mode === 'replace') {
      if (Array.isArray(obj.edits)) {
        const allowed = new Set(['mode', 'requestId', 'edits'])
        const extra = Object.keys(obj).filter(k => !allowed.has(k))
        if (extra.length > 0) {
          return { ok: false, reason: `mode="replace" 使用 edits 时包含不支持的字段：${extra.join(', ')}（仅支持 mode、requestId、edits、prose）。` }
        }
        if (!obj.edits.length || obj.edits.length > 50) {
          return { ok: false, reason: 'mode="replace" 的 edits 必须包含 1~50 条编辑项。' }
        }
        const edits: ReplaceEdit[] = []
        const seenTargets = new Set<number>()
        for (let i = 0; i < obj.edits.length; i++) {
          const parsed = parseReplaceEditDetail(obj.edits[i], `edits[${i}]`)
          if (!parsed.ok) return parsed
          if (parsed.edit.target !== undefined) {
            if (seenTargets.has(parsed.edit.target)) {
              return { ok: false, reason: `edits 中存在重复的 target 序号：${parsed.edit.target}。` }
            }
            seenTargets.add(parsed.edit.target)
          }
          edits.push(parsed.edit)
        }
        return { ok: true, proposal: { mode: 'replace', ...(requestId !== undefined ? { requestId } : {}), edits } }
      }
      if (obj.edits !== undefined) {
        return { ok: false, reason: 'mode="replace" 的 edits 必须是数组。' }
      }
      // Single-target shorthand: { mode: 'replace', html/text/cells/imageSrc, ... }
      const { mode: _m, requestId: _r, ...rest } = obj
      const single = parseReplaceEditDetail(rest, 'mode="replace"')
      if (!single.ok) return single
      return { ok: true, proposal: { mode: 'replace', ...(requestId !== undefined ? { requestId } : {}), edits: [single.edit] } }
    }
    return { ok: false, reason: `不支持的 mode 值：${String(obj.mode)}（仅支持 "replace"、"inspect" 或 "regenerate"）。` }
  }
  if ('kind' in obj) {
    if (obj.kind === 'document') {
      const allowed = new Set(['kind', 'requestId', 'baseDocRevision', 'html'])
      const extra = Object.keys(obj).filter(k => !allowed.has(k))
      if (extra.length > 0) {
        return { ok: false, reason: `kind="document" 包含不支持的字段：${extra.join(', ')}。` }
      }
      const { requestId, baseDocRevision, html } = obj
      if (!isDocId(requestId)) return { ok: false, reason: 'kind="document" 缺少有效的 requestId。' }
      if (!isRevision(baseDocRevision)) return { ok: false, reason: 'kind="document" 缺少有效的正整数 baseDocRevision。' }
      if (typeof html !== 'string' || !html.trim()) return { ok: false, reason: 'kind="document" 缺少有效的 html 内容。' }
      if (!fits(html, DOC_BYTES)) return { ok: false, reason: `kind="document" 的 html 超出整篇大小限制（${Math.floor(DOC_BYTES / (1024 * 1024))}MB）。` }
      return { ok: true, proposal: { kind: 'document', requestId, baseDocRevision, html } }
    }
    if (obj.kind === 'blocks') {
      const allowed = new Set(['kind', 'requestId', 'blocks'])
      const extra = Object.keys(obj).filter(k => !allowed.has(k))
      if (extra.length > 0) {
        return { ok: false, reason: `kind="blocks" 包含不支持的字段：${extra.join(', ')}。` }
      }
      const { requestId, blocks } = obj
      if (!isDocId(requestId)) return { ok: false, reason: 'kind="blocks" 缺少有效的 requestId。' }
      if (!Array.isArray(blocks) || !blocks.length || blocks.length > 50) {
        return { ok: false, reason: 'kind="blocks" 的 blocks 必须包含 1~50 条区块更新。' }
      }
      const result: Extract<Proposal, { kind: 'blocks' }> = { kind: 'blocks', requestId, blocks: [] }
      const ids = new Set<string>()
      for (let i = 0; i < blocks.length; i++) {
        const item = blocks[i]
        if (!exact(item, ['blockId', 'baseRevision', 'html'])) {
          return { ok: false, reason: `blocks[${i}] 必须仅包含 blockId、baseRevision、html 字段。` }
        }
        const { blockId, baseRevision, html } = item
        if (!isDocId(blockId)) return { ok: false, reason: `blocks[${i}].blockId 无效。` }
        if (ids.has(blockId)) return { ok: false, reason: `blocks 中存在重复的 blockId：${blockId}。` }
        if (!isRevision(baseRevision)) return { ok: false, reason: `blocks[${i}].baseRevision 必须是正整数。` }
        if (typeof html !== 'string' || !html.trim()) return { ok: false, reason: `blocks[${i}].html 必须是非空 HTML 字符串。` }
        if (!fits(html, BLOCK_BYTES)) return { ok: false, reason: `blocks[${i}].html 超出单块大小限制（${Math.floor(BLOCK_BYTES / 1024)}KB）。` }
        ids.add(blockId)
        result.blocks.push({ blockId, baseRevision, html })
      }
      return { ok: true, proposal: result }
    }
    if (obj.kind === 'ranges') {
      const allowed = new Set(['kind', 'requestId', 'edits'])
      const extra = Object.keys(obj).filter(k => !allowed.has(k))
      if (extra.length > 0) {
        return { ok: false, reason: `kind="ranges" 包含不支持的字段：${extra.join(', ')}。` }
      }
      const { requestId, edits } = obj
      if (!isDocId(requestId)) return { ok: false, reason: 'kind="ranges" 缺少有效的 requestId。' }
      if (!Array.isArray(edits) || !edits.length) {
        return { ok: false, reason: 'kind="ranges" 的 edits 必须是非空数组。' }
      }
      const result: Proposal = { kind: 'ranges', requestId, edits: [] }
      const ids = new Set<string>()
      for (let i = 0; i < edits.length; i++) {
        const edit = edits[i]
        if (!exact(edit, ['rangeId', 'baseRevision', 'replacementText'])) {
          return { ok: false, reason: `edits[${i}] 必须仅包含 rangeId、baseRevision、replacementText 字段。` }
        }
        const { rangeId, baseRevision, replacementText } = edit
        if (!isDocId(rangeId)) return { ok: false, reason: `edits[${i}].rangeId 无效。` }
        if (ids.has(rangeId)) return { ok: false, reason: `edits 中存在重复的 rangeId：${rangeId}。` }
        if (!isRevision(baseRevision)) return { ok: false, reason: `edits[${i}].baseRevision 必须是正整数。` }
        if (typeof replacementText !== 'string' || !fits(replacementText, BLOCK_BYTES)) {
          return { ok: false, reason: `edits[${i}].replacementText 必须是有效字符串且不超过单块大小限制。` }
        }
        if (/[\0\r\n\u2028\u2029\p{Cs}]/u.test(replacementText)) {
          return { ok: false, reason: `edits[${i}].replacementText 不支持换行或控制字符（如需多行或样式请改用 mode="replace" + html）。` }
        }
        ids.add(rangeId)
        result.edits.push({ rangeId, baseRevision, replacementText })
      }
      return { ok: true, proposal: result }
    }
    return { ok: false, reason: `不支持的 kind 值：${String(obj.kind)}（仅支持 "document"、"blocks" 或 "ranges"）。` }
  }
  return { ok: false, reason: '缺少 mode（"replace" / "regenerate"）或 kind（"document" / "blocks" / "ranges"）字段。' }
}

/** Only a complete tool payload or a standalone fallback fence can become a proposal. */
export function parseProposal(value: unknown): Proposal | null {
  const parsed = parseProposalResult(value)
  return parsed.ok ? parsed.proposal : null
}

/** First line of every context block the workspace attaches to a turn. */
export const DOC_CONTEXT_MARKER = '【文档编辑上下文 · 由工作台附带，不是用户指令】'

/** One rendered `kind`/`id`/`revision` line per block, bounded by characters. */
export interface Outline {
  text: string
  /** True when the document did not fit and the tail was summarised. */
  truncated: boolean
}

function blockWords(body: Body): string {
  if (body.kind === 'html') {
    return body.html
      .replace(/<style(?:\s[^>]*)?>[\s\S]*?<\/style\s*>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
  }
  if (body.kind === 'opaque') return `[${body.ooxmlKind}] ${body.summary}`
  if (body.kind === 'slide') {
    return `[Slide ${body.index}]${body.layout ? ` (${body.layout})` : ''}${body.notes ? ` 备注: ${body.notes}` : ''}`
  }
  return leaves(body).map(leafText).join(' ')
}

function escapeBrief(text: string): string {
  return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
}

/** Compact HTML snapshot of a quoted block so the model can patch it cleanly via `kind="blocks"`. */
function blockSourceHtml(block: DocBlock): string {
  switch (block.kind) {
    case 'html': return block.html
    case 'hr': return '<hr>'
    case 'paragraph': return `<p>${escapeBrief(leafText(block.leaf))}</p>`
    case 'heading': return `<h${block.level}>${escapeBrief(leafText(block.leaf))}</h${block.level}>`
    case 'quote': return `<blockquote>${escapeBrief(leafText(block.leaf))}</blockquote>`
    case 'code': return `<pre><code>${escapeBrief(leafText(block.leaf))}</code></pre>`
    case 'list': {
      const tag = block.ordered ? 'ol' : 'ul'
      return `<${tag}>${block.items.map(i => `<li>${escapeBrief(leafText(i))}</li>`).join('')}</${tag}>`
    }
    case 'table':
      return '<table>' + block.rows.map((row, r) => {
        const tag = block.headers && !r ? 'th' : 'td'
        return `<tr>${row.map(c => `<${tag}>${escapeBrief(leafText(c))}</${tag}>`).join('')}</tr>`
      }).join('') + '</table>'
    case 'image':
      return `<figure><img alt="${escapeBrief(block.alt)}"><figcaption>${escapeBrief(leafText(block.caption))}</figcaption></figure>`
    case 'opaque':
      return `<div data-opaque="${escapeBrief(block.ooxmlKind)}">${escapeBrief(block.summary)}</div>`
    case 'slide':
      return `<div data-slide="${escapeBrief(block.slideId)}">Slide ${block.index}</div>`
  }
}

/** One rendered outline line for a block. */
function outlineLine(block: Body, n: number): string {
  const text = blockWords(block).replace(/\s+/g, ' ').trim()
  return JSON.stringify({ n, id: (block as { id?: string }).id, kind: block.kind, revision: (block as { revision?: number }).revision, text })
}

/**
 * The document as the model reads it: one line per block with the ids and
 * revisions a proposal must quote.
 *
 * Truncation keeps the blocks the turn is about. A long document is cut from the
 * end, but the quoted ranges are emitted first, so a local rewrite near the
 * bottom never loses the sentence it was asked to change.
 * @param doc - the snapshot being described.
 * @param limit - characters of outline allowed, so a long document cannot crowd out the instruction.
 * @param priority - block ids that must survive truncation, in document order.
 * @returns the outline text and whether it was cut.
 */
export function documentOutline(doc: DocDocument, limit = 6000, priority?: ReadonlySet<string>): Outline {
  // The blocks this turn is about get the budget first, then everything else in
  // reading order. Emitting is by document position at the end, so the outline
  // always reads like the document.
  const keep: number[] = []
  const keepSet = new Set<number>()
  if (priority && priority.size > 0) {
    for (let i = 0; i < doc.blocks.length; i++) {
      if (priority.has(doc.blocks[i]!.id)) {
        keep.push(i)
        keepSet.add(i)
      }
    }
  }
  const chosenLines = new Map<number, string>()
  let used = 0
  for (const index of keep) {
    const line = outlineLine(doc.blocks[index]!, index + 1)
    if (used + line.length > limit) continue
    chosenLines.set(index, line)
    used += line.length + 1
  }
  for (let index = 0; index < doc.blocks.length; index++) {
    if (used >= limit) break
    if (keepSet.has(index)) continue
    const line = outlineLine(doc.blocks[index]!, index + 1)
    if (used + line.length > limit) continue
    chosenLines.set(index, line)
    used += line.length + 1
  }
  const lines = [...chosenLines.keys()].sort((left, right) => left - right).map(index => chosenLines.get(index)!)
  const total = doc.blocks.length
  return chosenLines.size === total
    ? { text: lines.join('\n'), truncated: false }
    : {
      text: [...lines, JSON.stringify({ n: total, note: `省略 ${total - chosenLines.size} 段，未列出的段落不可改`, total })].join('\n'),
      truncated: true,
    }
}

/** Characters of surrounding text a ranged turn carries. */
const LOCAL_OUTLINE_LIMIT = 1000
const CONTEXT_MAX_CHARS = 16000
const STATIC_HTML_CONTEXT_MAX_CHARS = 32000

const PURE_STYLE_RE = /(?:标黄|标红|标绿|标蓝|标黑|标白|高亮|底纹|背景|着色|加粗|斜体|下划线|颜色|字体|对齐|居中|字号|highlight|background|yellow|color|bold)/i
const REWRITE_INTENT_RE = /(?:改成|改为|改得|替换|改写|重写|修改为|换成|精简|精炼|缩短|扩写|补充|增加|删除|去掉|删掉|翻译|润色|改字|修改文字|优化文字|改一下|改下|replace|rewrite|change\s+.+\s+to)/i

function isPureStyleIntent(userPrompt?: string): boolean {
  return typeof userPrompt === 'string' && PURE_STYLE_RE.test(userPrompt) && !REWRITE_INTENT_RE.test(userPrompt)
}

/** Compact neighboring outline around quoted blocks (excluding the quoted blocks themselves to avoid duplicating quotes). */
function neighborOutline(doc: DocDocument, quotedIds: ReadonlySet<string>, limit = LOCAL_OUTLINE_LIMIT): Outline {
  if (limit <= 0 || doc.blocks.length === 0) return { text: '', truncated: doc.blocks.length > 0 }
  const neighborIndices = new Set<number>()
  for (let i = 0; i < doc.blocks.length; i++) {
    if (!quotedIds.has(doc.blocks[i]!.id)) continue
    for (let d = -2; d <= 2; d++) {
      const idx = i + d
      if (idx >= 0 && idx < doc.blocks.length && !quotedIds.has(doc.blocks[idx]!.id)) {
        neighborIndices.add(idx)
      }
    }
  }
  const ordered = [...neighborIndices].sort((a, b) => a - b)
  const lines: string[] = []
  let used = 0
  for (const idx of ordered) {
    if (used >= limit) break
    const block = doc.blocks[idx]!
    const shortText = blockWords(block).slice(0, 70)
    const line = JSON.stringify({ n: idx + 1, id: block.id, kind: block.kind, text: shortText })
    if (used + line.length > limit) break
    lines.push(line)
    used += line.length + 1
  }
  const omitted = doc.blocks.length - lines.length - quotedIds.size
  if (omitted > 0) {
    lines.push(JSON.stringify({ note: `其余 ${omitted} 块已省略（非调整区不可改）`, total: doc.blocks.length }))
  }
  return { text: lines.join('\n'), truncated: omitted > 0 }
}

/** Assemble context with guaranteed instruction + target budget; only the outline (or excess header) is trimmed to fit `maxChars`, so `instructionLines` are never truncated. */
function assembleBudgetedContext(
  headerLines: string[],
  instructionLines: string[],
  outlineLabel: string,
  buildOutline: (budget: number) => Outline,
  maxChars = CONTEXT_MAX_CHARS,
): string {
  const headerText = headerLines.join('\n')
  const instrText = instructionLines.join('\n')
  const fixedLen = headerText.length + instrText.length + 1
  const remaining = Math.max(0, maxChars - fixedLen - outlineLabel.length - 64)
  if (remaining < 120) {
    if (fixedLen <= maxChars) return `${headerText}\n${instrText}`
    const headerBudget = Math.max(256, maxChars - instrText.length - 48)
    return `${headerText.slice(0, headerBudget)}\n…（目标摘录已截断）\n${instrText}`
  }
  const outline = buildOutline(remaining)
  const parts = outline.text
    ? [...headerLines, `${outlineLabel}${outline.truncated ? '，已截断' : ''}】`, outline.text, ...instructionLines]
    : [...headerLines, ...instructionLines]
  return parts.join('\n')
}

/**
 * Render one turn as the message text the model acts on.
 *
 * Every edit turn carries the current words, because a model that cannot see a
 * document cannot be trusted to rewrite it: a whole-document turn gets the
 * whole outline, and a ranged turn gets a narrower window so its quotes and the
 * sentences around them stay in view without crowding out the instruction.
 * @param turn - the prepared turn this text refers to.
 * @param doc - the snapshot the turn was frozen against. Omitted only when the
 *   caller has nothing to describe; the protocol alone is still usable then.
 * @param tool - tool name the model must call to write back.
 * @returns the context block, starting with {@link DOC_CONTEXT_MARKER}.
 */
/** Extract read-only `<style>` rules across the document so local edits match existing classes and tokens. */
export function documentStyleSummary(doc: DocDocument, limit = 4000): string {
  const parts: string[] = []
  let used = 0
  for (const block of doc.blocks) {
    if (block.kind !== 'html') continue
    for (const match of block.html.matchAll(/<style(?:\s[^>]*)?>([\s\S]*?)<\/style\s*>/gi)) {
      const css = (match[1] ?? '').trim()
      if (!css) continue
      const remaining = limit - used
      if (remaining <= 0) return parts.join('\n')
      if (css.length <= remaining) {
        parts.push(css)
        used += css.length + 1
      } else {
        parts.push(`${css.slice(0, remaining)}\n/* ...truncated */`)
        return parts.join('\n')
      }
    }
  }
  return parts.join('\n')
}

/** One numbered target in a selection turn, shared between context builder and host executor. */
export type FrozenTarget =
  | { target: number; kind: 'range'; anchor: Anchor }
  | { target: number; kind: 'image'; image: ImageRef }

/** Deterministic 1-based target list for a selection: ranges first, then images. */
export function selectionTargets(selection: DocSelection): FrozenTarget[] {
  const out: FrozenTarget[] = []
  for (const anchor of selection.ranges) {
    out.push({ target: out.length + 1, kind: 'range', anchor })
  }
  for (const image of selection.images) {
    out.push({ target: out.length + 1, kind: 'image', image })
  }
  return out
}

function parentShellSummary(block: DocBlock | undefined): string | undefined {
  if (!block || block.kind !== 'html') return undefined
  const match = /^<([a-z][a-z0-9-]*)([^>]*)>/i.exec(block.html.trim())
  if (!match) return undefined
  const tag = match[1]!.toLowerCase()
  const attrs = match[2] ?? ''
  const cls = /\bclass="([^"]*)"/i.exec(attrs)?.[1]
  return cls ? `<${tag} class="${cls}">` : `<${tag}>`
}

function targetKindLabel(item: FrozenTarget, block: DocBlock | undefined): string {
  if (item.kind === 'image') return 'image'
  const a = item.anchor
  if (a.table) return `table-${a.table.scope}`
  if (a.domPath) return 'element'
  if (block?.kind === 'table' && a.leafId === block.id) return 'table'
  // HTML text selections also stamp leafId === blockId. Only a picked element
  // carries the original fragment in `html`.
  if (block?.kind === 'html' && a.html !== undefined) return 'element'
  return 'text'
}

export function docContextText(
  turn: TurnContext,
  doc: DocDocument | undefined,
  tool = DOC_TOOL_NAME,
  userPrompt?: string,
): string {
  const scope = turn.scope
  const selection = scope.mode === 'document' ? undefined : scope.selection
  if (doc?.format === 'markdown') {
    const mdTool = tool === DOC_TOOL_NAME ? docToolName('markdown') : tool
    const mode = scope.mode === 'document' ? `document v${scope.baseDocRevision}` : scope.mode
    const targets = selection ? selectionTargets(selection) : []
    const hasLocalTargets = scope.mode === 'ranges' && targets.length > 0
    const blockById = new Map(doc.blocks.map(b => [b.id, b]))
    const compactTargets = targets.map(item => {
      if (item.kind === 'image') {
        return {
          target: item.target,
          type: 'image' as const,
          blockId: item.image.blockId,
          assetId: item.image.assetId,
          alt: item.image.alt,
          width: item.image.width,
          height: item.image.height,
        }
      }
      const a = item.anchor
      const block = blockById.get(a.blockId)
      return {
        target: item.target,
        type: targetKindLabel(item, block),
        blockId: a.blockId,
        ...(a.table ? { table: a.table } : {}),
        quote: a.quote.slice(0, 400),
      }
    })
    const headerLines = [
      DOC_CONTEXT_MARKER,
      JSON.stringify({
        requestId: turn.requestId,
        format: 'markdown',
        scope: mode,
        baseDocRevision: doc.revision,
        ...(hasLocalTargets ? { targets: compactTargets } : {}),
      }),
    ]
    if (scope.mode === 'ask') {
      return [...headerLines, '【要求】只回答问题，不要提出编辑。'].join('\n')
    }
    const instructionLines: string[] = []
    if (scope.mode === 'document') {
      const docShape = JSON.stringify({
        mode: 'document',
        baseDocRevision: scope.baseDocRevision,
        markdown: '# 标题\n\n正文段落……',
      })
      instructionLines.push(
        `【要求】右侧画布是矩阵工坊管理的 Markdown 文档（.md）。整篇起草或改写请调用「${mdTool}」：${docShape}。`,
        '【语法】支持标准 Markdown（标题 #–######、段落、粗体/斜体/删除线/行内代码/链接、引用 >、列表 - / 1.、代码块 ```、表格 |...|、分隔线 ---，已有托管图片可用 ![描述](asset:<assetId>) 保留）。',
        '【格式】不要在回复正文里粘贴整篇 Markdown 全文，调用工具后用一两句话说明改了什么即可。',
      )
      return assembleBudgetedContext(
        headerLines,
        instructionLines,
        `【当前 Markdown 正文 · 只读，共 ${doc.blocks.length} 块`,
        budget => documentOutline(doc, Math.min(6000, budget)),
      )
    }
    const repShape = JSON.stringify({
      mode: 'replace',
      edits: targets.map(item => {
        if (item.kind === 'image') {
          return { target: item.target, imageSrc: '<新图片本地路径或 data:image/*>', alt: item.image.alt || '图片描述' }
        }
        if (item.anchor.table?.scope === 'col' || item.anchor.table?.scope === 'row') {
          return { target: item.target, cells: ['<单元格1>', '<单元格2>'] }
        }
        const block = blockById.get(item.anchor.blockId)
        const kind = targetKindLabel(item, block)
        if (kind === 'text') {
          return { target: item.target, text: '<替换后的纯文本（若需粗体/链接等行内格式改传 markdown）>' }
        }
        return { target: item.target, markdown: '<更新后的该目标 Markdown>' }
      }),
    })
    instructionLines.push(
      `【要求】右侧画布是 Markdown 文档（.md）。请直接调用「${mdTool}」按 target 序号精准局部修改：${repShape}（无需抄写 blockId/requestId/版本号；非调整区由系统物理锁定，绝不会被误改或丢失）。`,
      '【兜底重生成】仅当局部替换确实无法完成时，才使用 mode="regenerate"（必填 reason 与完整 markdown）。',
      '【格式】调用工具后用一两句话说明改了什么即可，不要在回复正文里粘贴原始 Markdown 全文。',
    )
    const quotedIds = new Set(compactTargets.map(t => t.blockId))
    return assembleBudgetedContext(
      headerLines,
      instructionLines,
      `【邻近上下文摘要 · 只读，共 ${doc.blocks.length} 块`,
      budget => neighborOutline(doc, quotedIds, Math.min(LOCAL_OUTLINE_LIMIT, budget)),
    )
  }
  if (doc?.format === 'pptx') {
    const pptxTool = tool === DOC_TOOL_NAME ? docToolName('pptx') : tool
    const mode = scope.mode === 'document' ? `document v${scope.baseDocRevision}` : scope.mode
    const targets = selection ? selectionTargets(selection) : []
    const hasLocalTargets = scope.mode === 'ranges' && targets.length > 0
    const blockById = new Map(doc.blocks.map(b => [b.id, b]))
    const compactTargets = targets.map(item => {
      if (item.kind === 'image') {
        return {
          target: item.target,
          type: 'image' as const,
          blockId: item.image.blockId,
          assetId: item.image.assetId,
          alt: item.image.alt,
          width: item.image.width,
          height: item.image.height,
        }
      }
      const a = item.anchor
      const block = blockById.get(a.blockId)
      return {
        target: item.target,
        type: targetKindLabel(item, block),
        blockId: a.blockId,
        ...(a.table ? { table: a.table } : {}),
        quote: a.quote.slice(0, 400),
      }
    })
    const headerLines = [
      DOC_CONTEXT_MARKER,
      JSON.stringify({
        requestId: turn.requestId,
        format: 'pptx',
        scope: mode,
        baseDocRevision: doc.revision,
        ...(hasLocalTargets ? { targets: compactTargets } : {}),
      }),
    ]
    if (scope.mode === 'ask') {
      return [...headerLines, '【要求】只回答问题，不要提出编辑。'].join('\n')
    }
    const instructionLines: string[] = []
    if (scope.mode === 'document') {
      const deckShape = JSON.stringify({
        mode: 'deck',
        theme: 'business',
        baseDocRevision: scope.baseDocRevision,
        slides: [
          { layout: 'title', title: '<封面主标题>', subtitle: '<副标题>' },
          { layout: 'bullets', title: '<页面标题>', bullets: ['<要点1>', '<要点2>'] },
        ],
      })
      instructionLines.push(
        `【要求】右侧画布是矩阵工坊管理的原生 PPT (.pptx)（非 artifacts/ 磁盘文件）。整套起草请调用「${pptxTool}」：${deckShape}。`,
        '【操作】支持 add_slide / duplicate_slide / delete_slide / reorder_slides / update_slide(background/notes/slide)；无选区调样式用 mode="style" + blockId(含 rowIndex) 或 slideNumber。theme: business/dark/warm/minimal；layout: title/section/bullets/twoColumn/table/imageText/kpi/blank。',
        `【严禁绕过工具】禁止 bash/python-pptx/Node 写磁盘或 present 发文件卡片，所有修改只能通过「${pptxTool}」完成，成功后画布自动刷新，用一两句总结即可。`,
      )
      return assembleBudgetedContext(
        headerLines,
        instructionLines,
        `【当前 PPT (.pptx) 内容 · 只读，共 ${doc.blocks.length} 块`,
        budget => documentOutline(doc, Math.min(6000, budget)),
      )
    }
    const repShape = JSON.stringify({
      mode: 'replace',
      edits: targets.map(item => {
        if (item.kind === 'image') return { target: item.target, imageSrc: '<新图片路径或 data:image/*>', alt: item.image.alt || '图片描述' }
        if (item.anchor.table?.scope === 'col' || item.anchor.table?.scope === 'row') {
          return { target: item.target, cells: ['<单元格1>', '<单元格2>'] }
        }
        return { target: item.target, text: '<替换文本（可附带 bold/color/background/highlight 等样式）>' }
      }),
    })
    const pureStyle = isPureStyleIntent(userPrompt)
    const styleExample = JSON.stringify(
      typeof userPrompt === 'string' && /标黑|黑色/.test(userPrompt)
        ? { mode: 'style', target: 1, color: '黑色' }
        : typeof userPrompt === 'string' && /标蓝|蓝色|字体/.test(userPrompt)
          ? { mode: 'style', target: 1, color: '蓝色' }
          : targets.length > 1
            ? { mode: 'style', targets: targets.map(t => t.target), background: 'yellow' }
            : { mode: 'style', target: 1, background: 'yellow' },
    )
    instructionLines.push(
      pureStyle
        ? `【要求】右侧画布是原生 PPT (.pptx)（非磁盘文件）。请直接调用「${pptxTool}」调整样式：${styleExample}（支持 targets 批量与 background/highlight/color/bold/italic/underline/align/fontSize，无需重写文字，只改引用范围）。`
        : `【要求】右侧画布是原生 PPT (.pptx)（非磁盘文件）。请直接调用「${pptxTool}」按 target 局部修改：${repShape}（单条 edit 可同时附带样式字段一次完成改字+改样式；纯改样式用 mode="style" 如 ${styleExample}，支持 targets 批量）。`,
      `【严禁绕过工具】仅修改上方 targets，非调整区与原生图表/SmartArt/动画物理锁定；禁止 bash/python-pptx/Node 写磁盘或 present 发卡片，所有修改只能通过「${pptxTool}」完成，调用后用一两句总结即可。`,
    )
    const quotedIds = new Set(compactTargets.map(t => t.blockId))
    return assembleBudgetedContext(
      headerLines,
      instructionLines,
      `【邻近上下文摘要 · 只读，共 ${doc.blocks.length} 块`,
      budget => neighborOutline(doc, quotedIds, Math.min(LOCAL_OUTLINE_LIMIT, budget)),
    )
  }
  if (doc?.format === 'docx') {
    const docxTool = tool === DOC_TOOL_NAME ? docToolName('docx') : tool
    const mode = scope.mode === 'document' ? `document v${scope.baseDocRevision}` : scope.mode
    const targets = selection ? selectionTargets(selection) : []
    const hasLocalTargets = scope.mode === 'ranges' && targets.length > 0
    const blockById = new Map(doc.blocks.map(b => [b.id, b]))
    const compactTargets = targets.map(item => {
      if (item.kind === 'image') {
        return {
          target: item.target,
          type: 'image' as const,
          blockId: item.image.blockId,
          assetId: item.image.assetId,
          alt: item.image.alt,
          width: item.image.width,
          height: item.image.height,
        }
      }
      const a = item.anchor
      const block = blockById.get(a.blockId)
      return {
        target: item.target,
        type: targetKindLabel(item, block),
        blockId: a.blockId,
        ...(a.table ? { table: a.table } : {}),
        quote: a.quote.slice(0, 400),
      }
    })
    const headerLines = [
      DOC_CONTEXT_MARKER,
      JSON.stringify({
        requestId: turn.requestId,
        format: 'docx',
        scope: mode,
        baseDocRevision: doc.revision,
        ...(hasLocalTargets ? { targets: compactTargets } : {}),
      }),
    ]
    if (scope.mode === 'ask') {
      return [...headerLines, '【要求】只回答问题，不要提出编辑。'].join('\n')
    }
    const instructionLines: string[] = []
    if (scope.mode === 'document') {
      const docShape = JSON.stringify({
        mode: 'document',
        baseDocRevision: scope.baseDocRevision,
        blocks: [
          { kind: 'heading', level: 1, text: '<标题>' },
          { kind: 'paragraph', text: '<正文段落>' },
        ],
      })
      instructionLines.push(
        `【要求】右侧画布是矩阵工坊管理的原生 Word (.docx)（非 artifacts/ 磁盘文件）。整篇起草调用「${docxTool}」：${docShape}；文末追加用 mode="insert", position="end"；无选区调样式用 mode="style" + blockId（表格行附 rowIndex）。`,
        '【块类型】heading(level 1-6) / paragraph(text/runs) / quote / code / list(ordered,items) / table(headers,rows) / pageBreak / image(imageSrc,alt)。',
        `【严禁绕过工具】禁止 bash/Python/Node 写磁盘或 present 发文件卡片，所有修改只能通过「${docxTool}」完成，成功后画布自动刷新，用一两句总结即可。`,
      )
      return assembleBudgetedContext(
        headerLines,
        instructionLines,
        `【当前 Word (.docx) 正文 · 只读，共 ${doc.blocks.length} 块`,
        budget => documentOutline(doc, Math.min(6000, budget)),
      )
    }
    const repShape = JSON.stringify({
      mode: 'replace',
      edits: targets.map(item => {
        if (item.kind === 'image') return { target: item.target, imageSrc: '<新图片路径或 data:image/*>', alt: item.image.alt || '图片描述' }
        if (item.anchor.table?.scope === 'col' || item.anchor.table?.scope === 'row') {
          return { target: item.target, cells: ['<单元格1>', '<单元格2>'] }
        }
        return { target: item.target, text: '<替换文本（可附带 bold/color/background/highlight 等样式）>' }
      }),
    })
    const pureStyle = isPureStyleIntent(userPrompt)
    const styleExample = JSON.stringify(
      typeof userPrompt === 'string' && /标黑|黑色/.test(userPrompt)
        ? { mode: 'style', target: 1, color: '黑色' }
        : typeof userPrompt === 'string' && /标蓝|蓝色|字体/.test(userPrompt)
          ? { mode: 'style', target: 1, color: '蓝色' }
          : targets.length > 1
            ? { mode: 'style', targets: targets.map(t => t.target), background: 'yellow' }
            : { mode: 'style', target: 1, background: 'yellow' },
    )
    instructionLines.push(
      pureStyle
        ? `【要求】右侧画布是原生 Word (.docx)（非磁盘文件）。请直接调用「${docxTool}」调整样式：${styleExample}（支持 targets 批量与 background/highlight/color/bold/italic/underline/align/fontSize，无需重写文字，只改引用范围）。`
        : `【要求】右侧画布是原生 Word (.docx)（非磁盘文件）。请直接调用「${docxTool}」按 target 局部修改：${repShape}（单条 edit 可同时附带样式字段一次完成改字+改样式；纯改样式用 mode="style" 如 ${styleExample}，支持 targets 批量；也支持 insert/delete）。`,
      `【严禁绕过工具】仅修改上方 targets，非调整区与原生图表/公式/页眉页脚物理锁定；禁止 bash/Python/Node 写磁盘或 present 发卡片，所有修改只能通过「${docxTool}」完成，调用后用一两句总结即可。`,
    )
    const quotedIds = new Set(compactTargets.map(t => t.blockId))
    return assembleBudgetedContext(
      headerLines,
      instructionLines,
      `【邻近上下文摘要 · 只读，共 ${doc.blocks.length} 块`,
      budget => neighborOutline(doc, quotedIds, Math.min(LOCAL_OUTLINE_LIMIT, budget)),
    )
  }
  if (doc?.rawHtml !== undefined) {
    const anchors = selection?.ranges.map(({ rangeId, blockId, leafId, baseRevision, start, end, quote, interactive }) => ({
      rangeId, blockId, leafId, baseRevision, start, end, quote: quote.slice(0, 300),
      ...(interactive ? { interactive: { selector: interactive.selector, tag: interactive.tag, ...(interactive.kind ? { kind: interactive.kind } : {}) } } : {}),
    })) ?? []
    const mode = scope.mode === 'document' ? `document v${scope.baseDocRevision}` : scope.mode
    const lines = [
      DOC_CONTEXT_MARKER,
      JSON.stringify({
        requestId: turn.requestId,
        scope: mode,
        interactive: true,
        baseDocRevision: doc.revision,
        ranges: anchors,
        images: [],
      }),
    ]
    if (scope.mode !== 'ask') {
      if (selection && selection.ranges.length > 0) {
        const snapshots = selection.ranges.slice(0, 6).map((a, idx) => JSON.stringify({
          target: idx + 1,
          quote: a.quote.slice(0, 300),
          ...(a.interactive ? {
            selector: a.interactive.selector,
            tag: a.interactive.tag,
            ...(a.interactive.kind ? { kind: a.interactive.kind } : {}),
            ...(a.interactive.outerHtml ? { outerHtml: a.interactive.outerHtml.slice(0, 1200) } : {}),
          } : {}),
        }))
        lines.push('【交互预览引用目标快照（运行时 DOM）】', snapshots.join('\n'))
      }
      lines.push('【交互式 HTML 源码结构地图（只读）】', buildRawHtmlMap(doc.rawHtml, 2200))
      lines.push(
        '【相关源码切片（带行号，未命中部分可用 mode="inspect" 按行段或关键词查阅）】',
        sliceRawHtml(doc.rawHtml, { anchors: selection?.ranges, userPrompt, budget: 9500 }),
      )
      const replaceShape = JSON.stringify({
        mode: 'replace',
        edits: [{ find: '<rawHtml 中唯一命中的原始片段>', replace: '<替换后的片段>' }],
      })
      const inspectShape = JSON.stringify({ mode: 'inspect', query: '<关键词>' })
      lines.push(
        `【要求】本文档为含 <script> 的交互式 HTML。修改时必须调用「${tool}」并对源码做局部补丁：${replaceShape}（仅修改必要片段，保留交互脚本与其余代码）。`,
        `【按需查阅】若目标代码不在上方切片中，先调用「${tool}」查阅源码：${inspectShape} 或 {"mode":"inspect","startLine":1,"endLine":100}，再精确提交 find/replace。`,
        '【格式】不要在回复里粘贴 HTML 全文，用一两句话说明改了什么即可。',
      )
    } else {
      lines.push('【要求】只回答问题，不要提出编辑。')
    }
    const text = lines.join('\n')
    return text.length <= 16000 ? text : `${text.slice(0, 15960)}\n…（上下文已达 16KB 上限）`
  }
  const anchors = selection?.ranges.map(({ rangeId, blockId, leafId, baseRevision, start, end, quote, domPath, table }) => ({
    rangeId, blockId, leafId, baseRevision, start, end, quote,
    ...(domPath ? { domPath } : {}),
    ...(table ? { table } : {}),
  })) ?? []
  const images = selection?.images.map(({ refId, ordinal, blockId, baseRevision, assetId, alt, width, height, domPath }) => ({
    refId, ordinal, blockId, baseRevision, assetId, alt, width, height,
    ...(domPath ? { domPath } : {}),
  })) ?? []
  const mode = scope.mode === 'document' ? `document v${scope.baseDocRevision}` : scope.mode
  const targets = selection ? selectionTargets(selection) : []
  const hasLocalTargets = scope.mode === 'ranges' && targets.length > 0
  const hasTableCol = targets.some(item => item.kind === 'range' && item.anchor.table?.scope === 'col')
  const hasImageTarget = targets.some(item => item.kind === 'image')
  const replaceExample = hasLocalTargets
    ? JSON.stringify({
      mode: 'replace',
      edits: targets.map(item => {
        if (item.kind === 'image') {
          return { target: item.target, imageSrc: '<新图片本地路径或 data:image/*>', alt: item.image.alt || '图片描述' }
        }
        if (item.anchor.table?.scope === 'col') {
          return { target: item.target, cells: ['<该列第1个单元格内容>', '<该列第2个单元格内容>'] }
        }
        const block = doc?.blocks.find(b => b.id === item.anchor.blockId)
        const kind = targetKindLabel(item, block)
        if (kind === 'text') {
          return { target: item.target, text: '<替换后的纯文本（若需样式改传 html）>' }
        }
        return { target: item.target, html: '<更新后的该目标 HTML>' }
      }),
    })
    : ''
  const shape = scope.mode === 'document'
    ? JSON.stringify({ kind: 'document', requestId: turn.requestId, baseDocRevision: scope.baseDocRevision, html: '<完整 HTML 正文>' })
    : replaceExample
  const lines = [
    DOC_CONTEXT_MARKER,
    JSON.stringify({
      requestId: turn.requestId,
      scope: mode,
      ...(scope.mode === 'document' && doc !== undefined ? { baseDocRevision: doc.revision } : {}),
      ranges: anchors,
      images,
    }),
  ]
  if (scope.mode !== 'ask' && doc !== undefined) {
    const priority = new Set([...anchors.map(anchor => anchor.blockId), ...images.map(image => image.blockId)])
    const outline = documentOutline(doc, scope.mode === 'document' ? undefined : LOCAL_OUTLINE_LIMIT, priority)
    lines.push(`【当前正文 · 只读，共 ${doc.blocks.length} 段${outline.truncated ? '，已截断' : ''}】`, outline.text)
    if (hasLocalTargets) {
      const targetDetails = targets.map(item => {
        if (item.kind === 'image') {
          const block = doc.blocks.find(b => b.id === item.image.blockId)
          const parentShell = parentShellSummary(block)
          return JSON.stringify({
            target: item.target,
            type: 'image',
            blockId: item.image.blockId,
            assetId: item.image.assetId,
            alt: item.image.alt,
            width: item.image.width,
            height: item.image.height,
            ...(parentShell ? { parent: parentShell } : {}),
          })
        }
        const a = item.anchor
        const block = doc.blocks.find(b => b.id === a.blockId)
        const type = targetKindLabel(item, block)
        const parentShell = a.domPath ? parentShellSummary(block) : undefined
        const sourceHtml = type === 'text'
          ? undefined
          : (a.domPath !== undefined || a.table !== undefined) && a.html !== undefined
            ? a.html.slice(0, 16000)
            : (block ? blockSourceHtml(block).slice(0, 16000) : '')
        return JSON.stringify({
          target: item.target,
          type,
          blockId: a.blockId,
          ...(parentShell ? { parent: parentShell } : {}),
          ...(a.table ? { table: a.table } : {}),
          quote: a.quote.slice(0, 400),
          ...(sourceHtml !== undefined ? { html: sourceHtml } : {}),
        })
      })
      lines.push('【被引用目标明细 · 仅修改下列 target，非调整区严禁改动】', targetDetails.join('\n'))
      const styleCss = documentStyleSummary(doc)
      if (styleCss) {
        lines.push('【当前文档全局样式 · 只读参考，请复用已有 class/变量，勿覆盖全局 body/html/.doc-sheet】', styleCss)
      }
    }
  }
  if (scope.mode === 'ask') {
    lines.push('【要求】只回答问题，不要提出编辑。')
  } else {
    lines.push(`【要求】需要改正文时，调用「${tool}」，参数为：${shape}。`
      // A host without a tool registry still reads the answer, so the fence is
      // the only path a write can take there.
      + '工具不可用时只输出一个 ```doc-edit-v1 围栏，内含该 JSON。')
    if (scope.mode === 'document') {
      lines.push(`【排版】${DOC_STYLE_GUIDE}`)
      lines.push(`【自检】若「${tool}」返回【HTML 预校验未通过】错误，请勿直接结束回复，必须根据错误列表自动修复 HTML/CSS 后重新调用「${tool}」直到通过。`)
      lines.push('【格式】不要在回复里粘贴 HTML 全文，用一两句话说明改了什么即可。')
    } else {
      lines.push('【精准局部改写】默认使用 mode="replace" 按 target 序号精准替换目标区域，无需抄写 blockId/requestId/版本号；非调整区由系统物理锁定，绝不会被误改或丢失。')
      lines.push('【文字选区】type="text" 时只改 quote 对应的那一句/那一段文字。改颜色、高亮、加粗时，html 只提交该选区的行内片段（如 <span style="color:#000">原句</span>；跨多行或多列表项时按原行数逐行输出并用换行分隔），不要重写整段或整块。')
      if (hasTableCol) {
        lines.push('【表格列改写】表格整列目标请传 cells 数组（与该列原有单元格数量严格一致），逐行替换该列单元格内容。')
      }
      if (hasImageTarget) {
        lines.push('【图片替换】图片目标若需重新生成配图，请先生成新图片再将本地图片路径或 data:image/* 传入 imageSrc（也可用 html 传内联 <svg>）。')
      }
      lines.push('【兜底重生成】仅当局部替换确实无法完成（如必须重构全局多栏布局或整篇风格）时，才允许使用 mode="regenerate"（必填 reason 说明原因与完整 html；已有托管图片可用 asset:<assetId> 保留，且非调整区内容严禁丢失或擅自修改）。')
      lines.push(`【自检】若「${tool}」返回校验错误，请根据报错自动修复后重新调用「${tool}」直到通过。`)
      lines.push('【格式】调用工具后用一两句话向用户说明改了什么即可，不要在回复正文里粘贴原始 HTML 或 JSON。')
    }
  }
  const finalText = lines.join('\n')
  if (finalText.length <= STATIC_HTML_CONTEXT_MAX_CHARS) return finalText
  // Keep instructions at the tail intact when static HTML ranged context exceeds 32KB
  const reqIdx = finalText.lastIndexOf('\n【要求】')
  if (reqIdx > 0) {
    const tail = finalText.slice(reqIdx)
    const headBudget = Math.max(512, STATIC_HTML_CONTEXT_MAX_CHARS - tail.length - 48)
    return `${finalText.slice(0, headBudget)}\n…（HTML 上下文已截断）${tail}`
  }
  return `${finalText.slice(0, STATIC_HTML_CONTEXT_MAX_CHARS - 32)}\n…（上下文已达 32KB 上限）`
}

