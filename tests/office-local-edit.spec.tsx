// @vitest-environment happy-dom
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import sharp from 'sharp'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Context } from '@deepseek-ai/cordis'
import { apply } from '../src/host/index.ts'
import { createDocToolDefinition, DocProposalError } from '../src/host/doc-tool.ts'
import { DOC_CONTEXT_MARKER, docId, leafText, leaves, type Anchor, type Body, type DocDocument } from '../src/shared/doc.ts'
import {
  loadSentQuotes, mergeSentQuotes, recoverSentQuotesFromEntries, saveSentQuotes,
  type SentQuoteRecord,
} from '../src/shell/doc-sent-quotes.tsx'
import {
  extractManagedAssets, htmlBlockText, manualTextChange, parseHtml, renderBody, renderDocument, replaceSubtreeByPath,
  replaceTableCol, replaceTableRow, scopeBlockHtmlStyles, spliceTextAsInlineHtml, verifyNonAdjustedPreserved,
} from '../src/shared/doc-sanitize.ts'
import { selectionTurn } from '../src/shell/doc-context.ts'
import { buildDomTableGrid, captureTableScopeAnchor, sameLevelTextHost } from '../src/shell/doc-selection.ts'
import { DocReader, probeReaderLayout } from '../src/shell/doc-reader.tsx'
import type { StudioApi } from '../src/shell/api.ts'

const PNG_1X1_BASE64 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a8b8AAAAASUVORK5CYII='
const PNG_1X1_DATA_URL = `data:image/png;base64,${PNG_1X1_BASE64}`

const tempDirs: string[] = []

async function makeTempDir(prefix: string): Promise<string> {
  const dir = await mkdtemp(join(tmpdir(), prefix))
  tempDirs.push(dir)
  return dir
}

afterEach(async () => {
  await Promise.all(tempDirs.splice(0).map(dir => rm(dir, { recursive: true, force: true })))
})

describe('office HTML local edit — shared guards & AST replacement', () => {
  it('replaces a single card subtree by DOM path while keeping siblings byte-identical', () => {
    const original = '<div class="grid-3"><div class="card"><h3>卡片一</h3><p>保留原文一</p></div><div class="card"><h3>卡片二</h3><p>旧内容</p></div><div class="card"><h3>卡片三</h3><p>保留原文三</p></div></div>'
    const res = replaceSubtreeByPath(
      original,
      { path: [1], tag: 'div' },
      '<div class="card card-accent"><h3>卡片二（新）</h3><p>升级后的内容</p></div>',
      'blk-grid',
    )
    expect(res.ok).toBe(true)
    if (!res.ok) return
    expect(res.html).toContain('<div class="card"><h3>卡片一</h3><p>保留原文一</p></div>')
    expect(res.html).toContain('<div class="card card-accent"><h3>卡片二（新）</h3><p>升级后的内容</p></div>')
    expect(res.html).toContain('<div class="card"><h3>卡片三</h3><p>保留原文三</p></div>')
  })

  it('replaces a table row and rejects mismatched logical column width', () => {
    const tableBody = parseHtml('<table class="table-striped"><thead><tr><th>指标</th><th>Q1</th><th>Q2</th></tr></thead><tbody><tr><td>营收</td><td>100</td><td>120</td></tr><tr><td>利润</td><td>20</td><td>30</td></tr></tbody></table>')[0]!
    const bad = replaceTableRow(tableBody, { scope: 'row', rowIndex: 1 }, '<tr><td>营收</td><td>999</td></tr>', 'blk-t')
    expect(bad.ok).toBe(false)
    if (!bad.ok) expect(bad.reason).toContain('列')

    const ok = replaceTableRow(tableBody, { scope: 'row', rowIndex: 1 }, '<tr style="background:#fef3c7"><td>总营收</td><td>180</td><td>210</td></tr>', 'blk-t')
    expect(ok.ok).toBe(true)
    if (!ok.ok) return
    const html = ok.body.kind === 'html' ? ok.body.html : ''
    expect(html).toContain('总营收')
    expect(html).toContain('180')
    expect(html).toContain('利润')
    expect(html).toMatch(/<tr\b[^>]*style="[^"]*background:#fef3c7[^"]*"/)
  })

  it('replaces a logical table column across rows (with colspan) and preserves other columns', () => {
    const tableBody = parseHtml('<table class="table-accent"><tr><th>项目</th><th>预算</th><th>状态</th></tr><tr><td>研发</td><td>50万</td><td>进行中</td></tr><tr><td>市场</td><td>30万</td><td>待启动</td></tr></table>')[0]!
    const wrongLen = replaceTableCol(tableBody, { scope: 'col', colIndex: 1 }, ['新预算'], 'blk-t')
    expect(wrongLen.ok).toBe(false)

    const ok = replaceTableCol(tableBody, { scope: 'col', colIndex: 1 }, ['预算（万元）', '<strong>65万</strong>', '40万'], 'blk-t')
    expect(ok.ok).toBe(true)
    if (!ok.ok) return
    const html = ok.body.kind === 'html' ? ok.body.html : ''
    expect(html).toContain('预算（万元）')
    expect(html).toContain('<strong>65万</strong>')
    expect(html).toContain('40万')
    // Non-adjusted columns survive untouched
    expect(html).toContain('研发')
    expect(html).toContain('进行中')
    expect(html).toContain('待启动')
  })

  it('scopes local <style> rules to [data-block] and blocks global selectors', () => {
    const ok = scopeBlockHtmlStyles('<style>.badge{color:#e11d48}@media (max-width:600px){.badge{font-size:12px}}</style><div class="badge">新</div>', 'blk-9')
    expect(ok.ok).toBe(true)
    if (ok.ok) {
      expect(ok.html).toContain('[data-block="blk-9"] .badge{color:#e11d48}')
      expect(ok.html).toContain('@media (max-width:600px){[data-block="blk-9"] .badge{font-size:12px}}')
    }
    const bad = scopeBlockHtmlStyles('<style>body{background:#000}</style><p>x</p>', 'blk-9')
    expect(bad.ok).toBe(false)
    if (!bad.ok) expect(bad.reason).toContain('全局选择器')
  })

  it('supports managed asset:<sha256> image references in HTML blocks and renderDocument', () => {
    const digest = 'a'.repeat(64)
    const bodies = parseHtml(`<div class="card"><img src="asset:${digest}" alt="架构图"><p>说明</p></div>`)
    expect(extractManagedAssets(bodies)).toEqual([digest])
    const doc: DocDocument = {
      schemaVersion: 1, workId: 'w1', format: 'html', lang: 'zh-CN', revision: 1, epoch: 1, updatedAt: '',
      blocks: bodies.map((b, i) => ({ ...b, id: `b${i}`, revision: 1, author: 'agent', updatedAt: '' })),
    }
    const rendered = renderDocument(doc, '测试', id => id === digest ? PNG_1X1_DATA_URL : '', { annotate: true })
    expect(rendered).toContain(`src="${PNG_1X1_DATA_URL}"`)
    expect(rendered).toContain(`data-asset="${digest}"`)
  })

  it('verifies non-adjusted regions are preserved during fallback regeneration', () => {
    const digest = 'b'.repeat(64)
    const bodies = parseHtml(`<h1>核心报告</h1><p>第一章固定内容不可丢失。</p><div class="card"><img src="asset:${digest}" alt="图"></div><p>待修改段落。</p>`)
    const doc: DocDocument = {
      schemaVersion: 1, workId: 'w1', format: 'html', lang: 'zh-CN', revision: 1, epoch: 1, updatedAt: '',
      blocks: bodies.map((b, i) => ({ ...b, id: `b${i}`, revision: 1, author: 'agent', updatedAt: '' })),
    }
    const edited = new Set(['b3'])
    const dropped = verifyNonAdjustedPreserved(doc, parseHtml('<h1>核心报告</h1><p>修改后的段落。</p>'), edited)
    expect(dropped.ok).toBe(false)
    if (!dropped.ok) {
      expect(dropped.missingTexts.some(t => t.includes('第一章固定内容'))).toBe(true)
      expect(dropped.missingAssets).toContain(digest)
    }
    const intact = verifyNonAdjustedPreserved(
      doc,
      parseHtml(`<h1>核心报告</h1><p>第一章固定内容不可丢失。</p><div class="card"><img src="asset:${digest}" alt="图"></div><p>修改后的新段落。</p>`),
      edited,
    )
    expect(intact.ok).toBe(true)
  })
})

