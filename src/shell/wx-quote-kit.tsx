/**
 * Reusable quoting & pick-to-edit toolkit for WeChat Article and Tietu studios.
 * Reuses the pure selection/table/sent-quote primitives from "工作台/创作"
 * (`doc-selection.ts`, `doc-sent-quotes.tsx`, `doc-chat-bridge.ts`) so WeChat
 * creation shares the same surgical quoting workflow without touching `DocCanvas`.
 */
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type RefObject,
  type ReactNode,
} from 'react'
import { docId } from '../shared/doc.js'
import {
  formatWxQuotesContext,
  WX_QUOTE_LIMITS,
  type WxQuoteItem,
  type WxQuoteKind,
} from '../shared/wx-quote.js'
import type { StudioApi } from './api.js'
import { chatFor } from './doc-chat-bridge.js'
import { buildDomTableGrid, computeElementLocator } from './doc-selection.js'
import {
  extractUserMessageMeta,
  loadSentQuotes,
  quoteKindMeta,
  saveSentQuotes,
  SentQuotesOverlay,
  type QuoteKind,
  type SentQuoteItem,
  type SentQuoteRecord,
} from './doc-sent-quotes.js'
import type { MirrorEntry } from './session-mirror.js'

const TRANSIENT_ATTRS_RE = /\s+data-(?:picked|attached|wx-flash)(?:="[^"]*")?/g

export function cleanOuterHtml(el: Element): string {
  return el.outerHTML.replace(TRANSIENT_ATTRS_RE, '')
}

export interface WxPickedTable {
  table: HTMLTableElement
  rowIndex: number
  colIndex: number
  rowCount: number
  colCount: number
  scope: 'cell' | 'row' | 'col' | 'table'
}

export interface WxPickedBlock {
  element: HTMLElement
  kind: Exclude<WxQuoteKind, 'text' | 'image' | 'table-row' | 'table-col' | 'table-cell'>
  parents: HTMLElement[]
  history: HTMLElement[]
  /** Optional override for non-body sheet blocks such as article title or digest. */
  fieldOverride?: 'title' | 'digest'
  textOverride?: string
}

export interface WxPickedImage {
  element: HTMLImageElement
  src: string
  alt: string
  isCover?: boolean
}

const WX_OBJECT_SELECTOR = 'table,blockquote,pre,figure,svg,details,ul,ol,li,section,div,h1,h2,h3,h4,h5,h6,p'
const WX_DIRECT_OBJECT_SELECTOR = 'blockquote,pre,figure,svg,details'

export function classifyWxObject(el: HTMLElement): WxPickedBlock['kind'] {
  const tag = el.nodeName.toLowerCase()
  if (tag === 'table') return 'table'
  if (tag === 'svg') return 'svg'
  if (tag === 'pre') return 'code'
  if (tag === 'blockquote') return 'callout'
  if (tag === 'section' || tag === 'figure') return 'card'
  return 'block'
}

function isOuterWrapperSection(el: HTMLElement, root: HTMLElement): boolean {
  const tag = el.nodeName.toLowerCase()
  if (tag !== 'section' && tag !== 'div') return false
  if (el.parentElement !== root) return false
  if (root.children.length === 1 && el.children.length > 0) return true
  return false
}

/** Collect selectable elements from innermost to outermost within `root`. */
export function findWxObjectChain(target: Element, root: HTMLElement): HTMLElement[] {
  const chain: HTMLElement[] = []
  let cur: Element | null = target
  while (cur && cur !== root && root.contains(cur)) {
    if (cur.matches(WX_OBJECT_SELECTOR)) {
      const el = cur as HTMLElement
      if (!isOuterWrapperSection(el, root)) {
        chain.push(el)
      }
    }
    cur = cur.parentElement
  }
  // Fallback: if nothing inner matched (e.g. direct text inside root wrapper section), include the wrapper itself.
  if (chain.length === 0 && target !== root && root.contains(target)) {
    const fallback = (target as HTMLElement).closest<HTMLElement>(WX_OBJECT_SELECTOR)
    if (fallback && fallback !== root && root.contains(fallback)) {
      chain.push(fallback)
    }
  }
  return chain
}

/**
 * Collect rich object blocks clickable even outside Pick Block mode
 * (blockquotes/callouts, code blocks, figures, SVGs, nested styled cards).
 */
export function findWxDirectObjectChain(target: Element, root: HTMLElement): HTMLElement[] {
  const chain: HTMLElement[] = []
  let cur: Element | null = target
  while (cur && cur !== root && root.contains(cur)) {
    const el = cur as HTMLElement
    const tag = el.nodeName.toLowerCase()
    const isDirect = el.matches(WX_DIRECT_OBJECT_SELECTOR)
      || (tag === 'section' && !isOuterWrapperSection(el, root) && el.hasAttribute('style'))
    if (isDirect) chain.push(el)
    cur = cur.parentElement
  }
  return chain
}

