import { describe, expect, it } from 'vitest'
import {
  docContextText, docId, parseProposal, type Body, type DocDocument, type DocSelection, type Proposal,
} from '../src/shared/doc.js'
import {
  applyRanges, leaves, leafText, parseHtml, renderBody, renderDocument, validateBody, validateSelection,
} from '../src/shared/doc-sanitize.js'

const now = '2026-01-01T00:00:00Z'
function documentOf(...bodies: Body[]): DocDocument {
  return {
    schemaVersion: 1, workId: 'work', revision: 8, epoch: 1, format: 'html', lang: 'zh-CN', updatedAt: now,
    blocks: bodies.map((body, i) => ({ ...body, id: `b${i}`, author: 'human', revision: 3, updatedAt: now })),
  }
}
function select(doc: DocDocument, ...positions: [number, number, number, number][]): DocSelection {
  return {
    id: docId(), workId: doc.workId, epoch: doc.epoch, revisionSnapshot: doc.revision, createdAt: now, images: [],
    ranges: positions.map(([block, index, start, end], i) => {
      const { id: blockId, revision: baseRevision } = doc.blocks[block]
      const leaf = leaves(doc.blocks[block])[index]
      return { rangeId: `r${i}`, blockId, leafId: leaf.id, baseRevision, start, end, quote: leafText(leaf).slice(start, end) }
    }),
  }
}
function edits(...texts: string[]): Extract<Proposal, { kind: 'ranges' }> {
  return {
    kind: 'ranges', requestId: 'req',
    edits: texts.map((replacementText, i) => ({ rangeId: `r${i}`, baseRevision: 3, replacementText })),
  }
}
const image: Body = { kind: 'image', assetId: 'a1', alt: '湖', caption: { id: 'caption', runs: [{ text: '山', marks: [] }] } }