describe('office HTML local edit — host tool execution & image regeneration', () => {
  it('commits simplified mode="replace" edits atomically with author="agent" and supports local image file replacement', async () => {
    const profile = await makeTempDir('dsh-office-local-')
    const ctx = new Context()
    const remote = apply(ctx, { profileDir: profile })
    const { work } = await remote.createDocWork('op-create', 'html', '项目复盘', 'sess-local')
    const pngBytes = await sharp({ create: { width: 4, height: 4, channels: 3, background: { r: 37, g: 99, b: 235 } } }).png().toBuffer()
    const initialAsset = await remote.store.docs.importDocImage(work.id, `data:image/png;base64,${pngBytes.toString('base64')}`)

    const now = new Date().toISOString()
    const seeded = await remote.saveDocStructure(work.id, 'op-seed', 1, 1, [
      ...parseHtml('<div class="grid-2"><div class="card"><h3>左卡</h3><p>左卡不动</p></div><div class="card"><h3>右卡</h3><p>旧右卡</p></div></div>')
        .map(b => ({ ...b, id: docId(), revision: 1, author: 'human' as const, updatedAt: now })),
      {
        kind: 'image' as const,
        id: docId(),
        revision: 1,
        author: 'human' as const,
        updatedAt: now,
        assetId: initialAsset.assetId,
        alt: '旧配图',
        caption: { id: docId(), runs: [{ text: '旧图注', marks: [] }] },
      },
    ])
    expect(seeded.status).toBe('accepted')
    const doc = await remote.readDoc(work.id)
    const gridBlock = doc.blocks[0]!
    const imgBlock = doc.blocks[1]!

    // Prepare a turn with both a subtree target (right card) and an image target
    const turn = selectionTurn(
      doc,
      work.id,
      'sess-local',
      [{
        rangeId: docId(),
        blockId: gridBlock.id,
        leafId: gridBlock.id,
        baseRevision: gridBlock.revision,
        start: 6,
        end: 11,
        quote: '右卡旧右卡',
        domPath: { path: [1], tag: 'div' },
        html: '<div class="card"><h3>右卡</h3><p>旧右卡</p></div>',
      }],
      [{
        refId: docId(),
        ordinal: 1,
        blockId: imgBlock.id,
        baseRevision: imgBlock.revision,
        assetId: initialAsset.assetId,
        sha256: initialAsset.sha256,
        mime: initialAsset.mime,
        width: initialAsset.width,
        height: initialAsset.height,
        alt: '旧配图',
      }],
    )
    expect(turn.scope.mode).toBe('ranges')
    await remote.prepareDocTurn(turn)

    // Write a local generated PNG file to simulate an image generation tool output
    const genDir = await makeTempDir('dsh-gen-img-')
    const genPngPath = join(genDir, 'generated.png')
    const genBytes = await sharp({ create: { width: 8, height: 8, channels: 3, background: { r: 16, g: 185, b: 129 } } }).png().toBuffer()
    await writeFile(genPngPath, genBytes)

    const tool = createDocToolDefinition(remote.store.docs)
    const result = await tool.execute({
      mode: 'replace',
      edits: [
        { target: 1, html: '<div class="card card-accent"><h3>右卡（更新）</h3><p>全新右卡</p></div>' },
        { target: 2, imageSrc: genPngPath, alt: '新科技风配图', caption: '新图注' },
      ],
    }, { sessionId: 'sess-local' }) as { applied?: boolean; revision?: number }

    expect(result.applied).toBe(true)
    expect(result.revision).toBe(3)
    const updated = await remote.readDoc(work.id)
    expect(updated.blocks[0]!.author).toBe('agent')
    expect(updated.blocks[0]!.kind === 'html' ? updated.blocks[0]!.html : '').toContain('左卡不动')
    expect(updated.blocks[0]!.kind === 'html' ? updated.blocks[0]!.html : '').toContain('全新右卡')
    expect(updated.blocks[1]!.kind).toBe('image')
    if (updated.blocks[1]!.kind === 'image') {
      expect(updated.blocks[1]!.alt).toBe('新科技风配图')
    }
  })

  it('blocks mode="regenerate" when non-adjusted content is dropped, and succeeds once preserved', async () => {
    const profile = await makeTempDir('dsh-office-regen-')
    const ctx = new Context()
    const remote = apply(ctx, { profileDir: profile })
    const { work } = await remote.createDocWork('op-create', 'html', '方案', 'sess-regen')
    await remote.writeDocBodies(work.id, 'op-seed', 1, parseHtml('<h1>标题不动</h1><p>核心保留段落。</p><p>需要改写的部分。</p>'), true)
    const doc = await remote.readDoc(work.id)
    const targetBlock = doc.blocks[2]!
    const leaf = targetBlock.kind === 'paragraph' ? targetBlock.leaf : undefined
    const turn = selectionTurn(doc, work.id, 'sess-regen', [{
      rangeId: docId(), blockId: targetBlock.id, leafId: leaf!.id, baseRevision: targetBlock.revision,
      start: 0, end: 8, quote: '需要改写的部分。',
    }], [])
    await remote.prepareDocTurn(turn)

    const tool = createDocToolDefinition(remote.store.docs)
    await expect(tool.execute({
      mode: 'regenerate',
      reason: '需要重新排版',
      html: '<h1>标题不动</h1><p>只剩新段落。</p>',
    }, { sessionId: 'sess-regen' })).rejects.toBeInstanceOf(DocProposalError)

    const ok = await tool.execute({
      mode: 'regenerate',
      reason: '需要重新排版为卡片',
      html: '<h1>标题不动</h1><p>核心保留段落。</p><div class="card"><p>改写后的卡片内容。</p></div>',
    }, { sessionId: 'sess-regen' }) as { applied?: boolean }
    expect(ok.applied).toBe(true)
  })
})