export function wxHoverLabel(el: HTMLElement, zh: boolean): string {
  const tag = el.nodeName.toLowerCase()
  if (tag === 'img') return zh ? '图片' : 'Image'
  if (tag === 'td' || tag === 'th') {
    const table = el.closest('table')
    if (table) {
      const grid = buildDomTableGrid(table as HTMLTableElement)
      const entry = grid.findCell(el)
      if (entry) {
        return zh
          ? `表格 · 第 ${entry.originRow + 1} 行 第 ${entry.originCol + 1} 列`
          : `Table · R${entry.originRow + 1}C${entry.originCol + 1}`
      }
    }
    return zh ? '表格单元格' : 'Table cell'
  }
  if (tag === 'table') return zh ? '表格' : 'Table'
  if (tag === 'svg') return zh ? 'SVG 图表' : 'SVG graphic'
  if (tag === 'pre') return zh ? '代码块' : 'Code'
  if (tag === 'blockquote') return zh ? '引用/提示块' : 'Callout'
  if (tag === 'p') return zh ? '段落' : 'Paragraph'
  if (/^h[1-6]$/.test(tag)) return zh ? `标题 (${tag.toUpperCase()})` : `Heading (${tag.toUpperCase()})`
  if (tag === 'ul' || tag === 'ol') return zh ? '列表' : 'List'
  if (tag === 'li') return zh ? '列表项' : 'List item'
  if (tag === 'figure') return zh ? '图文块' : 'Figure'
  if (tag === 'section') return zh ? '卡片/区块' : 'Section'
  if (tag === 'div') return zh ? '段落区块' : 'Block'
  return zh ? '区块' : 'Block'
}

export function wxObjectButtonLabel(kind: WxPickedBlock['kind'], zh: boolean): string {
  switch (kind) {
    case 'table': return zh ? '添加表格到对话' : 'Add table to chat'
    case 'svg': return zh ? '添加图表到对话' : 'Add graphic to chat'
    case 'card': return zh ? '添加卡片到对话' : 'Add card to chat'
    case 'grid': return zh ? '添加区块组到对话' : 'Add group to chat'
    case 'callout': return zh ? '添加提示块到对话' : 'Add callout to chat'
    case 'hero': return zh ? '添加封面到对话' : 'Add cover to chat'
    case 'code': return zh ? '添加代码到对话' : 'Add code to chat'
    default: return zh ? '添加区块到对话' : 'Add block to chat'
  }
}

export function wxTableScopeLabel(picked: WxPickedTable, zh: boolean): string {
  switch (picked.scope) {
    case 'row': return zh ? `添加第 ${picked.rowIndex + 1} 行到对话` : `Add row ${picked.rowIndex + 1}`
    case 'col': return zh ? `添加第 ${picked.colIndex + 1} 列到对话` : `Add col ${picked.colIndex + 1}`
    case 'cell': return zh ? '添加单元格到对话' : 'Add cell'
    default: return zh ? '添加表格到对话' : 'Add table to chat'
  }
}

