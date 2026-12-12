/**
 * The conversation, read as a document rather than as source text.
 *
 * Model answers arrive as Markdown, and tool results often arrive as long
 * JSON. Drawn raw, both turn one reply into a wall of asterisks and braces.
 * This renderer keeps the meaning and drops the noise:
 *
 * - headings, lists, quotes and rules get their own element;
 * - `**bold**`, `*italic*`, `` `code` `` and `[label](url)` become real marks;
 * - a fenced block, or a paragraph that is plainly a JSON payload, is folded
 *   behind a one-line summary once it is long enough to bury the answer.
 *
 * Every child is a React node built from text; no HTML string is ever trusted,
 * so a payload echoed by a model cannot become markup.
 */
import type { ReactNode } from 'react'

export type ChatList = { kind: 'list'; ordered: boolean; items: { depth: number; text: string }[] }

export type ChatBlock =
  | { kind: 'paragraph'; text: string }
  | { kind: 'heading'; level: number; text: string }
  | ChatList
  | { kind: 'quote'; text: string }
  | { kind: 'code'; lang: string; text: string }
  | { kind: 'rule' }

const ATX = /^\s{0,3}(#{1,6})\s+(.*?)\s*#*\s*$/
const FENCE = /^\s{0,3}(?:```+|~~~+)\s*([\w+-]*)\s*$/
const RULE = /^\s{0,3}(?:-{3,}|\*{3,}|_{3,})\s*$/
const QUOTE = /^\s{0,3}>\s?(.*)$/
const ITEM = /^([ \t]*)(?:([-*+])|(\d{1,9})[.)])\s+(.*)$/
/** A block longer than this is folded on arrival. */
const FOLD_LINES = 12
const FOLD_CHARS = 520

function depthOf(indent: string): number {
  return Math.min(3, Math.floor(indent.replaceAll('\t', '  ').length / 2))
}

/**
 * Split one answer into display blocks. Unknown shapes stay paragraphs, so no
 * words are ever lost to a construct the parser does not recognise.
 */
export function parseChatBlocks(source: string): ChatBlock[] {
  const lines = source.replaceAll('\r\n', '\n').replaceAll('\r', '\n').split('\n')
  const blocks: ChatBlock[] = []
  let paragraph: string[] = []
  let list: ChatList | undefined
  let quote: string[] = []
  let fence: { lang: string; body: string[] } | undefined

  const flushParagraph = (): void => {
    const text = paragraph.join('\n').trim()
    paragraph = []
    if (text.length > 0) blocks.push({ kind: 'paragraph', text })
  }
  const flushList = (): void => {
    if (list !== undefined) blocks.push(list)
    list = undefined
  }
  const flushQuote = (): void => {
    const text = quote.join('\n').trim()
    quote = []
    if (text.length > 0) blocks.push({ kind: 'quote', text })
  }

  for (const line of lines) {
    if (fence !== undefined) {
      if (FENCE.test(line)) {
        blocks.push({ kind: 'code', lang: fence.lang, text: fence.body.join('\n') })
        fence = undefined
      } else fence.body.push(line)
      continue
    }
    const open = FENCE.exec(line)
    if (open !== null) {
      flushParagraph()
      flushList()
      flushQuote()
      fence = { lang: (open[1] ?? '').toLowerCase(), body: [] }
      continue
    }
    if (line.trim().length === 0) {
      flushParagraph()
      flushList()
      flushQuote()
      continue
    }
    const heading = ATX.exec(line)
    if (heading !== null) {
      flushParagraph()
      flushList()
      flushQuote()
      const text = (heading[2] ?? '').trim()
      if (text.length > 0) blocks.push({ kind: 'heading', level: (heading[1] ?? '#').length, text })
      continue
    }
    if (RULE.test(line)) {
      flushParagraph()
      flushList()
      flushQuote()
      blocks.push({ kind: 'rule' })
      continue
    }
    const quoted = QUOTE.exec(line)
    if (quoted !== null) {
      flushParagraph()
      flushList()
      quote.push(quoted[1] ?? '')
      continue
    }
    const item = ITEM.exec(line)
    if (item !== null) {
      flushParagraph()
      flushQuote()
      const ordered = item[3] !== undefined
      if (list === undefined || list.ordered !== ordered) {
        flushList()
        list = { kind: 'list', ordered, items: [] }
      }
      list.items.push({ depth: depthOf(item[1] ?? ''), text: (item[4] ?? '').trim() })
      continue
    }
    flushList()
    flushQuote()
    paragraph.push(line)
  }
  flushParagraph()
  flushList()
  flushQuote()
  if (fence !== undefined) blocks.push({ kind: 'code', lang: fence.lang, text: fence.body.join('\n') })
  return blocks
}

/**
 * Render one inline run as React nodes. Unclosed markers stay literal, which
 * is what makes a message that merely mentions `*` still readable.
 */
export function inlineNodes(source: string, prefix: string): ReactNode[] {
  const nodes: ReactNode[] = []
  let plain = ''
  let index = 0
  let serial = 0
  const flush = (): void => {
    if (plain.length === 0) return
    nodes.push(plain)
    plain = ''
  }
  while (index < source.length) {
    const char = source[index]
    if (char === '`') {
      const end = source.indexOf('`', index + 1)
      if (end > index + 1) {
        flush()
        nodes.push(<code key={`${prefix}-c${serial++}`}>{source.slice(index + 1, end)}</code>)
        index = end + 1
        continue
      }
    }
    if (char === '*' && source[index + 1] === '*') {
      const end = source.indexOf('**', index + 2)
      if (end > index + 2) {
        flush()
        nodes.push(<strong key={`${prefix}-b${serial++}`}>{inlineNodes(source.slice(index + 2, end), `${prefix}b${serial}`)}</strong>)
        index = end + 2
        continue
      }
    }
    if (char === '*') {
      const end = source.indexOf('*', index + 1)
      if (end > index + 1 && source[end + 1] !== '*') {
        flush()
        nodes.push(<em key={`${prefix}-i${serial++}`}>{inlineNodes(source.slice(index + 1, end), `${prefix}i${serial}`)}</em>)
        index = end + 1
        continue
      }
    }
    if (char === '[') {
      const match = /^\[([^[\]]+)]\((https?:\/\/[^)\s]+)\)/.exec(source.slice(index))
      if (match !== null) {
        flush()
        nodes.push(
          <a key={`${prefix}-a${serial++}`} href={match[2]} target="_blank" rel="noopener noreferrer">
            {inlineNodes(match[1] ?? '', `${prefix}a${serial}`)}
          </a>,
        )
        index += match[0].length
        continue
      }
    }
    plain += char
    index += 1
  }
  flush()
  return nodes
}

