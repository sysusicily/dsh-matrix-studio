/**
 * Project a `.docx` binary package into `DocBlock[]` for `DocReader` and
 * `docContextText`, using native `w14:paraId` as stable block/leaf IDs.
 */
import { createHash } from 'node:crypto'
import type { Document as XmlDocument, Element as XmlElement } from '@xmldom/xmldom'
import type { Body, DocAuthor, DocBlock, Leaf, Mark, OoxmlOpaqueKind, Run } from '../../shared/doc.js'
import { validateBody } from '../../shared/doc-sanitize.js'
import { A_NS, R_NS, W_NS, WP_NS } from './docx-template.js'
import {
  directChildren, ensureParaIds, firstDirectChild, getBody, getParaId, parseXmlStrict,
  tableBlockId, unpackDocx,
} from './docx-ooxml.js'

const decoder = new TextDecoder('utf-8', { fatal: false })
const M_NS = 'http://schemas.openxmlformats.org/officeDocument/2006/math'
const C_NS = 'http://schemas.openxmlformats.org/drawingml/2006/chart'
const DGM_NS = 'http://schemas.openxmlformats.org/drawingml/2006/diagram'
const HEX_RE = /^[0-9A-Fa-f]{6}$/

export interface ProjectDocxOptions {
  author?: DocAuthor
  updatedAt?: string
  previous?: readonly DocBlock[]
  /** Optional callback to persist extracted embedded images into `DocAssets`. */
  registerImage?: (bytes: Uint8Array, mime: 'image/png' | 'image/jpeg' | 'image/webp') => Promise<string>
  /** Pre-parsed `word/document.xml` DOM (with `w14:paraId` already ensured) to avoid re-parsing. */
  xmlDoc?: XmlDocument
}

interface RelEntry {
  target: string
  external: boolean
}

function parseRelationships(parts: Record<string, Uint8Array>): Map<string, RelEntry> {
  const map = new Map<string, RelEntry>()
  const raw = parts['word/_rels/document.xml.rels']
  if (!raw) return map
  const doc = parseXmlStrict(decoder.decode(raw), 'word/_rels/document.xml.rels')
  const rels = doc.getElementsByTagName('Relationship')
  for (let i = 0; i < rels.length; i++) {
    const rel = rels[i]!
    const id = rel.getAttribute('Id')
    const target = rel.getAttribute('Target')
    if (id && target) {
      map.set(id, { target, external: rel.getAttribute('TargetMode') === 'External' })
    }
  }
  return map
}

function parseOrderedNumIds(parts: Record<string, Uint8Array>): Set<string> {
  const ordered = new Set<string>()
  const raw = parts['word/numbering.xml']
  if (!raw) return ordered
  try {
    const doc = parseXmlStrict(decoder.decode(raw), 'word/numbering.xml')
    const absOrdered = new Set<string>()
    const abstracts = doc.getElementsByTagNameNS(W_NS, 'abstractNum')
    for (let i = 0; i < abstracts.length; i++) {
      const abs = abstracts[i]!
      const absId = abs.getAttributeNS(W_NS, 'abstractNumId') ?? abs.getAttribute('w:abstractNumId')
      const lvl = firstDirectChild(abs, W_NS, 'lvl')
      const fmt = lvl ? firstDirectChild(lvl, W_NS, 'numFmt') : undefined
      const val = fmt?.getAttributeNS(W_NS, 'val') ?? fmt?.getAttribute('w:val') ?? ''
      if (absId && val !== 'bullet' && val !== 'none') absOrdered.add(absId)
    }
    const nums = doc.getElementsByTagNameNS(W_NS, 'num')
    for (let i = 0; i < nums.length; i++) {
      const num = nums[i]!
      const numId = num.getAttributeNS(W_NS, 'numId') ?? num.getAttribute('w:numId')
      const absRef = firstDirectChild(num, W_NS, 'abstractNumId')
      const refVal = absRef?.getAttributeNS(W_NS, 'val') ?? absRef?.getAttribute('w:val')
      if (numId && refVal && absOrdered.has(refVal)) ordered.add(numId)
    }
  } catch {
    // Ignore malformed numbering part; treat lists as unordered.
  }
  return ordered
}