export function buildWxTableQuote(
  root: HTMLElement,
  picked: WxPickedTable,
  zh: boolean,
): Omit<WxQuoteItem, 'id'> | undefined {
  const grid = buildDomTableGrid(picked.table)
  if (picked.scope === 'table') {
    const text = (picked.table.textContent ?? '').replace(/\s+/g, ' ').trim()
    const domPath = computeElementLocator(root, picked.table).path
    const html = cleanOuterHtml(picked.table)
    return {
      kind: 'table',
      quote: text.slice(0, WX_QUOTE_LIMITS.maxQuoteChars) || (zh ? '表格' : 'Table'),
      ...(html.length <= WX_QUOTE_LIMITS.maxHtmlChars ? { html } : {}),
      domPath,
      table: { scope: 'table', rowCount: grid.rows.length, colCount: grid.colCount },
      field: 'body',
    }
  }
  if (picked.scope === 'row') {
    const tr = grid.rows[picked.rowIndex]
    if (!tr) return undefined
    const cells = Array.from(tr.children).filter(el => el.nodeName.toLowerCase() === 'th' || el.nodeName.toLowerCase() === 'td')
    const quote = cells.map(c => (c.textContent ?? '').trim()).join(' | ')
      || (zh ? `表格第 ${picked.rowIndex + 1} 行` : `Table row ${picked.rowIndex + 1}`)
    const domPath = computeElementLocator(root, tr).path
    const html = cleanOuterHtml(tr)
    return {
      kind: 'table-row',
      quote: quote.slice(0, WX_QUOTE_LIMITS.maxQuoteChars),
      ...(html.length <= WX_QUOTE_LIMITS.maxHtmlChars ? { html } : {}),
      domPath,
      table: { scope: 'row', rowIndex: picked.rowIndex, rowCount: grid.rows.length, colCount: grid.colCount },
      field: 'body',
    }
  }
  if (picked.scope === 'col') {
    const colCells = grid.cellsInCol(picked.colIndex)
    if (colCells.length === 0) return undefined
    const quote = colCells.map(c => (c.textContent ?? '').trim()).join(' / ')
      || (zh ? `表格第 ${picked.colIndex + 1} 列` : `Table column ${picked.colIndex + 1}`)
    const domPath = computeElementLocator(root, picked.table).path
    const colHtml = colCells.map((c, idx) => `<!-- row ${idx + 1} -->${cleanOuterHtml(c)}`).join('\n')
    return {
      kind: 'table-col',
      quote: quote.slice(0, WX_QUOTE_LIMITS.maxQuoteChars),
      ...(colHtml.length <= WX_QUOTE_LIMITS.maxHtmlChars ? { html: colHtml } : {}),
      domPath,
      table: { scope: 'col', colIndex: picked.colIndex, rowCount: grid.rows.length, colCount: grid.colCount },
      field: 'body',
    }
  }
  const cell = grid.grid[picked.rowIndex]?.[picked.colIndex]?.cell
  if (!cell) return undefined
  const quote = (cell.textContent ?? '').trim()
    || (zh ? `第 ${picked.rowIndex + 1} 行第 ${picked.colIndex + 1} 列` : `R${picked.rowIndex + 1}C${picked.colIndex + 1}`)
  const domPath = computeElementLocator(root, cell).path
  const html = cleanOuterHtml(cell)
  return {
    kind: 'table-cell',
    quote: quote.slice(0, WX_QUOTE_LIMITS.maxQuoteChars),
    ...(html.length <= WX_QUOTE_LIMITS.maxHtmlChars ? { html } : {}),
    domPath,
    table: {
      scope: 'cell',
      rowIndex: picked.rowIndex,
      colIndex: picked.colIndex,
      rowCount: grid.rows.length,
      colCount: grid.colCount,
    },
    field: 'body',
  }
}

export function buildWxBlockQuote(
  root: HTMLElement,
  picked: WxPickedBlock,
  zh: boolean,
): Omit<WxQuoteItem, 'id'> | undefined {
  if (picked.fieldOverride) {
    const text = (picked.textOverride ?? '').trim()
    if (!text) return undefined
    return {
      kind: 'block',
      quote: text.slice(0, WX_QUOTE_LIMITS.maxQuoteChars),
      field: picked.fieldOverride,
    }
  }
  const el = picked.element
  if (!root.contains(el)) return undefined
  if (el.nodeName.toLowerCase() === 'table') {
    const grid = buildDomTableGrid(el as HTMLTableElement)
    return buildWxTableQuote(root, {
      table: el as HTMLTableElement,
      rowIndex: 0,
      colIndex: 0,
      rowCount: grid.rows.length,
      colCount: grid.colCount,
      scope: 'table',
    }, zh)
  }
  const text = (el.textContent ?? '').replace(/\s+/g, ' ').trim()
  const hasImgOrSvg = el.querySelector('img, svg') !== null
  if (!text && !hasImgOrSvg) return undefined
  const domPath = computeElementLocator(root, el).path
  const html = cleanOuterHtml(el)
  return {
    kind: picked.kind,
    quote: (text || (zh ? '[图文区块]' : '[Visual block]')).slice(0, WX_QUOTE_LIMITS.maxQuoteChars),
    ...(html.length <= WX_QUOTE_LIMITS.maxHtmlChars ? { html } : {}),
    domPath,
    field: 'body',
  }
}

function toSentQuoteItems(quotes: readonly WxQuoteItem[]): SentQuoteItem[] {
  return quotes.map(q => {
    if (q.kind === 'image') {
      return {
        kind: 'image' as const,
        refId: q.id,
        ordinal: q.image?.ordinal ?? 1,
        alt: q.image?.alt || q.quote,
      }
    }
    return {
      kind: 'text' as const,
      rangeId: q.id,
      quote: q.quote,
      objectKind: q.kind as Exclude<QuoteKind, 'image'>,
    }
  })
}

function newEntriesSince(
  entries: readonly MirrorEntry[],
  cursor: { lastEntry?: MirrorEntry; lastSeq?: number; fallbackCount: number },
): readonly MirrorEntry[] {
  if (cursor.lastEntry !== undefined) {
    const idx = entries.lastIndexOf(cursor.lastEntry)
    if (idx >= 0) return entries.slice(idx + 1)
  }
  if (cursor.lastSeq !== undefined) {
    const idx = entries.findIndex(entry => typeof entry.event.seq === 'number' && entry.event.seq > cursor.lastSeq!)
    if (idx >= 0) return entries.slice(idx)
    return []
  }
  return entries.slice(cursor.fallbackCount)
}