/** A long payload the model pasted back, rather than a sentence with braces. */
function looksLikeJson(text: string): boolean {
  const trimmed = text.trim()
  if (trimmed.length < 240) return false
  if (!/^[{[]/.test(trimmed) || !/[\]}]$/.test(trimmed)) return false
  return /"\s*:/.test(trimmed) || /","/.test(trimmed)
}

function prettyJson(text: string): string {
  try {
    return JSON.stringify(JSON.parse(text), null, 2)
  } catch {
    return text
  }
}

function CodeBlock({ lang, text }: { lang: string; text: string }): ReactNode {
  const lines = text.split('\n')
  const label = (lang.length > 0 ? lang : 'code').toUpperCase()
  const body = (
    <pre className="dsh-matrix-studio-md-pre">
      <code>{text}</code>
    </pre>
  )
  if (lines.length <= FOLD_LINES && text.length <= FOLD_CHARS) return body
  return (
    <details className="dsh-matrix-studio-md-code" data-folded="true">
      <summary>
        <span className="dsh-matrix-studio-md-code-lang">{label}</span>
        <span className="dsh-matrix-studio-md-code-lines">{lines.length} 行</span>
      </summary>
      {body}
    </details>
  )
}

function blockNode(block: ChatBlock, index: number): ReactNode {
  switch (block.kind) {
    case 'paragraph': {
      const text = block.text.trim()
      if (looksLikeJson(text)) return <CodeBlock key={`json-${index}`} lang="json" text={prettyJson(text)} />
      return <p key={index}>{inlineNodes(text, `p${index}`)}</p>
    }
    case 'heading': {
      const level = Math.min(6, Math.max(1, block.level))
      const Tag = `h${level}` as 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6'
      return <Tag key={index} data-level={level}>{inlineNodes(block.text, `h${index}`)}</Tag>
    }
    case 'list': {
      const Tag = block.ordered ? 'ol' : 'ul'
      return (
        <Tag key={index}>
          {block.items.map((item, position) => (
            <li key={position} style={item.depth > 0 ? { marginLeft: `${item.depth * 1.1}rem` } : undefined}>
              {inlineNodes(item.text, `l${index}-${position}`)}
            </li>
          ))}
        </Tag>
      )
    }
    case 'quote':
      return <blockquote key={index}>{inlineNodes(block.text, `q${index}`)}</blockquote>
    case 'code':
      return <CodeBlock key={index} lang={block.lang} text={block.text} />
    case 'rule':
      return <hr key={index} />
  }
}

/** One answer as rich text. Safe for any string a session window carries. */
export function ChatMarkdown({ text }: { text: string }): ReactNode {
  const blocks = parseChatBlocks(text)
  return <div className="dsh-matrix-studio-md">{blocks.map(blockNode)}</div>
}