describe('office HTML local edit — frontend selection & visual layout probe', () => {
  it('treats pure image selections as editable ranges instead of read-only ask', () => {
    const doc: DocDocument = {
      schemaVersion: 1, workId: 'w1', format: 'html', lang: 'zh-CN', revision: 1, epoch: 1, updatedAt: '',
      blocks: [{ kind: 'image', id: 'img-1', revision: 1, author: 'human', updatedAt: '', assetId: 'a'.repeat(64), alt: '图', caption: { id: 'c1', runs: [] } }],
    }
    const turn = selectionTurn(doc, 'w1', 's1', [], [{
      refId: 'r1', ordinal: 1, blockId: 'img-1', baseRevision: 1,
      assetId: 'a'.repeat(64), sha256: 'a'.repeat(64), mime: 'image/webp', width: 100, height: 100, alt: '图',
    }])
    expect(turn.scope.mode).toBe('ranges')
  })

  it('captures distinct table row and column anchors via DOM logical grid', () => {
    const root = document.createElement('div')
    root.innerHTML = '<table data-block="b1" data-html=""><tr><th>名称</th><th>Q1</th><th>Q2</th></tr><tr><td>A</td><td>10</td><td>20</td></tr></table>'
    const table = root.querySelector('table') as HTMLTableElement
    const block = { kind: 'html' as const, id: 'b1', revision: 1, author: 'agent' as const, updatedAt: '', html: table.outerHTML }
    const grid = buildDomTableGrid(table)
    expect(grid.rows.length).toBe(2)
    expect(grid.colCount).toBe(3)

    const col1 = captureTableScopeAnchor(root, block, table, 'col', 0, 1, [], true)
    expect(col1?.table?.scope).toBe('col')
    expect(col1?.table?.colIndex).toBe(1)
    expect(col1?.quote).toContain('Q1')
    expect(col1?.quote).toContain('10')

    const col2 = captureTableScopeAnchor(root, block, table, 'col', 0, 2, col1 ? [col1] : [], true)
    expect(col2?.table?.scope).toBe('col')
    expect(col2?.table?.colIndex).toBe(2)
  })

  it('detects horizontal overflow, collapsed block, and broken image in probeReaderLayout', () => {
    const root = document.createElement('div')
    Object.defineProperty(root, 'clientWidth', { value: 600, configurable: true })

    const overflowEl = document.createElement('div')
    overflowEl.dataset.block = 'b-over'
    Object.defineProperty(overflowEl, 'clientWidth', { value: 600, configurable: true })
    Object.defineProperty(overflowEl, 'scrollWidth', { value: 780, configurable: true })
    root.append(overflowEl)

    const collapsedEl = document.createElement('div')
    collapsedEl.dataset.block = 'b-zero'
    collapsedEl.setAttribute('data-html', '')
    collapsedEl.textContent = '被隐藏的文字'
    collapsedEl.getBoundingClientRect = () => ({ width: 500, height: 0, top: 0, left: 0, right: 500, bottom: 0, x: 0, y: 0, toJSON: () => ({}) })
    root.append(collapsedEl)

    const imgWrap = document.createElement('div')
    imgWrap.dataset.block = 'b-img'
    const img = document.createElement('img')
    img.setAttribute('src', 'data:image/png;base64,bad')
    img.alt = '破图'
    Object.defineProperty(img, 'complete', { value: true, configurable: true })
    Object.defineProperty(img, 'naturalWidth', { value: 0, configurable: true })
    imgWrap.append(img)
    root.append(imgWrap)

    const issues = probeReaderLayout(root, true)
    expect(issues.map(i => i.kind)).toEqual(['overflow', 'collapsed', 'broken-image'])
  })
})

