/**
 * How much of HTML a document may hold.
 *
 * The contract these tests pin down: every standard *content* tag survives,
 * including the ones the structured block model cannot address; and nothing
 * that executes, embeds, or reaches the network is ever stored.
 */
import { describe, expect, it } from 'vitest'
import {
  parseHtml, renderBody, renderDocument, sanitizeFragment, validateBody, validateDocHtml,
} from '../src/shared/doc-sanitize.ts'
import { DOC_TOOL_NAME, docToolName, type Body, type DocDocument } from '../src/shared/doc.ts'
import { DOC_TOOL_DEFINITION, HTML_TOOL_NAME, HTML_VOCABULARY, proposeDocEdit } from '../src/host/doc-tool.ts'

const doc = (bodies: Body[]): DocDocument => ({
  schemaVersion: 1, workId: 'w', format: 'html', lang: 'zh', revision: 1, epoch: 1, updatedAt: '',
  blocks: bodies.map((body, i) => ({ ...body, id: `b${i}`, revision: 1, author: 'human', updatedAt: '' })),
})

describe('a document keeps the standard tag vocabulary', () => {
  it('structures what the block model can express, and keeps the rest whole', () => {
    // The first group has a structured body kind; the second only a fragment.
    const structured = ['<p>x</p>', '<h1>x</h1>', '<h6>x</h6>', '<ul><li>x</li></ul>',
      '<table><tr><td>x</td></tr></table>', '<blockquote>x</blockquote>', '<pre>x</pre>', '<hr>']
    for (const html of structured) {
      const [body] = parseHtml(html)
      expect(body?.kind).not.toBe('html')
    }
    const kept = ['<dl><dt>词</dt><dd>释</dd></dl>', '<details><summary>展</summary><p>内</p></details>',
      '<figure><figcaption>注</figcaption></figure>', '<p><mark>高亮</mark></p>', '<p><kbd>⌘</kbd><sub>2</sub></p>',
      '<form><label for="a">名</label><input id="a" type="text"></form>',
      '<table><tr><td rowspan="2">跨行</td></tr></table>', '<ul><li>a<ul><li>b</li></ul></li></ul>']
    for (const html of kept) {
      const [body] = parseHtml(html)
      expect(body?.kind).toBe('html')
      // What is stored re-renders to markup, not to flattened text.
      expect(renderBody(body!)).toContain('<')
    }
    // A semantic wrapper with nothing of its own is pure grouping: unwrapping it
    // to its children loses no markup, and keeps per-paragraph editing.
    expect(parseHtml('<section><p>节</p></section>').map(body => body.kind)).toEqual(['paragraph'])
  })

  it('keeps every heading level as its own level', () => {
    for (const level of [1, 2, 3, 4, 5, 6] as const) {
      expect(parseHtml(`<h${level}>标题</h${level}>`)).toEqual([
        { kind: 'heading', level, leaf: { id: expect.any(String), runs: [{ text: '标题', marks: [] }] } },
      ])
    }
  })

  it('survives a round trip through storage', () => {
    const source = '<dl><dt>词</dt><dd>释</dd></dl><p>普通</p><p><mark>标记</mark></p>'
    const bodies = parseHtml(source)
    // Every body passes the validator the store runs on read, so a reopened
    // document holds exactly what was written.
    for (const body of bodies) expect(() => validateBody(body)).not.toThrow()
    const html = doc(bodies).blocks.map(block => renderBody(block)).join('')
    expect(html).toContain('<dl>')
    expect(html).toContain('<mark>')
    expect(renderDocument(doc(bodies), '标题')).toContain('<mark>')
  })
})

