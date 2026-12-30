/**
 * Shared quote types and prompt-context formatting for WeChat Article & Tietu studios.
 * Mirrors the "工作台/创作" (`DocCanvas` / `DocReader`) quoting model for:
 * text selections, HTML blocks (heading/paragraph/callout/code/list/card/section),
 * tables (whole table, row, column, cell), images (inline images & cover), and tietu cards.
 */

export type WxQuoteKind =
  | 'text'
  | 'image'
  | 'table'
  | 'table-row'
  | 'table-col'
  | 'table-cell'
  | 'svg'
  | 'card'
  | 'grid'
  | 'callout'
  | 'hero'
  | 'code'
  | 'block'

export interface WxQuoteTableMeta {
  scope: 'table' | 'row' | 'col' | 'cell'
  rowIndex?: number
  colIndex?: number
  rowCount?: number
  colCount?: number
}

export interface WxQuoteItem {
  id: string
  kind: WxQuoteKind
  /** Human-readable excerpt shown in chips and prompt context. */
  quote: string
  /** Optional raw outerHTML snippet for surgical DOM / table / block / image replacement. */
  html?: string
  /** Deterministic child-element index path from the article editor root (for scroll/reveal). */
  domPath?: number[]
  /** Table coordinates when quoting a table, row, column, or cell. */
  table?: WxQuoteTableMeta
  /** Image metadata when quoting an article inline image, cover, or tietu card image. */
  image?: {
    ordinal: number
    alt: string
    src?: string
    isCover?: boolean
  }
  /** Target Tietu card metadata when quoting a specific card in Tietu Studio. */
  tietuCard?: {
    cardId: string
    index: number
    source: 'template' | 'upload' | 'ai-image'
  }
  /** Source section hint for Tietu text quotes (`shortTitle` | `description`). */
  field?: 'title' | 'digest' | 'body' | 'cover' | 'tietu-title' | 'tietu-desc' | 'tietu-card'
}

export const WX_QUOTE_LIMITS = {
  maxItems: 12,
  maxImages: 4,
  maxQuoteChars: 1200,
  maxHtmlChars: 12000,
} as const

export function wxQuoteKindLabel(kind: WxQuoteKind, zh = true): string {
  switch (kind) {
    case 'image': return zh ? '图片' : 'Image'
    case 'table': return zh ? '表格' : 'Table'
    case 'table-row': return zh ? '表格行' : 'Table row'
    case 'table-col': return zh ? '表格列' : 'Table col'
    case 'table-cell': return zh ? '单元格' : 'Cell'
    case 'svg': return zh ? '图表' : 'Chart'
    case 'card': return zh ? '卡片' : 'Card'
    case 'grid': return zh ? '区块组' : 'Group'
    case 'callout': return zh ? '提示块' : 'Callout'
    case 'hero': return zh ? '封面' : 'Cover'
    case 'code': return zh ? '代码块' : 'Code'
    case 'block': return zh ? '区块' : 'Block'
    default: return zh ? '文字' : 'Text'
  }
}

/** Validate and clamp untrusted quote payloads crossing the RPC boundary. */
export function normalizeWxQuotes(raw: unknown): WxQuoteItem[] {
  if (!Array.isArray(raw)) return []
  const validKinds = new Set<WxQuoteKind>([
    'text', 'image', 'table', 'table-row', 'table-col', 'table-cell',
    'svg', 'card', 'grid', 'callout', 'hero', 'code', 'block',
  ])
  const out: WxQuoteItem[] = []
  for (const item of raw) {
    if (out.length >= WX_QUOTE_LIMITS.maxItems) break
    if (!item || typeof item !== 'object' || Array.isArray(item)) continue
    const rec = item as Record<string, unknown>
    const id = typeof rec.id === 'string' && rec.id.trim().length > 0 ? rec.id.trim().slice(0, 80) : `q-${out.length + 1}`
    const kind = typeof rec.kind === 'string' && validKinds.has(rec.kind as WxQuoteKind)
      ? rec.kind as WxQuoteKind
      : 'text'
    const quote = typeof rec.quote === 'string' ? rec.quote.trim().slice(0, WX_QUOTE_LIMITS.maxQuoteChars) : ''
    if (!quote && kind !== 'image') continue

    const next: WxQuoteItem = { id, kind, quote: quote || '[图片]' }
    if (typeof rec.html === 'string' && rec.html.trim().length > 0) {
      next.html = rec.html.slice(0, WX_QUOTE_LIMITS.maxHtmlChars)
    }
    if (Array.isArray(rec.domPath) && rec.domPath.every(n => typeof n === 'number' && Number.isInteger(n) && n >= 0)) {
      next.domPath = rec.domPath.slice(0, 32) as number[]
    }
    if (rec.table && typeof rec.table === 'object' && !Array.isArray(rec.table)) {
      const t = rec.table as Record<string, unknown>
      const scope = t.scope === 'row' || t.scope === 'col' || t.scope === 'cell' || t.scope === 'table' ? t.scope : 'table'
      next.table = {
        scope,
        ...(typeof t.rowIndex === 'number' && Number.isInteger(t.rowIndex) && t.rowIndex >= 0 ? { rowIndex: t.rowIndex } : {}),
        ...(typeof t.colIndex === 'number' && Number.isInteger(t.colIndex) && t.colIndex >= 0 ? { colIndex: t.colIndex } : {}),
        ...(typeof t.rowCount === 'number' && Number.isInteger(t.rowCount) && t.rowCount > 0 ? { rowCount: t.rowCount } : {}),
        ...(typeof t.colCount === 'number' && Number.isInteger(t.colCount) && t.colCount > 0 ? { colCount: t.colCount } : {}),
      }
    }
    if (rec.image && typeof rec.image === 'object' && !Array.isArray(rec.image)) {
      const img = rec.image as Record<string, unknown>
      next.image = {
        ordinal: typeof img.ordinal === 'number' && Number.isInteger(img.ordinal) && img.ordinal >= 1 ? img.ordinal : 1,
        alt: typeof img.alt === 'string' ? img.alt.slice(0, 200) : '',
        ...(typeof img.src === 'string' && img.src.length > 0 && img.src.length <= 2048 ? { src: img.src } : {}),
        ...(img.isCover === true ? { isCover: true } : {}),
      }
    }
    if (rec.tietuCard && typeof rec.tietuCard === 'object' && !Array.isArray(rec.tietuCard)) {
      const tc = rec.tietuCard as Record<string, unknown>
      if (typeof tc.cardId === 'string' && tc.cardId.length > 0) {
        next.tietuCard = {
          cardId: tc.cardId.slice(0, 80),
          index: typeof tc.index === 'number' && Number.isInteger(tc.index) && tc.index >= 0 ? tc.index : 0,
          source: tc.source === 'upload' || tc.source === 'ai-image' ? tc.source : 'template',
        }
      }
    }
    if (
      rec.field === 'title' || rec.field === 'digest' || rec.field === 'body' || rec.field === 'cover'
      || rec.field === 'tietu-title' || rec.field === 'tietu-desc' || rec.field === 'tietu-card'
    ) {
      next.field = rec.field
    }
    out.push(next)
  }
  return out
}