describe('office HTML local edit — inline image, inline HTML upgrade, and DocReader UI', () => {
  it('replaces an inline <img> inside a rich HTML block with a managed asset:<sha256> and supports prepareDocImages', async () => {
    const profile = await makeTempDir('dsh-office-inline-img-')
    const ctx = new Context()
    const remote = apply(ctx, { profileDir: profile })
    const { work } = await remote.createDocWork('op-create', 'html', '图文卡片', 'sess-inline-img')

    const oldPng = await sharp({ create: { width: 4, height: 4, channels: 3, background: { r: 200, g: 50, b: 50 } } }).png().toBuffer()
    const oldDataUrl = `data:image/png;base64,${oldPng.toString('base64')}`
    const seeded = await remote.writeDocBodies(
      work.id,
      'op-seed',
      1,
      parseHtml(`<div class="card"><h3>配图卡片</h3><img src="${oldDataUrl}" alt="旧内嵌图"><p>卡片文字不动</p></div>`),
      true,
    )
    expect(seeded.status).toBe('accepted')
    const doc = await remote.readDoc(work.id)
    const cardBlock = doc.blocks[0]!

    const turn = selectionTurn(doc, work.id, 'sess-inline-img', [], [{
      refId: docId(),
      ordinal: 1,
      blockId: cardBlock.id,
      baseRevision: cardBlock.revision,
      assetId: cardBlock.id,
      sha256: '0'.repeat(64),
      mime: 'image/png',
      width: 4,
      height: 4,
      alt: '旧内嵌图',
      domPath: { path: [1], tag: 'img' },
    }])
    await remote.prepareDocTurn(turn)

    // Unmanaged inline data:image/* works cleanly with prepareDocImages without throwing
    const handles = await remote.store.docs.prepareDocImages(work.id, turn.requestId)
    expect(handles).toHaveLength(1)
    expect(handles[0]!.handle).toBe(oldDataUrl)

    const newPng = await sharp({ create: { width: 6, height: 6, channels: 3, background: { r: 30, g: 160, b: 220 } } }).png().toBuffer()
    const newDataUrl = `data:image/png;base64,${newPng.toString('base64')}`
    const tool = createDocToolDefinition(remote.store.docs)
    const res = await tool.execute({
      mode: 'replace',
      edits: [{ target: 1, imageSrc: newDataUrl, alt: '新内嵌图' }],
    }, { sessionId: 'sess-inline-img' }) as { applied?: boolean }
    expect(res.applied).toBe(true)

    const updated = await remote.readDoc(work.id)
    const html = updated.blocks[0]!.kind === 'html' ? updated.blocks[0]!.html : ''
    expect(html).toContain('src="asset:')
    expect(html).toContain('alt="新内嵌图"')
    expect(html).toContain('卡片文字不动')
  })

  it('upgrades a plain text selection into styled inline HTML via mode="replace"', async () => {
    const profile = await makeTempDir('dsh-office-inline-html-')
    const ctx = new Context()
    const remote = apply(ctx, { profileDir: profile })
    const { work } = await remote.createDocWork('op-create', 'html', '文本高亮', 'sess-inline-html')
    await remote.writeDocBodies(work.id, 'op-seed', 1, parseHtml('<p>这里是需要高亮的重点内容，前后不动。</p>'), true)
    const doc = await remote.readDoc(work.id)
    const pBlock = doc.blocks[0]!
    const leaf = pBlock.kind === 'paragraph' ? pBlock.leaf : undefined
    const turn = selectionTurn(doc, work.id, 'sess-inline-html', [{
      rangeId: docId(),
      blockId: pBlock.id,
      leafId: leaf!.id,
      baseRevision: pBlock.revision,
      start: 8,
      end: 12,
      quote: '重点内容',
    }], [])
    await remote.prepareDocTurn(turn)

    const tool = createDocToolDefinition(remote.store.docs)
    const res = await tool.execute({
      mode: 'replace',
      edits: [{ target: 1, html: '<mark><strong>核心重点</strong></mark>' }],
    }, { sessionId: 'sess-inline-html' }) as { applied?: boolean }
    expect(res.applied).toBe(true)

    const updated = await remote.readDoc(work.id)
    const html = updated.blocks[0]!.kind === 'html' ? updated.blocks[0]!.html : ''
    expect(html).toContain('这里是需要高亮的<mark><strong>核心重点</strong></mark>，前后不动。')
  })

  it('styles one quoted sentence inside a styled HTML paragraph and leaves the next line alone', async () => {
    const profile = await makeTempDir('dsh-office-one-sentence-')
    const ctx = new Context()
    const remote = apply(ctx, { profileDir: profile })
    const { work } = await remote.createDocWork('op-create', 'html', '指标', 'sess-one-sentence')
    await remote.writeDocBodies(work.id, 'op-seed', 1, parseHtml(
      '<h1>会员与新手：两项关键指标明显抬升</h1>'
      + '<p style="color:#2563eb">会员活动：转付费率 6.0% → 9.1%<br>新手改版：D1激活率 28.1% → 35.5%</p>'
      + '<p style="color:#2563eb">注：前后观察，非随机对照。</p>',
    ), true)
    const doc = await remote.readDoc(work.id)
    const target = doc.blocks.find(b => b.kind === 'html' && htmlBlockText(b.html).includes('会员活动'))!
    const text = target.kind === 'html' ? htmlBlockText(target.html) : ''
    const quote = '会员活动：转付费率 6.0% → 9.1%'
    const start = text.indexOf(quote)
    const turn = selectionTurn(doc, work.id, 'sess-one-sentence', [{
      rangeId: docId(),
      blockId: target.id,
      leafId: target.id,
      baseRevision: target.revision,
      start,
      end: start + quote.length,
      quote,
    }], [])
    const context = (await import('../src/shared/doc.ts')).docContextText(turn, doc, undefined, '把这句标黑')
    expect(context).toContain('"type":"text"')
    expect(context).not.toContain('"type":"element"')
    expect(context).toContain('只提交该选区的行内片段')
    await remote.prepareDocTurn(turn)

    const tool = createDocToolDefinition(remote.store.docs)
    const painted = target.kind === 'html' ? target.html.replace(/color:\s*#2563eb/gi, 'color:#000000') : ''
    await expect(tool.execute({
      mode: 'replace',
      edits: [{ target: 1, html: painted }],
    }, { sessionId: 'sess-one-sentence' })).rejects.toThrow(/部分文字/)

    const res = await tool.execute({
      mode: 'replace',
      edits: [{ target: 1, html: `<span style="color:#000000">${quote}</span>` }],
    }, { sessionId: 'sess-one-sentence' }) as { applied?: boolean }
    expect(res.applied).toBe(true)
    const updated = await remote.readDoc(work.id)
    const html = updated.blocks.find(b => b.id === target.id)
    const after = html?.kind === 'html' ? html.html : ''
    expect(after).toContain(`<span style="color:#000000">${quote}</span>`)
    expect(after).toContain('新手改版：D1激活率 28.1% → 35.5%')
    expect(after).toContain('color:#2563eb')
  })

  it('styles a multi-item text selection spanning multiple <li> elements inside an HTML block without failing', async () => {
    const profile = await makeTempDir('dsh-office-multi-li-')
    const ctx = new Context()
    const remote = apply(ctx, { profileDir: profile })
    const { work } = await remote.createDocWork('op-create', 'html', '报销退单原因', 'sess-multi-li')
    await remote.writeDocBodies(work.id, 'op-seed', 1, parseHtml(
      '<div class="card">'
      + '<h3>原因</h3>'
      + '<ul style="color:#60a5fa">\n'
      + '  <li>发票抬头写错、税号漏填</li>\n'
      + '  <li>审批单没附、行程单缺失</li>\n'
      + '  <li>跨月提交、说不清原因</li>\n'
      + '</ul>'
      + '</div>',
    ), true)
    const doc = await remote.readDoc(work.id)
    const target = doc.blocks[0]!
    expect(target.kind).toBe('html')
    const text = target.kind === 'html' ? htmlBlockText(target.html) : ''
    const start = text.indexOf('发票抬头写错、税号漏填')
    const end = text.indexOf('跨月提交、说不清原因') + '跨月提交、说不清原因'.length
    const quote = text.slice(start, end)
    const turn = selectionTurn(doc, work.id, 'sess-multi-li', [{
      rangeId: docId(),
      blockId: target.id,
      leafId: target.id,
      baseRevision: target.revision,
      start,
      end,
      quote,
    }], [])
    await remote.prepareDocTurn(turn)

    const tool = createDocToolDefinition(remote.store.docs)
    // Mismatched single-line payload explains how many items the selection spans instead of opaque `invalid`.
    await expect(tool.execute({
      mode: 'replace',
      edits: [{ target: 1, html: '<span style="color:#6b7280">合并成一条</span>' }],
    }, { sessionId: 'sess-multi-li' })).rejects.toThrow(/3 个独立元素/)

    // Exact multi-line inline span payload (separated by `\n`) succeeds and preserves <h3>, <ul>, and <li> structure.
    const res = await tool.execute({
      mode: 'replace',
      edits: [{
        target: 1,
        html: '<span style="color:#6b7280">发票抬头写错、税号漏填</span>\n'
          + '<span style="color:#6b7280">审批单没附、行程单缺失</span>\n'
          + '<span style="color:#6b7280">跨月提交、说不清原因</span>',
      }],
    }, { sessionId: 'sess-multi-li' }) as { applied?: boolean }
    expect(res.applied).toBe(true)

    const updated = await remote.readDoc(work.id)
    const after = updated.blocks[0]!.kind === 'html' ? updated.blocks[0]!.html : ''
    expect(after).toContain('<h3>原因</h3>')
    expect(after).toContain('<li><span style="color:#6b7280">发票抬头写错、税号漏填</span></li>')
    expect(after).toContain('<li><span style="color:#6b7280">审批单没附、行程单缺失</span></li>')
    expect(after).toContain('<li><span style="color:#6b7280">跨月提交、说不清原因</span></li>')
  })

  it('supports single-wrapper, minified, <br>, nested-inline, and full-block HTML text splices', () => {
    const listBody: Body = {
      kind: 'html',
      html: '<ul class="pain-list" style="color:#60a5fa"><li>第一条</li><li>第二条</li><li>第三条</li></ul>',
    }
    const listText = htmlBlockText(listBody.html)
    const fullAnchor: Anchor = {
      rangeId: docId(), blockId: 'b0', leafId: 'b0', baseRevision: 1,
      start: 0, end: listText.length, quote: listText,
    }
    // Single inline wrapper on minified HTML with concatenated text
    const r1 = spliceTextAsInlineHtml(listBody, fullAnchor, '<span style="color:#6b7280">第一条第二条第三条</span>', 'b0')
    expect(r1.ok).toBe(true)
    if (r1.ok && r1.body.kind === 'html') {
      expect(r1.body.html).toContain('class="pain-list"')
      expect(r1.body.html).toContain('<li><span style="color:#6b7280">第一条</span></li>')
      expect(r1.body.html).toContain('<li><span style="color:#6b7280">第二条</span></li>')
      expect(r1.body.html).toContain('<li><span style="color:#6b7280">第三条</span></li>')
    }

    // Single inline wrapper with <br> separators
    const r2 = spliceTextAsInlineHtml(listBody, fullAnchor, '<span style="color:#6b7280">第一条<br>第二条<br>第三条</span>', 'b0')
    expect(r2.ok).toBe(true)
    if (r2.ok && r2.body.kind === 'html') {
      expect(r2.body.html).toContain('<li><span style="color:#6b7280">第一条</span></li>')
      expect(r2.body.html).toContain('<li><span style="color:#6b7280">第三条</span></li>')
    }

    // Structured <ul><li> replacement maps cleanly onto existing <li> hosts
    const r3 = spliceTextAsInlineHtml(listBody, fullAnchor, '<ul style="color:#6b7280"><li>甲</li><li>乙</li><li>丙</li></ul>', 'b0')
    expect(r3.ok).toBe(true)
    if (r3.ok && r3.body.kind === 'html') {
      expect(r3.body.html).toContain('class="pain-list"')
      expect(r3.body.html).toContain('<li><span style="color:#6b7280">甲</span></li>')
      expect(r3.body.html).toContain('<li><span style="color:#6b7280">丙</span></li>')
    }

    // Nested inline tags inside a single paragraph (`<strong><span>...</span></strong>`)
    const nestedBody: Body = {
      kind: 'html',
      html: '<p>这里是<strong><span style="color:#60a5fa">重点</span></strong>内容，前后不动。</p>',
    }
    const nestedText = htmlBlockText(nestedBody.html)
    const q = '是重点内'
    const start = nestedText.indexOf(q)
    const r4 = spliceTextAsInlineHtml(nestedBody, {
      rangeId: docId(), blockId: 'b0', leafId: 'b0', baseRevision: 1,
      start, end: start + q.length, quote: q,
    }, '<span style="color:#6b7280">是重点内</span>', 'b0')
    expect(r4.ok).toBe(true)
    if (r4.ok && r4.body.kind === 'html') {
      expect(r4.body.html).toBe('<p>这里<span style="color:#6b7280">是重点内</span>容，前后不动。</p>')
    }

    // Single paragraph spanning `<br>` converts `\n` in replacement into `<br>`
    const brBody: Body = {
      kind: 'html',
      html: '<p style="color:#60a5fa">第一行<br>第二行</p>',
    }
    const brText = htmlBlockText(brBody.html)
    const r5 = spliceTextAsInlineHtml(brBody, {
      rangeId: docId(), blockId: 'b0', leafId: 'b0', baseRevision: 1,
      start: 0, end: brText.length, quote: brText,
    }, '<span style="color:#6b7280">第一行</span>\n<span style="color:#6b7280">第二行</span>', 'b0')
    expect(r5.ok).toBe(true)
    if (r5.ok && r5.body.kind === 'html') {
      expect(r5.body.html).toBe('<p style="color:#60a5fa"><span style="color:#6b7280">第一行</span><br><span style="color:#6b7280">第二行</span></p>')
    }
  })

  it('upgrades multiple leaves of a structured list block to inline HTML in one mode="replace" call', async () => {
    const profile = await makeTempDir('dsh-office-struct-list-')
    const ctx = new Context()
    const remote = apply(ctx, { profileDir: profile })
    const { work } = await remote.createDocWork('op-create', 'html', '结构化列表', 'sess-struct-list')
    await remote.writeDocBodies(work.id, 'op-seed', 1, parseHtml(
      '<ul><li>发票抬头写错、税号漏填</li><li>审批单没附、行程单缺失</li><li>跨月提交、说不清原因</li></ul>',
    ), true)
    const doc = await remote.readDoc(work.id)
    const listBlock = doc.blocks[0]!
    expect(listBlock.kind).toBe('list')
    const itemLeaves = leaves(listBlock)
    const turn = selectionTurn(doc, work.id, 'sess-struct-list', itemLeaves.map(leaf => ({
      rangeId: docId(),
      blockId: listBlock.id,
      leafId: leaf.id,
      baseRevision: listBlock.revision,
      start: 0,
      end: leafText(leaf).length,
      quote: leafText(leaf),
    })), [])
    await remote.prepareDocTurn(turn)

    const tool = createDocToolDefinition(remote.store.docs)
    const res = await tool.execute({
      mode: 'replace',
      edits: itemLeaves.map((leaf, idx) => ({
        target: idx + 1,
        html: `<span style="color:#6b7280">${leafText(leaf)}</span>`,
      })),
    }, { sessionId: 'sess-struct-list' }) as { applied?: boolean }
    expect(res.applied).toBe(true)

    const updated = await remote.readDoc(work.id)
    const after = updated.blocks[0]!.kind === 'html' ? updated.blocks[0]!.html : ''
    expect(after).toContain('<li><span style="color:#6b7280">发票抬头写错、税号漏填</span></li>')
    expect(after).toContain('<li><span style="color:#6b7280">审批单没附、行程单缺失</span></li>')
    expect(after).toContain('<li><span style="color:#6b7280">跨月提交、说不清原因</span></li>')
  })

  it('renders hover dashed overlay in pickMode, exits on Esc, and switches table bar to column scope', async () => {
    const host = document.createElement('div')
    document.body.append(host)
    const root = createRoot(host)
    const onPickModeChange = vi.fn()
    const onAppend = vi.fn()
    const bodies = parseHtml('<table class="table-striped"><tr><th>项目</th><th>Q1</th></tr><tr><td>研发</td><td>80</td></tr></table>')
    const doc: DocDocument = {
      schemaVersion: 1, workId: 'w-ui', format: 'html', lang: 'zh-CN', revision: 1, epoch: 1, updatedAt: '',
      blocks: bodies.map((b, i) => ({ ...b, id: `b${i}`, revision: 1, author: 'agent', updatedAt: '' })),
    }
    const stubApi = {
      getDocThumbnail: async () => '',
      getDocAsset: async () => { throw new Error('unused') },
    } as unknown as StudioApi

    try {
      await act(async () => {
        root.render(
          <DocReader
            api={stubApi}
            doc={doc}
            title="测试表"
            zh={true}
            pickMode={true}
            onPickModeChange={onPickModeChange}
            onAppend={onAppend}
          />,
        )
      })
      await act(async () => {
        await new Promise(resolve => setTimeout(resolve, 20))
      })
      const iframe = host.querySelector<HTMLIFrameElement>('iframe')
      expect(iframe).toBeTruthy()
      const idoc = iframe!.contentDocument!
      idoc.open()
      idoc.write(iframe!.getAttribute('srcdoc') ?? '')
      idoc.close()
      await act(async () => {
        iframe!.dispatchEvent(new Event('load'))
      })

      const cell = idoc.querySelector<HTMLTableCellElement>('td:nth-child(2)')!
      const table = idoc.querySelector<HTMLTableElement>('table')!
      cell.getBoundingClientRect = () => ({ top: 20, left: 80, width: 60, height: 24, right: 140, bottom: 44, x: 80, y: 20, toJSON: () => ({}) })
      table.getBoundingClientRect = () => ({ top: 10, left: 10, width: 200, height: 80, right: 210, bottom: 90, x: 10, y: 10, toJSON: () => ({}) })

      // Hover over cell in pickMode draws the dashed overlay with semantic label
      await act(async () => {
        cell.dispatchEvent(new MouseEvent('mousemove', { bubbles: true }))
      })
      const overlay = idoc.querySelector<HTMLElement>('.ms-pick-overlay')
      expect(overlay?.style.display).toBe('block')
      expect(overlay?.querySelector('.ms-pick-tag')?.textContent).toContain('第 2 行 第 2 列')

      // Clicking cell opens table bar; switching to 整列 and clicking adds a table-col anchor
      await act(async () => {
        cell.dispatchEvent(new MouseEvent('click', { bubbles: true }))
      })
      const colBtn = Array.from(host.querySelectorAll<HTMLButtonElement>('.ms-doc-reader-bar-sub'))
        .find(b => b.textContent === '整列')
      expect(colBtn).toBeTruthy()
      await act(async () => {
        colBtn!.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }))
      })
      const addBtn = host.querySelector<HTMLButtonElement>('.ms-doc-reader-bar > button')!
      expect(addBtn.textContent).toBe('添加第 2 列到对话')
      await act(async () => {
        addBtn.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }))
      })
      expect(onAppend).toHaveBeenCalledTimes(1)
      const [ranges] = onAppend.mock.calls[0]!
      expect(ranges[0].table?.scope).toBe('col')
      expect(ranges[0].table?.colIndex).toBe(1)

      // Pressing Escape exits pickMode
      await act(async () => {
        idoc.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
      })
      expect(onPickModeChange).toHaveBeenCalledWith(false)
    } finally {
      await act(async () => { root.unmount() })
      host.remove()
    }
  })
})