function findComposer(stage: HTMLElement): HTMLElement | undefined {
  const native = stage.querySelector<HTMLElement>('.ms-doc-chat-native') ?? stage
  const field = native.querySelector<HTMLElement>('[contenteditable="true"], textarea')
  if (!field) return undefined
  const stageBox = stage.getBoundingClientRect()
  const fieldBox = field.getBoundingClientRect()
  if (stageBox.height <= 0 || fieldBox.height <= 0) return undefined
  let current: HTMLElement | null = field
  let best: HTMLElement = field
  while (current && current !== native && native.contains(current)) {
    const rect = current.getBoundingClientRect()
    const topGap = fieldBox.top - rect.top
    if (rect.height > 0 && topGap >= 0 && topGap <= 36 && rect.height < stageBox.height * 0.55) {
      best = current
      const style = getComputedStyle(current)
      const hasFrame = Number.parseFloat(style.borderTopWidth) > 0
        || (style.boxShadow !== 'none' && style.boxShadow !== '')
      if (hasFrame && Number.parseFloat(style.borderTopLeftRadius) >= 8) {
        return current
      }
    } else if (topGap > 36) {
      break
    }
    current = current.parentElement
  }
  return best
}

function quoteSignature(item: Omit<WxQuoteItem, 'id'>): string {
  if (item.tietuCard) return `tietu-card:${item.tietuCard.cardId}`
  if (item.image?.isCover) return 'cover'
  if (item.table && item.domPath) {
    return `table:${item.table.scope}:${item.domPath.join('.')}:${item.table.rowIndex ?? ''}:${item.table.colIndex ?? ''}`
  }
  if (item.domPath && item.kind !== 'text') {
    return `dom:${item.kind}:${item.domPath.join('.')}`
  }
  return `${item.kind}:${item.field ?? ''}:${item.quote.replace(/\s+/g, ' ').trim()}`
}

async function dataUrlToFile(dataUrl: string, filename: string): Promise<File | undefined> {
  const match = /^data:(image\/(?:png|jpeg|webp));base64,(.+)$/i.exec(dataUrl)
  if (!match) return undefined
  try {
    const bytes = Uint8Array.from(atob(match[2]!), c => c.charCodeAt(0))
    const ext = match[1]!.toLowerCase() === 'image/png' ? 'png' : match[1]!.toLowerCase().split('/')[1] || 'jpg'
    return new File([bytes], `${filename}.${ext}`, { type: match[1]!.toLowerCase() })
  } catch {
    return undefined
  }
}

export interface UseWxQuotesOptions {
  api: StudioApi
  workId: string
  sessionId: string | undefined
  mode: 'article' | 'tietu'
  zh: boolean
}

export interface UseWxQuotesResult {
  quotes: readonly WxQuoteItem[]
  sentQuotes: readonly SentQuoteRecord[]
  notice: string
  clearNotice: () => void
  addQuote: (item: Omit<WxQuoteItem, 'id'>, imageDataUrl?: string) => Promise<boolean>
  removeQuote: (id: string) => Promise<void>
  clearQuotes: () => Promise<void>
  /** Prefix an instruction with staged quotes (for quick pills / offline fallback) and clear staged quotes. */
  buildPromptWithQuotes: (instruction: string) => { message: string; usedStaged: boolean }
  /** Resolve a sent quote item back to its original WxQuoteItem metadata (if from this session). */
  lookupQuoteMeta: (id: string) => WxQuoteItem | undefined
}