describe('nothing executable or remote is ever stored', () => {
  it('drops active subtrees whole, keeping safe styles, inline svg, and neighbours', () => {
    const out = sanitizeFragment('<div>keep<script>evil()</script><style>p{color:blue}@import url(https://evil.test/x.css);</style>'
      + '<iframe src="x"></iframe><svg viewBox="0 0 10 10"><foreignObject><p>bad</p></foreignObject><text>ok</text></svg>also</div>')
    expect(out).not.toMatch(/<script|<iframe|foreignObject|evil\.test|@import/i)
    expect(out).toContain('<style>p{color:blue}</style>')
    expect(out).toContain('<svg viewBox="0 0 10 10"><text>ok</text></svg>')
    expect(out).toContain('keep')
    expect(out).toContain('also')
  })

  it('strips every attribute that could act while keeping safe styling hooks', () => {
    const out = sanitizeFragment('<div><a href="javascript:evil()">a</a>'
      + '<input type="text" onfocus="evil()" formaction="https://x" style="color:red;background:url(https://evil.test/t.png);position:fixed" class="card doc-sheet" id="sec-1">'
      + '<span class="badge tone-info" id="intro" style="color:#2563eb">ok</span>'
      + '<img src="https://tracker.test/p.gif" alt="远"><img src="data:image/png;base64,AA" alt="近"></div>')
    expect(out).not.toMatch(/onfocus|javascript:|formaction|tracker\.test|evil\.test|position:fixed|doc-sheet|sec-1/)
    expect(out).toContain('class="card"')
    expect(out).toContain('class="badge tone-info"')
    expect(out).toContain('id="intro"')
    expect(out).toContain('style="color:#2563eb"')
    expect(out).toContain('data:image/png;base64,AA')
  })

  it('applies document themes and keeps styled hero headers without duplicating the title', () => {
    const bodies = parseHtml('<header class="hero theme-ocean"><h1>年度总结</h1><p class="lead">亮点回顾</p></header>'
      + '<div class="stats"><div class="stat"><span class="stat-value">99%</span><span class="stat-label">满意度</span></div></div>')
    const rendered = renderDocument(doc(bodies), '年度总结')
    expect(rendered).toContain('data-doc-style="ocean"')
    expect(rendered).toContain('class="hero theme-ocean"')
    expect(rendered).toContain('class="stats"')
    expect(rendered).not.toContain('class="doc-doc-title"')
  })

  it('hoists custom <style> blocks into <head> and supports SVG filters & markers', () => {
    const source = '<style>.kpi{background:#0b3d38;color:#fff;padding:12px}</style>'
      + '<div class="kpi">指标</div>'
      + '<svg viewBox="0 0 100 40"><defs><filter id="s"><feDropShadow dx="0" dy="2" stdDeviation="2" flood-opacity="0.2"/></filter>'
      + '<marker id="arr" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 Z"/></marker></defs>'
      + '<line x1="10" y1="20" x2="90" y2="20" stroke="#0b3d38" marker-end="url(#arr)" filter="url(#s)"/></svg>'
    const bodies = parseHtml(source)
    const rendered = renderDocument(doc(bodies), '图表')
    expect(rendered).toMatch(/<head>[\s\S]*<style>\.kpi\{background:#0b3d38;color:#fff;padding:12px\}<\/style><\/head>/)
    expect(rendered).toMatch(/<fedropshadow/i)
    expect(rendered).toContain('markerWidth="8"')
    expect(rendered).toContain('orient="auto"')
  })

  it('pre-validates HTML proposals to reject broken CSS, unclosed tags, and escaped markup', () => {
    expect(validateDocHtml('<style>.a{color:red</style><p>hi</p>').ok).toBe(false)
    expect(validateDocHtml('<style>.a{color:red}<p>hi</p>').ok).toBe(false)
    expect(validateDocHtml('<svg viewBox="0 0 10 10"><rect width="10" height="10"/>').ok).toBe(false)
    expect(validateDocHtml('<div class="banner">&lt;div style="max-width:780px"&gt;oops&lt;/div&gt;</div>').ok).toBe(false)
    // Escaped HTML inside <pre><code> is legitimate documentation, not an error.
    expect(validateDocHtml('<pre><code>&lt;div style="color:red"&gt;demo&lt;/div&gt;</code></pre>').ok).toBe(true)
    expect(() => proposeDocEdit({
      kind: 'document', requestId: 'req-1', baseDocRevision: 1,
      html: '<style>.broken{color:red</style><p>text</p>',
    })).toThrow(/花括号/)
    // Putting HTML markup into kind="ranges" replacementText would be escaped as literal text and break layout.
    expect(() => proposeDocEdit({
      kind: 'ranges', requestId: 'req-2',
      edits: [{ rangeId: 'r1', baseRevision: 1, replacementText: '<span style="background:#ffe066">4类可清单化的检查项</span>' }],
    })).toThrow(/kind="blocks"/)
    // Valid kind="blocks" passes pre-validation; broken HTML inside kind="blocks" is rejected.
    expect(() => proposeDocEdit({
      kind: 'blocks', requestId: 'req-3',
      blocks: [{ blockId: 'b1', baseRevision: 1, html: '<div class="stats"><div class="stat"><span class="stat-value">4</span></div></div>' }],
    })).not.toThrow()
    expect(() => proposeDocEdit({
      kind: 'blocks', requestId: 'req-4',
      blocks: [{ blockId: 'b1', baseRevision: 1, html: '<style>.a{color:red</style><p>bad</p>' }],
    })).toThrow(/花括号/)
  })

  it('rewrites an external link so it cannot reach back', () => {
    expect(sanitizeFragment('<p><a href="https://example.org">x</a></p>'))
      .toContain('rel="noopener noreferrer"')
  })

  it('refuses a fragment the store would have to repair on read', () => {
    for (const html of ['plain text', '<script>x</script>', '<p onclick="x()">a</p>', '']) {
      expect(() => validateBody({ kind: 'html', html })).toThrow()
    }
    // A legal fragment is accepted as-is.
    expect(() => validateBody({ kind: 'html', html: '<dl><dt>a</dt></dl>' })).not.toThrow()
  })
})

describe('each format names its own tool', () => {
  it('gives HTML a name distinct from the formats that will follow', () => {
    expect(HTML_TOOL_NAME).toBe(DOC_TOOL_NAME)
    expect(docToolName('html')).toBe(DOC_TOOL_NAME)
    const other = (['docx', 'pptx', 'wps-ap', 'feishu-doc', 'tencent-doc'] as const).map(docToolName)
    expect(new Set([DOC_TOOL_NAME, ...other]).size).toBe(6)
    for (const name of [DOC_TOOL_NAME, ...other]) expect(name).toMatch(/^[a-zA-Z0-9_-]+$/)
    for (const name of other) expect(name).not.toBe(DOC_TOOL_NAME)
  })

  it('says it writes an HTML document, and lists what it accepts', () => {
    // A model choosing between several format tools needs the format in the name
    // and the vocabulary in the description.
    expect(DOC_TOOL_DEFINITION.description).toContain('HTML')
    for (const word of ['dl', 'details', 'mark', 'input', 'colspan']) {
      expect(DOC_TOOL_DEFINITION.description).toContain(word)
    }
    expect(HTML_VOCABULARY).toContain('h1–h6')
    const html = (DOC_TOOL_DEFINITION.parameters as { properties: { html: { description: string } } })
      .properties.html.description
    expect(html).toContain('标准内容标签')
    // And it still says what is out of scope, so a refusal is predictable.
    expect(html).toContain('脚本')
  })
})