function docOf(bodies: Body[]): DocDocument {
  return {
    schemaVersion: 1, workId: 'w-edit', format: 'html', lang: 'zh-CN', revision: 1, epoch: 1, updatedAt: '',
    blocks: bodies.map((body, i) => ({ ...body, id: `b${i}`, revision: 1, author: 'agent' as const, updatedAt: '' })),
  }
}

describe('office HTML manual text edit', () => {
  it('treats inline text inside one paragraph as the same level, and refuses a heading plus a paragraph', () => {
    const root = document.createElement('div')
    root.innerHTML = '<div class="card"><h3>标题</h3><p>这里是<strong>重点</strong></p></div>'
      + '<div class="stats"><div class="stat"><span>4</span><span>类</span></div><div class="stat">3种</div></div>'
    const p = root.querySelector('p')!
    const strong = p.querySelector('strong')!
    const inside = document.createRange()
    inside.setStart(p.firstChild!, 0)
    inside.setEnd(strong.firstChild!, 2)
    expect(sameLevelTextHost(root, inside)?.tagName).toBe('P')

    const cross = document.createRange()
    cross.setStart(root.querySelector('h3')!.firstChild!, 0)
    cross.setEnd(p.firstChild!, 2)
    expect(sameLevelTextHost(root, cross)).toBeUndefined()

    const stat = root.querySelector('.stat')!
    const spans = stat.querySelectorAll('span')
    const siblings = document.createRange()
    siblings.setStart(spans[0]!.firstChild!, 0)
    siblings.setEnd(spans[1]!.firstChild!, 1)
    expect(sameLevelTextHost(root, siblings)).toBe(stat)

    const cards = document.createRange()
    cards.setStart(spans[0]!.firstChild!, 0)
    cards.setEnd(root.querySelectorAll('.stat')[1]!.firstChild!, 1)
    expect(sameLevelTextHost(root, cards)).toBeUndefined()
  })

  it('rewrites one paragraph, including text that crosses inline marks, and keeps line breaks', () => {
    const doc = docOf(parseHtml('<p>这里是<strong>重点</strong>内容</p>'))
    const leaf = leaves(doc.blocks[0]!)[0]!
    const quote = '是重点内'
    const start = leafText(leaf).indexOf(quote)
    const changes = manualTextChange(doc, {
      rangeId: 'r1', blockId: 'b0', leafId: leaf.id, baseRevision: 1,
      start, end: start + quote.length, quote,
    }, '改为')
    expect(leafText(leaves(changes[0]!.body)[0]!)).toBe('这里改为容')
    expect(renderBody(changes[0]!.body)).not.toContain('<strong>')

    const broken = docOf(parseHtml('<div class="card"><p>第一行<br>第二行</p></div>'))
    const html = broken.blocks[0]!.kind === 'html' ? broken.blocks[0]!.html : ''
    const text = htmlBlockText(html)
    const line = '第一行\n第二行'
    const at = text.indexOf(line)
    const next = manualTextChange(broken, {
      rangeId: 'r1', blockId: 'b0', leafId: 'b0', baseRevision: 1,
      start: at, end: at + line.length, quote: line,
    }, '一行\n两行')
    const out = next[0]!.body.kind === 'html' ? next[0]!.body.html : ''
    expect(out).toContain('一行')
    expect(out).toContain('<br>')
    expect(out).toContain('两行')
    expect(out).toContain('class="card"')
  })

  it('edits one card paragraph and refuses text that crosses two cards', () => {
    const doc = docOf(parseHtml('<div class="grid-2"><div class="card"><p>左卡不动</p></div><div class="card"><p>这里是<strong>重点</strong>内容</p></div></div>'))
    const html = doc.blocks[0]!.kind === 'html' ? doc.blocks[0]!.html : ''
    const text = htmlBlockText(html)
    const quote = '是重点内'
    const start = text.indexOf(quote)
    const changes = manualTextChange(doc, {
      rangeId: 'r1', blockId: 'b0', leafId: 'b0', baseRevision: 1,
      start, end: start + quote.length, quote,
    }, '改为')
    const out = changes[0]!.body.kind === 'html' ? changes[0]!.body.html : ''
    expect(out).toContain('左卡不动')
    expect(out).toContain('这里改为容')
    expect(out).not.toContain('重点')
    expect(out).not.toContain('<strong>')

    const whole = htmlBlockText(html)
    expect(() => manualTextChange(doc, {
      rangeId: 'r2', blockId: 'b0', leafId: 'b0', baseRevision: 1,
      start: 0, end: whole.length, quote: whole,
    }, '合并')).toThrow('invalid')
  })

  it('shows 人工修改 for one paragraph and writes the edited words back', async () => {
    const host = document.createElement('div')
    document.body.append(host)
    const root = createRoot(host)
    const onManualEdit = vi.fn(async (_anchor: Anchor, _text: string) => {})
    const onAppend = vi.fn()
    const bodies = parseHtml('<div class="card"><h3>标题文字</h3><p>正文可以改</p></div>')
    const doc: DocDocument = {
      schemaVersion: 1, workId: 'w-ui', format: 'html', lang: 'zh-CN', revision: 1, epoch: 1, updatedAt: '',
      blocks: bodies.map((b, i) => ({ ...b, id: `b${i}`, revision: 1, author: 'agent', updatedAt: '' })),
    }
    const stubApi = {
      getDocThumbnail: async () => '',
      getDocAsset: async () => { throw new Error('unused') },
    } as unknown as StudioApi

    const select = (startNode: Node, start: number, endNode: Node, end: number) => {
      const idoc = host.querySelector('iframe')!.contentDocument!
      const range = idoc.createRange()
      range.setStart(startNode, start)
      range.setEnd(endNode, end)
      const selection = idoc.getSelection()!
      selection.removeAllRanges()
      selection.addRange(range)
      idoc.dispatchEvent(new MouseEvent('mouseup', { bubbles: true }))
    }

    try {
      await act(async () => {
        root.render(
          <DocReader api={stubApi} doc={doc} title="人工修改" zh={true} onAppend={onAppend} onManualEdit={onManualEdit} />,
        )
      })
      await act(async () => { await new Promise(resolve => setTimeout(resolve, 20)) })
      const iframe = host.querySelector<HTMLIFrameElement>('iframe')!
      const idoc = iframe.contentDocument!
      idoc.open()
      idoc.write(iframe.getAttribute('srcdoc') ?? '')
      idoc.close()
      await act(async () => { iframe.dispatchEvent(new Event('load')) })

      const heading = idoc.querySelector('h3')!
      const paragraph = idoc.querySelector('p')!
      await act(async () => { select(heading.firstChild!, 0, paragraph.firstChild!, 2) })
      expect(host.querySelector('[data-action="manual-edit"]')).toBeNull()

      await act(async () => { select(paragraph.firstChild!, 0, paragraph.firstChild!, 4) })
      const editBtn = host.querySelector<HTMLButtonElement>('[data-action="manual-edit"]')
      expect(editBtn?.textContent).toBe('人工修改')
      await act(async () => { editBtn!.dispatchEvent(new MouseEvent('mousedown', { bubbles: true })) })
      const field = host.querySelector<HTMLTextAreaElement>('textarea')
      expect(field?.value).toBe('正文可以')
      const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value')?.set
      await act(async () => {
        setter?.call(field, '正文已改')
        field!.dispatchEvent(new Event('input', { bubbles: true }))
      })
      const save = host.querySelector<HTMLButtonElement>('.ms-doc-reader-edit-actions button[type="submit"]')!
      expect(save.disabled).toBe(false)
      await act(async () => { save.click() })
      expect(onManualEdit).toHaveBeenCalledTimes(1)
      expect(onManualEdit.mock.calls[0]![1]).toBe('正文已改')
      expect(onManualEdit.mock.calls[0]![0].quote).toBe('正文可以')
    } finally {
      await act(async () => { root.unmount() })
      host.remove()
    }
  })
})