export function useWxQuotes({ api, workId, sessionId, mode, zh }: UseWxQuotesOptions): UseWxQuotesResult {
  const [quotes, setQuotes] = useState<WxQuoteItem[]>([])
  const [sentQuotes, setSentQuotes] = useState<SentQuoteRecord[]>(() => loadSentQuotes(sessionId))
  const [notice, setNotice] = useState('')
  const quotesRef = useRef<WxQuoteItem[]>([])
  quotesRef.current = quotes
  const fallbackContextRef = useRef<string>('')
  const attachedImageIdsRef = useRef<Set<string>>(new Set())
  const quoteMetaHistoryRef = useRef<Map<string, WxQuoteItem>>(new Map())
  const pendingSendRef = useRef<{
    cursor: { lastEntry?: MirrorEntry; lastSeq?: number; fallbackCount: number }
    consumed: boolean
    recordId?: string
    items: SentQuoteItem[]
  } | undefined>(undefined)

  useEffect(() => {
    setQuotes([])
    setSentQuotes(loadSentQuotes(sessionId))
    setNotice('')
    fallbackContextRef.current = ''
    attachedImageIdsRef.current.clear()
    pendingSendRef.current = undefined
  }, [workId, sessionId])

  // Watch host mirror so staged quotes automatically move into Cursor-style inline sent chips once sent.
  useEffect(() => {
    const port = api.mirror
    if (!port || !sessionId) return
    const check = () => {
      const pending = pendingSendRef.current
      if (!pending) return
      const entries = port.window(sessionId)?.entries ?? []
      const fresh = newEntriesSince(entries, pending.cursor)
      if (!pending.consumed) {
        const started = fresh.some(e => e.event.type === 'turn/start' || e.event.type === 'user/message')
        if (!started) return
        pending.consumed = true
        if (pending.items.length > 0) {
          const recordId = docId()
          pending.recordId = recordId
          const { messageId, messageText } = extractUserMessageMeta(fresh, 0)
          setSentQuotes(prev => {
            const next = [...prev, { id: recordId, messageId, messageText, items: pending.items }]
            saveSentQuotes(sessionId, next)
            return next
          })
        }
        attachedImageIdsRef.current.clear()
        fallbackContextRef.current = ''
        setQuotes([])
        return
      }
      if (pending.recordId) {
        const { messageId, messageText } = extractUserMessageMeta(fresh, 0)
        if (messageText || messageId) {
          const recordId = pending.recordId
          setSentQuotes(prev => {
            const target = prev.find(r => r.id === recordId)
            if (!target || (target.messageText === messageText && target.messageId === messageId)) return prev
            const next = prev.map(r => r.id === recordId
              ? { ...r, messageId: messageId ?? r.messageId, messageText: messageText || r.messageText }
              : r)
            saveSentQuotes(sessionId, next)
            return next
          })
        }
      }
    }
    const stop = port.subscribe(sessionId, check)
    return () => { stop() }
  }, [api.mirror, sessionId])

  const syncStagedToHost = useCallback(async (next: WxQuoteItem[], newImage?: { id: string; ordinal: number; dataUrl: string }) => {
    const chat = chatFor(workId)
    if (next.length === 0) {
      pendingSendRef.current = undefined
      if (fallbackContextRef.current) {
        chat.replace(fallbackContextRef.current, '')
        fallbackContextRef.current = ''
      }
      if (api.clearWxQuotes) {
        await api.clearWxQuotes(workId).catch(() => undefined)
      }
      return
    }

    let hostInjected = false
    if (api.prepareWxQuotes && sessionId) {
      try {
        const res = await api.prepareWxQuotes(workId, sessionId, next)
        hostInjected = res.hostInjected === true
      } catch {
        hostInjected = false
      }
    }

    if (hostInjected) {
      if (fallbackContextRef.current) {
        chat.replace(fallbackContextRef.current, '')
        fallbackContextRef.current = ''
      }
    } else if (sessionId) {
      // Fallback for hosts without `agent/pre-step`: carry concise context in composer (if bridge is mounted).
      const text = `\n${formatWxQuotesContext(next, mode, workId)}\n`
      const swapped = fallbackContextRef.current ? chat.replace(fallbackContextRef.current, text) : false
      if (swapped || chat.append(text)) {
        fallbackContextRef.current = text
      }
    }

    if (newImage && !attachedImageIdsRef.current.has(newImage.id)) {
      const file = await dataUrlToFile(newImage.dataUrl, `wx-image-${newImage.ordinal}`)
      if (file && chat.attach([file])) {
        attachedImageIdsRef.current.add(newImage.id)
      }
    }

    if (sessionId && api.mirror) {
      const entries = api.mirror.window(sessionId)?.entries ?? []
      const lastEntry = entries.at(-1)
      pendingSendRef.current = {
        cursor: {
          lastEntry,
          lastSeq: typeof lastEntry?.event.seq === 'number' ? lastEntry.event.seq : undefined,
          fallbackCount: entries.length,
        },
        consumed: false,
        items: toSentQuoteItems(next),
      }
    }
    chat.focus()
  }, [api, workId, sessionId, mode])

  const addQuote = useCallback(async (raw: Omit<WxQuoteItem, 'id'>, imageDataUrl?: string): Promise<boolean> => {
    const current = quotesRef.current
    if (current.length >= WX_QUOTE_LIMITS.maxItems) {
      setNotice(zh ? `最多同时引用 ${WX_QUOTE_LIMITS.maxItems} 处目标` : `Limit: ${WX_QUOTE_LIMITS.maxItems} references`)
      return false
    }
    const sig = quoteSignature(raw)
    if (current.some(item => quoteSignature(item) === sig)) {
      setNotice(zh ? '该内容已在引用列表中' : 'Already attached')
      return false
    }

    let item: WxQuoteItem = { ...raw, id: docId() }
    let imagePayload: { id: string; ordinal: number; dataUrl: string } | undefined
    if (item.kind === 'image') {
      const imgCount = current.filter(q => q.kind === 'image').length
      if (imgCount >= WX_QUOTE_LIMITS.maxImages) {
        setNotice(zh ? `最多引用 ${WX_QUOTE_LIMITS.maxImages} 张图片` : `Limit: ${WX_QUOTE_LIMITS.maxImages} images`)
        return false
      }
      const usedOrdinals = new Set(current.filter(q => q.kind === 'image').map(q => q.image?.ordinal ?? 0))
      const ordinal = [1, 2, 3, 4].find(n => !usedOrdinals.has(n)) ?? (imgCount + 1)
      item = {
        ...item,
        image: {
          ordinal,
          alt: item.image?.alt ?? '',
          ...(item.image?.src ? { src: item.image.src } : {}),
          ...(item.image?.isCover ? { isCover: true } : {}),
        },
      }
      const src = imageDataUrl || item.image?.src
      if (src && src.startsWith('data:image/')) {
        imagePayload = { id: item.id, ordinal, dataUrl: src }
      }
    }

    quoteMetaHistoryRef.current.set(item.id, item)
    const next = [...current, item]
    setQuotes(next)
    setNotice('')
    await syncStagedToHost(next, imagePayload)
    return true
  }, [syncStagedToHost, zh])

  const removeQuote = useCallback(async (id: string) => {
    attachedImageIdsRef.current.delete(id)
    const next = quotesRef.current.filter(q => q.id !== id)
    setQuotes(next)
    setNotice(next.length === 0 ? (zh ? '已移除引用，范围回到全文' : 'References cleared') : '')
    await syncStagedToHost(next)
  }, [syncStagedToHost, zh])

  const clearQuotes = useCallback(async () => {
    attachedImageIdsRef.current.clear()
    setQuotes([])
    setNotice(zh ? '已清空引用，范围回到全文' : 'References cleared')
    await syncStagedToHost([])
  }, [syncStagedToHost, zh])

  const buildPromptWithQuotes = useCallback((instruction: string): { message: string; usedStaged: boolean } => {
    const current = quotesRef.current
    if (current.length === 0) return { message: instruction, usedStaged: false }
    if (fallbackContextRef.current) {
      // Context already appended to composer; just return instruction so it isn't duplicated.
      return { message: instruction, usedStaged: true }
    }
    const summary = current.map((q, i) => {
      const meta = quoteKindMeta(q.kind, zh)
      const tag = q.tietuCard
        ? `卡片 #${q.tietuCard.index + 1}`
        : q.image?.isCover
          ? '封面图'
          : meta.label
      return `${i + 1}. [${tag}]「${q.quote.slice(0, 120)}」`
    }).join('\n')
    return {
      message: `【引用目标】\n${summary}\n${instruction}`,
      usedStaged: true,
    }
  }, [zh])

  const lookupQuoteMeta = useCallback((id: string) => {
    return quotesRef.current.find(q => q.id === id) ?? quoteMetaHistoryRef.current.get(id)
  }, [])

  return {
    quotes,
    sentQuotes,
    notice,
    clearNotice: () => setNotice(''),
    addQuote,
    removeQuote,
    clearQuotes,
    buildPromptWithQuotes,
    lookupQuoteMeta,
  }
}