function parseStyleHeadings(parts: Record<string, Uint8Array>): Map<string, 1 | 2 | 3 | 4 | 5 | 6> {
  const headings = new Map<string, 1 | 2 | 3 | 4 | 5 | 6>()
  const raw = parts['word/styles.xml']
  if (!raw) return headings
  try {
    const doc = parseXmlStrict(decoder.decode(raw), 'word/styles.xml')
    const styles = doc.getElementsByTagNameNS(W_NS, 'style')
    for (let i = 0; i < styles.length; i++) {
      const st = styles[i]!
      const id = st.getAttributeNS(W_NS, 'styleId') ?? st.getAttribute('w:styleId')
      if (!id) continue
      const pPr = firstDirectChild(st, W_NS, 'pPr')
      const outline = pPr ? firstDirectChild(pPr, W_NS, 'outlineLvl') : undefined
      const lvStr = outline?.getAttributeNS(W_NS, 'val') ?? outline?.getAttribute('w:val')
      if (lvStr !== undefined && lvStr !== null) {
        const n = Number.parseInt(lvStr, 10) + 1
        if (n >= 1 && n <= 6) {
          headings.set(id, n as 1 | 2 | 3 | 4 | 5 | 6)
          continue
        }
      }
      const nameEl = firstDirectChild(st, W_NS, 'name')
      const nameVal = (nameEl?.getAttributeNS(W_NS, 'val') ?? nameEl?.getAttribute('w:val') ?? id).toLowerCase()
      const m = /^(?:heading|标题)\s*([1-6])$/i.exec(nameVal) ?? /^heading([1-6])$/i.exec(id)
      if (m) headings.set(id, Number.parseInt(m[1]!, 10) as 1 | 2 | 3 | 4 | 5 | 6)
    }
  } catch {
    // Fallback to styleId pattern matching.
  }
  return headings
}

function detectOpaqueKind(para: XmlElement): { kind: OoxmlOpaqueKind; summary: string } | undefined {
  let hasDrawing = false
  let hasBlip = false
  const stack: XmlElement[] = []
  for (let c = para.firstChild; c; c = c.nextSibling) {
    if (c.nodeType === 1) stack.push(c as XmlElement)
  }
  while (stack.length > 0) {
    const el = stack.pop()!
    const ns = el.namespaceURI
    const name = el.localName
    if (ns === C_NS && name === 'chart') {
      return { kind: 'chart', summary: '原生 Word 图表 · 只读保护，导出 .docx 完整保留矢量图表与数据' }
    }
    if (ns === M_NS && (name === 'oMath' || name === 'oMathPara')) {
      return { kind: 'math', summary: '原生 OMML 数学公式 · 只读保护，导出 .docx 完整保留' }
    }
    if (ns === DGM_NS && name === 'relIds') {
      return { kind: 'smartart', summary: '原生 SmartArt 图形 · 只读保护，导出 .docx 完整保留' }
    }
    if (ns === W_NS && name === 'drawing') hasDrawing = true
    else if (ns === A_NS && name === 'blip') hasBlip = true
    for (let c = el.firstChild; c; c = c.nextSibling) {
      if (c.nodeType === 1) stack.push(c as XmlElement)
    }
  }
  if (hasDrawing && !hasBlip) {
    return { kind: 'drawing', summary: '原生矢量/浮动图形 · 只读保护，导出 .docx 完整保留' }
  }
  return undefined
}