/**
 * Format staged quotes into structured context instructions for the LLM.
 * Used both in host `agent/pre-step` injection and in composer fallback mode.
 */
export function formatWxQuotesContext(
  quotes: readonly WxQuoteItem[],
  mode: 'article' | 'tietu',
  workId: string,
): string {
  if (quotes.length === 0) return ''
  const lines: string[] = [
    '【用户本次精准引用的修改目标（指哪改哪）】',
    `共引用 ${quotes.length} 处目标。除非用户明确要求重写全文，否则**仅修改下方被引用的目标**，保持其余未引用段落、表格、图片与排版样式完全不变：`,
  ]
  for (let i = 0; i < quotes.length; i++) {
    const q = quotes[i]!
    const label = wxQuoteKindLabel(q.kind, true)
    const parts: string[] = [`${i + 1}. [${label}]`]
    if (q.table) {
      if (q.table.scope === 'row' && q.table.rowIndex !== undefined) {
        parts.push(`（第 ${q.table.rowIndex + 1} 行 / 共 ${q.table.rowCount ?? '?'} 行）`)
      } else if (q.table.scope === 'col' && q.table.colIndex !== undefined) {
        parts.push(`（第 ${q.table.colIndex + 1} 列 / 共 ${q.table.colCount ?? '?'} 列）`)
      } else if (q.table.scope === 'cell' && q.table.rowIndex !== undefined && q.table.colIndex !== undefined) {
        parts.push(`（第 ${q.table.rowIndex + 1} 行第 ${q.table.colIndex + 1} 列单元格）`)
      } else {
        parts.push(`（整张表格 ${q.table.rowCount ?? '?'}×${q.table.colCount ?? '?'}）`)
      }
    } else if (q.image) {
      parts.push(q.image.isCover ? '（文章封面图）' : `（正文图片 #${q.image.ordinal}）`)
    } else if (q.tietuCard) {
      parts.push(`（卡片 #${q.tietuCard.index + 1}，cardId: "${q.tietuCard.cardId}"）`)
    } else if (q.field === 'title') {
      parts.push('（文章标题）')
    } else if (q.field === 'digest') {
      parts.push('（文章摘要）')
    } else if (q.field === 'tietu-title') {
      parts.push('（贴图短标题）')
    } else if (q.field === 'tietu-desc') {
      parts.push('（贴图纯文本描述）')
    }
    lines.push(`${parts.join(' ')}：${q.quote}`)
    if (q.html) {
      lines.push(`   原始 HTML 片段：${q.html}`)
    }
  }
  if (mode === 'article') {
    const onlyDigest = quotes.every(q => q.field === 'digest')
    const onlyTitle = quotes.every(q => q.field === 'title')
    lines.push(
      '',
      `【局部改写执行要求】调用 \`wx_patch_article_html\`（workId: "${workId}"）时：`,
      ...(onlyDigest
        ? ['- 本次仅引用了「文章摘要」，请只传入 `workId` 与新的 `digest`（不超过 200 字，建议 80–115 字），**不要传入或改动 `html` 正文**！']
        : onlyTitle
          ? ['- 本次仅引用了「文章标题」，请只传入 `workId` 与新的 `title`（≤64 字），**不要传入或改动 `html` 正文**！']
          : ['- 优先使用 `edits: [{ targetSnippet, replacementHtml }]`（或单处 `targetSnippet` + `replacementHtml`）对上述引用片段做精确局部替换；若涉及表格整列/复杂跨节点修改，也可传入完整 `html` 但必须完整保留未引用部分。']),
      '- 若仅引用了图片并要求说明/问答，直接回答即可；若要求替换图片或配图说明，请用工具更新对应片段。',
    )
  } else {
    lines.push(
      '',
      `【局部改写执行要求】若修改单张卡片请调用 \`wx_update_tietu_card\`（workId: "${workId}"，传入对应 cardId）；若修改短标题/纯文本描述或多张卡片，请调用 \`wx_set_tietu_deck\` 并完整保留未引用卡片。`,
    )
  }
  return lines.join('\n')
}