/**
 * Floating quote dock above the native composer + Cursor-style inline sent quote chips.
 */
export function WxQuoteDock({
  stageRef,
  quotes,
  sentQuotes,
  zh,
  onLocateStaged,
  onLocateSent,
  onRemove,
  onClear,
}: {
  stageRef: RefObject<HTMLDivElement | null>
  quotes: readonly WxQuoteItem[]
  sentQuotes: readonly SentQuoteRecord[]
  zh: boolean
  onLocateStaged: (item: WxQuoteItem) => void
  onLocateSent: (item: SentQuoteItem) => void
  onRemove: (id: string) => void
  onClear: () => void
}): ReactNode {
  const [refsDock, setRefsDock] = useState<{ bottom: number; left: number; right: number }>()
  const hasRefs = quotes.length > 0

  useLayoutEffect(() => {
    if (!hasRefs) {
      setRefsDock(undefined)
      return
    }
    const stage = stageRef.current
    if (!stage) return
    const native = stage.querySelector<HTMLElement>('.ms-doc-chat-native')
    let tracked: HTMLElement | undefined
    let raf: number | undefined
    const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(() => scheduleMeasure()) : undefined

    const measure = () => {
      const composer = (tracked && tracked.isConnected && stage.contains(tracked)) ? tracked : findComposer(stage)
      if (!composer) {
        setRefsDock(undefined)
        return
      }
      if (composer !== tracked) {
        if (tracked) ro?.unobserve(tracked)
        tracked = composer
        ro?.observe(composer)
        mo?.disconnect()
      }
      const stageRect = stage.getBoundingClientRect()
      const compRect = composer.getBoundingClientRect()
      if (stageRect.height <= 0 || compRect.height <= 0) {
        setRefsDock(undefined)
        return
      }
      const bottom = Math.max(0, Math.round(stageRect.bottom - compRect.top)) + 6
      const left = Math.max(8, Math.round(compRect.left - stageRect.left))
      const right = Math.max(8, Math.round(stageRect.right - compRect.right))
      setRefsDock(prev => (prev && prev.bottom === bottom && prev.left === left && prev.right === right)
        ? prev
        : { bottom, left, right })
    }

    const scheduleMeasure = () => {
      if (raf !== undefined) return
      raf = requestAnimationFrame(() => {
        raf = undefined
        measure()
      })
    }

    const mo = typeof MutationObserver === 'function' ? new MutationObserver(() => scheduleMeasure()) : undefined
    measure()
    ro?.observe(stage)
    if (native) ro?.observe(native)
    if (!tracked) mo?.observe(stage, { childList: true, subtree: true })
    window.addEventListener('resize', scheduleMeasure)
    scheduleMeasure()
    return () => {
      if (raf !== undefined) cancelAnimationFrame(raf)
      window.removeEventListener('resize', scheduleMeasure)
      ro?.disconnect()
      mo?.disconnect()
    }
  }, [hasRefs, stageRef])

  return (
    <>
      <SentQuotesOverlay
        stageRef={stageRef}
        records={sentQuotes}
        zh={zh}
        onLocate={onLocateSent}
      />
      {hasRefs ? (
        <div
          className="dsh-wx-refs"
          data-wx-refs=""
          data-docked={refsDock !== undefined ? 'composer' : 'flow'}
          style={refsDock !== undefined ? { bottom: `${refsDock.bottom}px`, left: `${refsDock.left}px`, right: `${refsDock.right}px` } : undefined}
          aria-label={zh ? '已引用的修改目标' : 'Quoted targets'}
        >
          <div className="dsh-wx-refs-head">
            <span>
              {zh
                ? `已附 ${quotes.length} 处引用（下条消息自动携带）`
                : `${quotes.length} attached for next message`}
            </span>
            <button type="button" className="dsh-wx-refs-clear" data-action="wx-clear-quotes" onClick={onClear}>
              {zh ? '清空' : 'Clear'}
            </button>
          </div>
          <div className="dsh-wx-refs-list">
            {quotes.map((item, idx) => {
              const meta = quoteKindMeta(item.kind, zh)
              const badge = item.tietuCard
                ? `${meta.icon} ${zh ? `卡片 #${item.tietuCard.index + 1}` : `Card #${item.tietuCard.index + 1}`}`
                : item.image?.isCover
                  ? `✦ ${zh ? '封面' : 'Cover'}`
                  : item.kind === 'image'
                    ? `${meta.icon} ${zh ? `图片 ${item.image?.ordinal ?? 1}` : `Img ${item.image?.ordinal ?? 1}`}`
                    : item.kind === 'text'
                      ? `#${idx + 1}`
                      : `${meta.icon} ${meta.label}`
              const preview = Array.from(item.quote.replace(/\s+/g, ' ').trim()).slice(0, 32).join('')
              return (
                <div key={item.id} className="dsh-wx-chip" data-wx-quote-chip={item.kind} title={item.quote}>
                  <button type="button" onClick={() => onLocateStaged(item)}>
                    <span className="dsh-wx-chip-idx">{badge}</span>
                    <span className="dsh-wx-chip-text">{preview || meta.label}</span>
                  </button>
                  <button
                    type="button"
                    className="dsh-wx-chip-del"
                    aria-label={zh ? '移除引用' : 'Remove reference'}
                    onClick={() => onRemove(item.id)}
                  >
                    ×
                  </button>
                </div>
              )
            })}
          </div>
        </div>
      ) : null}
    </>
  )
}