describe('sent quotes persistence across plugin restarts', () => {
  it('persists sent quotes in localStorage (surviving sessionStorage clear) and migrates legacy sessionStorage entries', () => {
    const sid = `sess-persist-${Date.now()}`
    const sample: SentQuoteRecord[] = [{
      id: 'rec-1',
      messageId: 'msg-1',
      messageText: '把这列改成百分比',
      items: [{ kind: 'text', rangeId: 'r1', quote: 'Q1 / 80', objectKind: 'table-col' }],
    }]
    saveSentQuotes(sid, sample)
    // Simulate plugin/window restart clearing sessionStorage
    globalThis.sessionStorage?.clear()
    expect(loadSentQuotes(sid)).toEqual(sample)

    // Legacy sessionStorage entry migrates automatically to localStorage
    const legacySid = `sess-legacy-${Date.now()}`
    globalThis.localStorage?.removeItem(`ms-doc-sent-quotes:${legacySid}`)
    globalThis.sessionStorage?.setItem(`ms-doc-sent-quotes:${legacySid}`, JSON.stringify(sample))
    expect(loadSentQuotes(legacySid)).toEqual(sample)
    globalThis.sessionStorage?.clear()
    expect(loadSentQuotes(legacySid)).toEqual(sample)
  })

  it('recovers historical sent quotes from session mirror entries and deduplicates on merge', () => {
    const sid = 'sess-recover'
    const header = JSON.stringify({
      requestId: 'req-hist-1',
      scope: 'ranges',
      ranges: [{
        rangeId: 'r-col-1', blockId: 'b1', leafId: 'b1', baseRevision: 1,
        start: 0, end: 7, quote: 'Q1 / 80', table: { scope: 'col', colIndex: 1 },
      }],
      images: [{
        refId: 'img-1', ordinal: 1, blockId: 'b2', baseRevision: 1,
        assetId: 'a'.repeat(64), alt: '架构图', width: 100, height: 100,
      }],
    })
    const entries = [
      { type: 'event' as const, event: { type: 'turn/start', sessionId: sid } },
      { type: 'event' as const, event: { type: 'user/message', sessionId: sid, data: { message: { id: 'm-1', content: '帮我优化这列和配图' } } } },
      { type: 'event' as const, event: { type: 'user/message', sessionId: sid, data: { message: { id: 'm-ctx', content: `${DOC_CONTEXT_MARKER}\n${header}\n【要求】...` } } } },
      { type: 'event' as const, event: { type: 'turn/end', sessionId: sid } },
    ]
    const recovered = recoverSentQuotesFromEntries(entries, sid)
    expect(recovered).toHaveLength(1)
    expect(recovered[0]!.messageId).toBe('m-1')
    expect(recovered[0]!.messageText).toBe('帮我优化这列和配图')
    expect(recovered[0]!.items).toHaveLength(2)
    expect(recovered[0]!.items[0]).toMatchObject({ kind: 'text', objectKind: 'table-col' })
    expect(recovered[0]!.items[1]).toMatchObject({ kind: 'image', alt: '架构图' })

    // Merging twice produces no duplicates
    const mergedOnce = mergeSentQuotes([], recovered)
    const mergedTwice = mergeSentQuotes(mergedOnce, recovered)
    expect(mergedTwice).toHaveLength(1)

    // Also recovers when user/message arrives before turn/start.
    const reversedOrder = [
      { type: 'event' as const, event: { type: 'user/message', sessionId: sid, data: { message: { id: 'm-2', content: '字体标蓝' } } } },
      { type: 'event' as const, event: { type: 'turn/start', sessionId: sid } },
      { type: 'event' as const, event: { type: 'user/message', sessionId: sid, data: { message: { id: 'm-ctx-2', content: `${DOC_CONTEXT_MARKER}\n${header}\n【要求】...` } } } },
      { type: 'event' as const, event: { type: 'turn/end', sessionId: sid } },
    ]
    const recoveredReversed = recoverSentQuotesFromEntries(reversedOrder, sid)
    expect(recoveredReversed).toHaveLength(1)
    expect(recoveredReversed[0]!.messageId).toBe('m-2')
    expect(recoveredReversed[0]!.messageText).toBe('字体标蓝')
  })
})