describe('document whitelist', () => {
  it('rebuilds markup with fresh IDs, strips active subtrees and never trusts an imported image', () => {
    const html = `<section><p data-leaf=evil onclick="evil()">
      <b>甲</b><strong>乙</strong><i>字</i><a href="jav&#x61;script:evil()">文本</a>
      <script>evil</script><iframe src="https://evil"></iframe>
      <img src="https://evil" data-asset-id="evil"><a href="/evil">本地</a></p></section>`
    const [body] = parseHtml(html)
    const output = renderBody(body)
    expect(output).not.toMatch(/evil|onclick|<a |<img|script|iframe|data-/)
    expect(output).toContain('<strong>甲乙</strong><em>字</em>文本')
    expect(leaves(body)[0].id).not.toBe(leaves(parseHtml(html)[0])[0].id)
  })
  it('supports quoting and range edits inside rich HTML blocks', () => {
    const [hero] = parseHtml('<header class="hero theme-sunset"><h1>西湖十景</h1><p class="lead">苏堤春晓</p></header>')
    const doc = documentOf(hero)
    const selection: DocSelection = {
      id: docId(), workId: doc.workId, epoch: doc.epoch, revisionSnapshot: doc.revision, createdAt: now, images: [],
      ranges: [{ rangeId: 'r0', blockId: 'b0', leafId: 'b0', baseRevision: 3, start: 4, end: 8, quote: '苏堤春晓' }],
    }
    validateSelection(doc, selection)
    const changes = applyRanges(doc, selection, edits('断桥残雪'))
    expect(changes).toHaveLength(1)
    expect(renderBody(changes[0]!.body)).toContain('断桥残雪')
    expect(renderBody(changes[0]!.body)).toContain('class="hero theme-sunset"')
    // Spanning multiple cards with plain-text ranges must be refused so cards are never hollowed into empty shells.
    const [stats] = parseHtml('<div class="stats"><div class="stat">4类检查项</div><div class="stat">3种结论</div></div>')
    const statsDoc = documentOf(stats)
    const multi: DocSelection = {
      id: docId(), workId: statsDoc.workId, epoch: statsDoc.epoch, revisionSnapshot: statsDoc.revision, createdAt: now, images: [],
      ranges: [{ rangeId: 'r0', blockId: 'b0', leafId: 'b0', baseRevision: 3, start: 0, end: 9, quote: '4类检查项3种结论' }],
    }
    expect(() => applyRanges(statsDoc, multi, edits('合并文本'))).toThrow('invalid')
  })
  it('round trips semantic blocks, inline code, links, escaping, breaks and indentation', () => {
    const html = '<h3>标题</h3><blockquote><u>引</u><s>用</s></blockquote><pre><code>  a\n b</code></pre>' +
      '<ol><li>一<br>行</li><li><code>&lt;x&gt;</code></li></ol><table><tr><th>列</th></tr><tr><td>值</td></tr></table><hr>' +
      '<p><a href="https://EXAMPLE.org" title="&quot;">示例</a><a href="mailto:test@example.org">邮件</a></p>'
    const blocks = parseHtml(html)
    expect(blocks.map(b => b.kind)).toEqual(['heading', 'quote', 'code', 'list', 'table', 'hr', 'paragraph'])
    expect(blocks.flatMap(leaves).map(leafText)).toEqual(['标题', '引用', '  a\n b', '一\n行', '<x>', '列', '值', '示例邮件'])
    const output = blocks.map(b => renderBody(b)).join('')
    expect(output).toContain('href="https://example.org/" title="&quot;" rel="noopener noreferrer"')
    expect(parseHtml(output).map(b => renderBody(b)).join('')).toBe(output)
  })
  it('keeps structures the block model cannot express instead of refusing them', () => {
    // A nested list, a rowspan table and a definition list used to be rejected.
    // They are legal HTML an author may paste, so they are kept as one fragment
    // each rather than being flattened to text or failing the whole import.
    for (const input of ['<table><tr><td>x<td>y<tr><td>z</table>', '<table><tr><td rowspan=2>x</table>',
      '<ul><li>a<ul><li>b</ul></ul>', '<dl><dt>词</dt><dd>释</dd></dl>']) {
      const [body, ...rest] = parseHtml(input)
      expect(rest).toEqual([])
      expect(body?.kind).toBe('html')
      // The markup survives, so reopening the document shows what was pasted.
      expect(renderBody(body!)).toContain('<')
    }
    for (const input of ['<div>'.repeat(70), '<hr>'.repeat(2001), '字'.repeat(35000), '<!--' + 'x'.repeat(2 ** 21)]) {
      expect(() => parseHtml(input)).toThrow('too-large')
    }
    const leaf = { id: 'id', runs: [] }
    for (const value of [null, { kind: 'hr', html: 'x' }, { kind: 'heading', level: 7, leaf },
      { kind: 'list', ordered: false, items: [leaf, leaf] }, { ...image, assetId: '../file' },
      { kind: 'html', html: '<p onclick="x()">a</p>' }, { kind: 'html', html: 'plain' },
      ...[{ type: 'script' }, { type: 'link', href: 'javascript:foo' }].map(m =>
        ({ kind: 'paragraph', leaf: { id: 'id', runs: [{ text: 'x', marks: [m] }] } }))]) {
      expect(() => validateBody(value)).toThrow()
    }
  })
  it('exports escaped standalone HTML and resolves only local image data', () => {
    const doc = documentOf(image)
    const html = renderDocument(doc, '</title><script>', () => 'data:image/png;base64,AAAA')
    expect(html).toContain('<!doctype html>')
    expect(html).toContain('<title>&lt;/title&gt;&lt;script&gt;</title>')
    expect(html).toContain('<img src="data:image/png;base64,AAAA" alt="湖">')
    expect(html).toContain('class="doc-sheet"')
    expect(html).not.toMatch(/data-block|<script>|workId|assetId/)
    expect(renderBody(image, () => 'https://remote')).toBe('<p>山</p>')
  })
  it('renders an outline and anchors when multiple headings exist', () => {
    const doc = documentOf(...parseHtml('<h1>总览</h1><h2>第一节</h2><p>内容</p><h3>细节</h3><p>补充</p>'))
    const html = renderDocument(doc, '总览')
    expect(html).toContain('data-toc="true"')
    expect(html).toContain('class="doc-toc"')
    expect(html).toContain('href="#sec-2"')
    expect(html).toContain('<h2>第一节</h2>')
    expect(html).not.toContain('class="doc-doc-title"')
  })
})