/**
 * Floating pill selection/pick bar mirroring `DocReader`'s `.ms-doc-reader-bar`.
 */
export function WxFloatingQuoteBar({
  pos,
  zh,
  pickedTable,
  pickedBlock,
  pickedImage,
  onAdd,
  onTableScopeChange,
  onPickParent,
  onPickInner,
}: {
  pos: { top: number; left: number }
  zh: boolean
  pickedTable?: WxPickedTable
  pickedBlock?: WxPickedBlock
  pickedImage?: WxPickedImage
  onAdd: () => void
  onTableScopeChange: (scope: WxPickedTable['scope']) => void
  onPickParent: () => void
  onPickInner: () => void
}): ReactNode {
  const showScopes = Boolean(pickedTable)
  const showParent = Boolean(pickedBlock && pickedBlock.parents.length > 0)
  const showInner = Boolean(pickedBlock && pickedBlock.history.length > 0)
  const showAside = showScopes || showParent || showInner

  const primaryLabel = pickedTable
    ? wxTableScopeLabel(pickedTable, zh)
    : pickedImage
      ? (pickedImage.isCover ? (zh ? '添加封面到对话' : 'Add cover to chat') : (zh ? '添加图片到对话' : 'Add image to chat'))
      : pickedBlock
        ? wxObjectButtonLabel(pickedBlock.kind, zh)
        : (zh ? '添加到对话' : 'Add to chat')

  return (
    <div
      className="dsh-wx-float-bar"
      role="group"
      aria-label={zh ? '选区操作' : 'Selection actions'}
      data-wx-float-bar=""
      style={pos}
    >
      <button
        type="button"
        className="dsh-wx-float-add"
        data-action="wx-float-add"
        onMouseDown={e => { e.preventDefault(); e.stopPropagation(); onAdd() }}
        onClick={e => { if (e.detail === 0) onAdd() }}
      >
        {primaryLabel}
      </button>
      {showAside ? <span className="dsh-wx-float-rule" aria-hidden="true" /> : null}
      {showScopes && pickedTable ? (
        <div className="dsh-wx-float-scopes" role="radiogroup" aria-label={zh ? '表格范围' : 'Table scope'}>
          {(['cell', 'row', 'col', 'table'] as const).map(scope => (
            <button
              key={scope}
              type="button"
              className="dsh-wx-float-sub"
              role="radio"
              aria-checked={pickedTable.scope === scope}
              data-table-scope={scope}
              data-active={pickedTable.scope === scope ? 'true' : undefined}
              onMouseDown={e => {
                e.preventDefault()
                e.stopPropagation()
                onTableScopeChange(scope)
              }}
              onClick={e => { if (e.detail === 0) onTableScopeChange(scope) }}
            >
              {scope === 'cell' ? (zh ? '单元格' : 'Cell')
                : scope === 'row' ? (zh ? '整行' : 'Row')
                  : scope === 'col' ? (zh ? '整列' : 'Col')
                    : (zh ? '整表' : 'Table')}
            </button>
          ))}
        </div>
      ) : null}
      {showParent ? (
        <button
          type="button"
          className="dsh-wx-float-sub"
          data-action="wx-pick-parent"
          title={zh ? '扩大选中外层区块' : 'Select enclosing block'}
          onMouseDown={e => { e.preventDefault(); e.stopPropagation(); onPickParent() }}
          onClick={e => { if (e.detail === 0) onPickParent() }}
        >
          {zh ? '↑ 外层' : '↑ Parent'}
        </button>
      ) : null}
      {showInner ? (
        <button
          type="button"
          className="dsh-wx-float-sub"
          data-action="wx-pick-inner"
          title={zh ? '细化选中内层区块' : 'Select inner block'}
          onMouseDown={e => { e.preventDefault(); e.stopPropagation(); onPickInner() }}
          onClick={e => { if (e.detail === 0) onPickInner() }}
        >
          {zh ? '↓ 内层' : '↓ Inner'}
        </button>
      ) : null}
    </div>
  )
}