function extractMarks(rPr: XmlElement | undefined, linkHref?: string): Mark[] {
  const marks: Mark[] = []
  if (rPr) {
    const isEnabled = (tag: string) => {
      const el = firstDirectChild(rPr, W_NS, tag)
      if (!el) return false
      const v = el.getAttributeNS(W_NS, 'val') ?? el.getAttribute('w:val')
      return v !== '0' && v !== 'false' && v !== 'none'
    }
    if (isEnabled('b')) marks.push({ type: 'strong' })
    if (isEnabled('i')) marks.push({ type: 'em' })
    if (isEnabled('u')) marks.push({ type: 'underline' })
    if (isEnabled('strike')) marks.push({ type: 'strike' })
    const colorEl = firstDirectChild(rPr, W_NS, 'color')
    const colorVal = colorEl?.getAttributeNS(W_NS, 'val') ?? colorEl?.getAttribute('w:val')
    if (colorVal && HEX_RE.test(colorVal) && colorVal.toUpperCase() !== '000000' && colorVal.toUpperCase() !== '1F2933') {
      marks.push({ type: 'color', hex: colorVal.toUpperCase() })
    }
    const hlEl = firstDirectChild(rPr, W_NS, 'highlight')
    const hlVal = hlEl?.getAttributeNS(W_NS, 'val') ?? hlEl?.getAttribute('w:val')
    if (hlVal && hlVal !== 'none') {
      marks.push({ type: 'highlight', color: hlVal })
    }
  }
  if (linkHref && /^(?:https?:|mailto:|#)/i.test(linkHref)) {
    marks.push({ type: 'link', href: linkHref })
  }
  return marks
}

function extractShadingHex(prEl: XmlElement | undefined): string | undefined {
  if (!prEl) return undefined
  const shd = firstDirectChild(prEl, W_NS, 'shd')
  if (!shd) return undefined
  const fill = shd.getAttributeNS(W_NS, 'fill') || shd.getAttribute('w:fill') || shd.getAttribute('fill')
  if (!fill || !HEX_RE.test(fill)) return undefined
  const upper = fill.toUpperCase()
  if (upper === 'FFFFFF' || upper === '000000') return undefined
  return upper
}

function extractLeaf(para: XmlElement, leafId: string, rels: Map<string, RelEntry>, cellBg?: string): Leaf {
  const runs: Run[] = []
  const pushRun = (r: XmlElement, linkHref?: string) => {
    const rPr = firstDirectChild(r, W_NS, 'rPr')
    const marks = extractMarks(rPr, linkHref)
    for (let child = r.firstChild; child; child = child.nextSibling) {
      if (child.nodeType !== 1) continue
      const el = child as XmlElement
      if (el.namespaceURI !== W_NS) continue
      if (el.localName === 't') {
        const text = el.textContent ?? ''
        if (text.length > 0) runs.push({ text, marks })
      } else if (el.localName === 'br' || el.localName === 'cr') {
        runs.push({ break: true })
      } else if (el.localName === 'tab') {
        runs.push({ text: '\t', marks })
      }
    }
  }
  for (let child = para.firstChild; child; child = child.nextSibling) {
    if (child.nodeType !== 1) continue
    const el = child as XmlElement
    if (el.namespaceURI !== W_NS) continue
    if (el.localName === 'r') {
      pushRun(el)
    } else if (el.localName === 'hyperlink') {
      const rId = el.getAttributeNS(R_NS, 'id') ?? el.getAttribute('r:id')
      const rel = rId ? rels.get(rId) : undefined
      const href = rel?.external ? rel.target : undefined
      for (const r of directChildren(el, W_NS, 'r')) pushRun(r, href)
    }
  }
  const pBg = extractShadingHex(firstDirectChild(para, W_NS, 'pPr'))
  const bg = cellBg ?? pBg
  return bg ? { id: leafId, runs, bg } : { id: leafId, runs }
}

function mimeFromTarget(target: string): 'image/png' | 'image/jpeg' | 'image/webp' | undefined {
  const lower = target.toLowerCase()
  if (lower.endsWith('.png')) return 'image/png'
  if (lower.endsWith('.jpg') || lower.endsWith('.jpeg')) return 'image/jpeg'
  if (lower.endsWith('.webp')) return 'image/webp'
  return undefined
}

/** Project a `.docx` binary or already-unpacked `parts` into structured `DocBlock[]` for `DocReader` & AI context. */
export async function projectDocx(
  source: Uint8Array | Record<string, Uint8Array>,
  options: ProjectDocxOptions = {},
): Promise<DocBlock[]> {
  const parts = source instanceof Uint8Array ? unpackDocx(source) : source
  const xmlDoc = options.xmlDoc ?? parseXmlStrict(decoder.decode(parts['word/document.xml']), 'word/document.xml')
  if (!options.xmlDoc) ensureParaIds(xmlDoc)
  const rels = parseRelationships(parts)
  const orderedNums = parseOrderedNumIds(parts)
  const styleHeadings = parseStyleHeadings(parts)
  const body = getBody(xmlDoc)

  const prevById = new Map((options.previous ?? []).map(b => [b.id, b]))
  const author = options.author ?? 'import'
  const updatedAt = options.updatedAt ?? new Date().toISOString()

  const rawBlocks: Array<{ id: string; body: Body }> = []
  const registeredByTarget = new Map<string, string>()
  let tableIdx = 0

  for (let child = body.firstChild; child; child = child.nextSibling) {
    if (child.nodeType !== 1) continue
    const el = child as XmlElement
    if (el.namespaceURI !== W_NS) continue

    if (el.localName === 'sdt') {
      const firstP = el.getElementsByTagNameNS(W_NS, 'p')[0]
      const id = (firstP ? getParaId(firstP) : undefined) ?? `sdt-${rawBlocks.length + 1}`
      rawBlocks.push({
        id,
        body: { kind: 'opaque', ooxmlKind: 'sdt', summary: '原生内容控件 (SDT) · 只读保护，导出 .docx 完整保留' },
      })
      continue
    }

    if (el.localName === 'tbl') {
      const id = tableBlockId(el, tableIdx++)
      const trs = directChildren(el, W_NS, 'tr')
      if (trs.length === 0) continue
      const firstRowPr = firstDirectChild(trs[0]!, W_NS, 'trPr')
      const headers = Boolean(firstRowPr && firstDirectChild(firstRowPr, W_NS, 'tblHeader'))
      const rowArrays: Leaf[][] = []
      let maxCols = 0
      for (const tr of trs) {
        const tcs = directChildren(tr, W_NS, 'tc')
        const cells: Leaf[] = []
        for (let ci = 0; ci < tcs.length; ci++) {
          const tc = tcs[ci]!
          const p = firstDirectChild(tc, W_NS, 'p')
          const cellParaId = p ? getParaId(p) : undefined
          const cellId = cellParaId ? `${cellParaId}-L` : `${id}-r${rowArrays.length}-c${ci}`
          const cellBg = extractShadingHex(firstDirectChild(tc, W_NS, 'tcPr'))
          cells.push(p ? extractLeaf(p, cellId, rels, cellBg) : (cellBg ? { id: cellId, runs: [], bg: cellBg } : { id: cellId, runs: [] }))
        }
        maxCols = Math.max(maxCols, cells.length)
        if (cells.length > 0) rowArrays.push(cells)
      }
      if (maxCols === 0 || rowArrays.length === 0) continue
      // Normalize ragged rows (e.g. merged cells) so validateBody's rectangular invariant holds.
      for (let r = 0; r < rowArrays.length; r++) {
        while (rowArrays[r]!.length < maxCols) {
          rowArrays[r]!.push({ id: `${id}-pad-${r}-${rowArrays[r]!.length}`, runs: [] })
        }
      }
      rawBlocks.push({ id, body: { kind: 'table', headers, rows: rowArrays } })
      continue
    }

    if (el.localName !== 'p') continue
    const paraId = getParaId(el)!

    // 1. Opaque native objects (charts, math, SmartArt, non-image drawings)
    const opaque = detectOpaqueKind(el)
    if (opaque) {
      rawBlocks.push({ id: paraId, body: { kind: 'opaque', ooxmlKind: opaque.kind, summary: opaque.summary } })
      continue
    }

    // 2. Embedded raster image paragraph
    const blips = el.getElementsByTagNameNS(A_NS, 'blip')
    if (blips.length > 0) {
      const rId = blips[0]!.getAttributeNS(R_NS, 'embed') ?? blips[0]!.getAttribute('r:embed')
      const rel = rId ? rels.get(rId) : undefined
      const imgBytes = rel && !rel.external ? parts[`word/${rel.target}`] : undefined
      const mime = rel ? mimeFromTarget(rel.target) : undefined
      if (imgBytes && mime) {
        const docPr = el.getElementsByTagNameNS(WP_NS, 'docPr')[0]
        const alt = docPr?.getAttribute('descr') || docPr?.getAttribute('name') || 'Word 图片'
        let assetId = registeredByTarget.get(rel!.target)
        if (!assetId) {
          assetId = options.registerImage
            ? await options.registerImage(imgBytes, mime)
            : createHash('sha256').update(imgBytes).digest('hex')
          registeredByTarget.set(rel!.target, assetId)
        }
        rawBlocks.push({
          id: paraId,
          body: { kind: 'image', assetId, alt, caption: { id: `${paraId}-cap`, runs: [] } },
        })
        continue
      }
    }

    // 3. Page break -> visual divider
    const brs = el.getElementsByTagNameNS(W_NS, 'br')
    let isPageBreak = false
    for (let i = 0; i < brs.length; i++) {
      const t = brs[i]!.getAttributeNS(W_NS, 'type') ?? brs[i]!.getAttribute('w:type')
      if (t === 'page') { isPageBreak = true; break }
    }
    const leaf = extractLeaf(el, `${paraId}-L`, rels)
    if (isPageBreak && leaf.runs.every(r => 'break' in r || !r.text.trim())) {
      rawBlocks.push({ id: paraId, body: { kind: 'hr' } })
      continue
    }

    // 4. Paragraph styles: heading / list / quote / code / paragraph
    const pPr = firstDirectChild(el, W_NS, 'pPr')
    const pStyle = pPr ? firstDirectChild(pPr, W_NS, 'pStyle') : undefined
    const styleId = pStyle?.getAttributeNS(W_NS, 'val') ?? pStyle?.getAttribute('w:val') ?? ''
    const numPr = pPr ? firstDirectChild(pPr, W_NS, 'numPr') : undefined
    const numIdEl = numPr ? firstDirectChild(numPr, W_NS, 'numId') : undefined
    const numId = numIdEl?.getAttributeNS(W_NS, 'val') ?? numIdEl?.getAttribute('w:val')

    const headingLevel = styleHeadings.get(styleId)
      ?? (/^Heading([1-6])$/i.exec(styleId)?.[1] ? Number.parseInt(/^Heading([1-6])$/i.exec(styleId)![1]!, 10) as 1 | 2 | 3 | 4 | 5 | 6 : undefined)

    if (headingLevel) {
      rawBlocks.push({ id: paraId, body: { kind: 'heading', level: headingLevel, leaf } })
    } else if (numId && numId !== '0') {
      const ordered = orderedNums.has(numId)
      const prev = rawBlocks.at(-1)
      if (prev && prev.body.kind === 'list' && prev.body.ordered === ordered) {
        prev.body.items.push(leaf)
      } else {
        rawBlocks.push({ id: `list-${paraId}`, body: { kind: 'list', ordered, items: [leaf] } })
      }
    } else if (/quote/i.test(styleId)) {
      rawBlocks.push({ id: paraId, body: { kind: 'quote', leaf } })
    } else if (/code/i.test(styleId)) {
      rawBlocks.push({ id: paraId, body: { kind: 'code', leaf } })
    } else {
      rawBlocks.push({ id: paraId, body: { kind: 'paragraph', leaf } })
    }
  }

  if (rawBlocks.length === 0) {
    rawBlocks.push({ id: '00000001', body: { kind: 'paragraph', leaf: { id: '00000001-L', runs: [] } } })
  }

  return rawBlocks.map(({ id, body }) => {
    const cleanBody = validateBody(body)
    const prior = prevById.get(id)
    if (prior) {
      const { id: _i, revision, author: priorAuthor, updatedAt: priorUpdated, ...priorBody } = prior
      if (JSON.stringify(priorBody) === JSON.stringify(cleanBody)) {
        return { ...cleanBody, id, revision, author: priorAuthor, updatedAt: priorUpdated }
      }
      return { ...cleanBody, id, revision: revision + 1, author, updatedAt }
    }
    return { ...cleanBody, id, revision: 1, author, updatedAt }
  })
}
