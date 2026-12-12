import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { ChatMarkdown, parseChatBlocks } from '../src/shell/chat-markdown.tsx'
import { toolSummaryOf, type MirrorRow } from '../src/shell/session-mirror.ts'

function html(text: string): string {
  return renderToStaticMarkup(<ChatMarkdown text={text} />)
}

describe('chat markdown', () => {
  it('splits an answer into headings, lists, quotes and code', () => {
    const blocks = parseChatBlocks([
      '# 标题',
      '一段话，**加粗**，*斜体*，`代码`。',
      '- 第一项',
      '- 第二项',
      '> 引用',
      '```ts',
      'const a = 1',
      '```',
    ].join('\n'))
    expect(blocks.map(block => block.kind)).toEqual(['heading', 'paragraph', 'list', 'quote', 'code'])
  })

  it('renders marks as elements instead of asterisks', () => {
    const output = html('这是**重点**，那是`code`。')
    expect(output).toContain('<strong>重点</strong>')
    expect(output).toContain('<code>code</code>')
    expect(output).not.toContain('**')
  })

  it('folds a long fenced block behind a summary', () => {
    const code = Array.from({ length: 20 }, (_, index) => `line ${index}`).join('\n')
    const output = html(['说明', '```json', code, '```'].join('\n'))
    expect(output).toContain('<details')
    expect(output).toContain('JSON')
    expect(output).toContain('20 行')
  })

  it('folds a long JSON paragraph instead of echoing braces', () => {
    const payload = JSON.stringify({ result: { items: Array.from({ length: 30 }, (_, index) => ({ index })) } })
    const output = html(`工具返回：\n\n${payload}`)
    expect(output).toContain('<details')
    expect(output).toContain('JSON')
  })

  it('keeps an unclosed marker literal', () => {
    const output = html('价格是 3 * 4 元')
    expect(output).toContain('3 * 4')
    expect(output).not.toContain('<em>')
  })

  it('summarises a payload tool result but keeps a sentence', () => {
    const payload: MirrorRow = { kind: 'tool', key: 't1', text: '{"ok":true,"count":3}', tool: 'read' }
    expect(toolSummaryOf(payload)).toBe('已返回数据')
    const prose: MirrorRow = { kind: 'tool', key: 't2', text: '已写入正文，共 3 段', tool: 'write' }
    expect(toolSummaryOf(prose)).toBe('已写入正文，共 3 段')
    const failed: MirrorRow = { kind: 'tool', key: 't3', text: '', tool: 'read', failed: true }
    expect(toolSummaryOf(failed)).toBe('调用失败')
  })
})