/**
 * Fullscreen image preview lightbox (double-click any image in article canvas).
 */
export function WxImageLightbox({
  image,
  zh,
  onToggleActual,
  onClose,
}: {
  image: { src: string; alt: string; actual: boolean }
  zh: boolean
  onToggleActual: () => void
  onClose: () => void
}): ReactNode {
  return (
    <div
      className="dsh-wx-lightbox"
      role="dialog"
      aria-modal="true"
      aria-label={zh ? '图片预览' : 'Image preview'}
      onClick={onClose}
    >
      <div className="dsh-wx-lightbox-tools" onClick={e => e.stopPropagation()}>
        <button type="button" onClick={onToggleActual}>
          {image.actual ? (zh ? '适应窗口' : 'Fit') : (zh ? '原始尺寸' : '100%')}
        </button>
        <button type="button" aria-label={zh ? '关闭' : 'Close'} onClick={onClose}>×</button>
      </div>
      <div className="dsh-wx-lightbox-stage" onClick={e => e.stopPropagation()}>
        <img
          src={image.src}
          alt={image.alt}
          data-actual={image.actual ? 'true' : 'false'}
          onDoubleClick={onToggleActual}
        />
      </div>
      <div className="dsh-wx-lightbox-foot" onClick={e => e.stopPropagation()}>
        {image.alt ? <span className="dsh-wx-lightbox-alt">{image.alt}</span> : null}
        <span className="dsh-wx-lightbox-hint">
          {zh ? '双击切换缩放 · 点击空白或按 Esc 关闭' : 'Double-click to zoom · Click outside or press Esc to close'}
        </span>
      </div>
    </div>
  )
}