describe('selection and atomic range edits', () => {
  it('uses UTF-16 projections but requires whole graphemes', () => {
    const doc = documentOf(...parseHtml('<p>A🌊湖<br>e\u0301👨‍👧</p>'))
    validateSelection(doc, select(doc, [0, 0, 1, 3], [0, 0, 3, 7]))
    for (const [start, end] of [[1, 2], [5, 6], [7, 9], [4, 5]]) {
      expect(() => validateSelection(doc, select(doc, [0, 0, start, end]))).toThrow('invalid')
    }
    expect(() => validateSelection(doc, select(doc, [0, 0, 0, 3], [0, 0, 1, 4]))).toThrow('invalid')
  })
  it('retains outer marks and the link intersection, edits right to left, and preserves empty containers', () => {
    const doc = documentOf(...parseHtml('<p><a href="https://a.test"><b>ABC</b><i>DEF</i></a> xyz</p>' +
      '<ul><li>一</li><li>二</li></ul><table><tr><td>三</td></tr></table>'))
    const original = structuredClone(doc)
    const s = select(doc, [0, 0, 1, 5], [0, 0, 7, 10], [1, 1, 0, 1], [2, 0, 0, 1])
    s.revisionSnapshot--
    const changes = applyRanges(doc, s, edits('<', 'longer', '', '四'))
    expect(doc).toEqual(original)
    expect(changes.map(c => c.blockId)).toEqual(['b0', 'b1', 'b2'])
    const link = '<a href="https://a.test/" rel="noopener noreferrer">'
    expect(renderBody(changes[0].body)).toBe(`<p>${link}<strong>A</strong></a>${link}&lt;</a>${link}<em>F</em></a> longer</p>`)
    expect(changes.flatMap(c => leaves(c.body)).map(leafText)).toEqual(['A<F longer', '一', '', '四'])
    expect(leaves(changes[1].body)[1].id).toBe(s.ranges[2].leafId)
  })
  it('requires exact ranges, revisions, epoch and quoted content without partial changes', () => {
    const doc = documentOf(...parseHtml('<p>相同</p><p>相同</p>'))
    const s = select(doc, [0, 0, 0, 2], [1, 0, 0, 2])
    for (const p of [edits('x'), edits('x', 'y', 'z'), edits('x', '\n')]) {
      expect(() => applyRanges(doc, s, p)).toThrow('invalid')
    }
    const p = edits('x', 'y')
    p.edits[1].baseRevision++
    expect(() => applyRanges(doc, s, p)).toThrow('stale')
    expect(() => validateSelection(doc, { ...s, epoch: 2 })).toThrow('stale')
    s.ranges[1].quote = '变了'
    expect(() => applyRanges(doc, s, edits('x', 'y'))).toThrow('stale')
    expect(leafText(leaves(doc.blocks[0])[0])).toBe('相同')
  })
  it('checks read-only images and selection limits', () => {
    const doc = documentOf(image, ...parseHtml('a'.repeat(4001)))
    const s = select(doc, [0, 0, 0, 1])
    s.images.push({ refId: 'ref', ordinal: 3, blockId: 'b0', baseRevision: 3, assetId: 'a1',
      alt: '湖', sha256: 'a'.repeat(64), mime: 'image/png', width: 100, height: 100 })
    expect(applyRanges(doc, s, edits('水'))[0].body).toMatchObject({ kind: 'image', assetId: 'a1', alt: '湖' })
    s.images[0].assetId = 'other'
    expect(() => applyRanges(doc, s, edits('水'))).toThrow('stale')
    expect(() => validateSelection(doc, select(doc, [1, 0, 0, 4001]))).not.toThrow()
    const images = Array.from({ length: 5 }, (_, i) => ({ ...s.images[0], refId: `ref${i}`, ordinal: i + 1 }))
    expect(() => validateSelection(doc, { ...s, images })).toThrow('too-large')
  })
})

describe('proposal envelope and prompt', () => {
  it('accepts only closed, complete proposals or an exclusive fallback fence', () => {
    const p = edits('')
    const fence = '```doc-edit-v1\n' + JSON.stringify(p) + '\n```'
    expect(parseProposal(fence)).toEqual(p)
    const full = { kind: 'document', requestId: 'r', baseDocRevision: 1, html: '<p>正文</p>' }
    expect(parseProposal(full)).toEqual(full)
    for (const invalid of ['普通回复', JSON.stringify(p), `说明\n${fence}`, fence + fence, { ...full, edits: [] },
      edits(), edits('a\nb'), { ...p, edits: [p.edits[0], p.edits[0]] }, { ...p, edits: [{ ...p.edits[0], start: 0 }] },
      { ...full, baseDocRevision: 0 }, { ...full, html: '字'.repeat(700000) }]) expect(parseProposal(invalid)).toBeNull()
  })
  it('quotes target text as JSON, bounds context, and keeps ask turns read-only', () => {
    const doc = documentOf(...parseHtml('<h1>概述</h1><p>"改"<br>写</p>' + `<p>${'字'.repeat(80)}</p>`.repeat(160)))
    const selection = select(doc, [1, 0, 0, 5])
    selection.ranges[0].html = 'SECRET'
    const turn = { requestId: 'req', workId: 'work', sessionId: 'SECRET', scope: { mode: 'ranges' as const, selection } }
    const context = docContextText(turn, doc)
    expect(context).toContain(JSON.stringify(selection.ranges[0].quote))
    expect(context).toContain('概述')
    // The turn names the tool it must call; the fallback fence is a tool-less host's path.
    expect(context).toContain('matrix_studio_edit_doc')
    expect(context).not.toContain('SECRET')
    // A long document is summarised rather than allowed to crowd out the request.
    expect(context).toContain('已截断')
    expect(context.length).toBeLessThan(12000)
    // An ask turn carries no protocol at all: it cannot be turned into an edit.
    const ask = docContextText({ ...turn, scope: { mode: 'ask', selection } }, doc)
    expect(ask).not.toContain('matrix_studio_edit_doc')
    expect(ask).not.toContain('baseDocRevision')
    // Without the document there is still a usable protocol.
    expect(docContextText(turn, undefined)).toContain(turn.requestId)
  })

  it('keeps the quoted passage in view when a long document is cut', () => {
    // 200 paragraphs of filler, and the range the user pointed at sits near the
    // end — past any character budget that starts from the top.
    const filler = Array.from({ length: 200 }, (_, i) => `<p>第${i + 1}段${'填充'.repeat(40)}</p>`).join('')
    const doc = documentOf(...parseHtml(`<p>开头</p>${filler}<p>要改的这一句</p>`))
    const tail = doc.blocks.at(-1)!
    const selection: DocSelection = {
      id: 's', workId: doc.workId, epoch: doc.epoch, revisionSnapshot: doc.revision,
      ranges: [{
        rangeId: 'r1', blockId: tail.id, leafId: leaves(tail)[0]!.id, baseRevision: tail.revision,
        start: 0, end: 6, quote: '要改的这一句',
      }],
      images: [], createdAt: '',
    }
    const context = docContextText({
      requestId: 'req', workId: doc.workId, sessionId: 's', scope: { mode: 'ranges', selection },
    }, doc)
    // The passage survives the budget, and the cut is stated once.
    expect(context).toContain('要改的这一句')
    expect(context).toContain('省略')
  })
})
