import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { performance } from 'node:perf_hooks'
import { afterEach, describe, expect, it } from 'vitest'
import sharp from 'sharp'
import { WorkStore } from '../src/host/store.js'
import { worksDirectory } from '../src/host/profile.js'
import { DOC_CONTEXT_MARKER, docContextText, docToolName, leafText, type TurnContext } from '../src/shared/doc.js'
import { latestWrite } from '../src/shell/chat-proposals.js'
import { recoverSentQuotesFromEntries } from '../src/shell/doc-sent-quotes.js'
import type { MirrorEntry } from '../src/shell/session-mirror.js'

const dirs: string[] = []

async function tempStore() {
  const dir = await mkdtemp(join(tmpdir(), 'dsh-matrix-studio-perf-bench-'))
  dirs.push(dir)
  return new WorkStore(worksDirectory(dir))
}

async function makePngDataUrl(seed: number, width = 128, height = 96): Promise<string> {
  const r = (seed * 53) % 256
  const g = (seed * 97 + 40) % 256
  const b = (seed * 131 + 80) % 256
  const buf = await sharp({
    create: { width, height, channels: 3, background: { r, g, b } },
  }).png().toBuffer()
  return `data:image/png;base64,${buf.toString('base64')}`
}

afterEach(async () => {
  await Promise.all(dirs.splice(0).map(d => rm(d, { recursive: true, force: true })))
})

describe('office-doc performance benchmark baseline (PPTX 20 slides / 15 images, DOCX 300 paras / 10 images)', () => {
  it('measures PPTX & DOCX local replace, readDoc, and 200-token streaming callback cost', async () => {
    const store = await tempStore()

    // 1. Build 20-slide, 15-image, table-bearing PPTX
    const pptImages = await Promise.all(Array.from({ length: 15 }, (_, i) => makePngDataUrl(i + 1)))
    const { work: pptWork } = await store.docs.createDocWork('bench-ppt-create', 'pptx', '年度经营汇报', 'sess-bench-ppt')
    const pptSlides = Array.from({ length: 20 }, (_, i) => {
      if (i === 0) {
        return { layout: 'title' as const, title: '2026 年度经营汇报', subtitle: '全渠道增长复盘与展望' }
      }
      if (i === 1) {
        return {
          layout: 'table' as const,
          title: '核心业务指标总览',
          headers: ['渠道', 'Q1', 'Q2', 'Q3', 'Q4'],
          rows: [
            ['内容矩阵', '120万', '185万', '240万', '310万'],
            ['自然搜索', '80万', '96万', '118万', '145万'],
            ['私域转化', '45万', '62万', '79万', '104万'],
          ],
        }
      }
      if (i >= 2 && i < 17) {
        return {
          layout: 'imageText' as const,
          title: `第 ${i + 1} 页核心拆解`,
          body: `这是第 ${i + 1} 页的正文分析，用于验证含多图演示文稿的局部手术替换性能表现。`,
          imageSrc: pptImages[i - 2],
          imageAlt: `配图-${i - 1}`,
        }
      }
      return {
        layout: 'bullets' as const,
        title: `第 ${i + 1} 页行动计划`,
        bullets: [`重点事项 A-${i}`, `重点事项 B-${i}`, `重点事项 C-${i}`],
      }
    })
    const deckRes = await store.docs.applyPptxToolEdit({
      mode: 'deck',
      theme: 'business',
      slides: pptSlides,
    }, 'sess-bench-ppt')
    expect(deckRes.ok).toBe(true)

    const pptDocBefore = await store.docs.readDoc(pptWork.id)
    const pptTarget = pptDocBefore.blocks.find(b => b.kind === 'paragraph' && leafText(b.leaf).includes('第 3 页的正文分析'))!
    expect(pptTarget).toBeTruthy()
    if (pptTarget.kind !== 'paragraph') throw new Error('expected paragraph')
    const pptQuote = leafText(pptTarget.leaf)
    const pptTurn: TurnContext = {
      workId: pptWork.id,
      sessionId: 'sess-bench-ppt',
      requestId: 'req-bench-ppt-replace',
      scope: {
        mode: 'ranges',
        selection: {
          id: 'sel-bench-ppt',
          workId: pptWork.id,
          epoch: pptDocBefore.epoch,
          revisionSnapshot: pptDocBefore.revision,
          createdAt: new Date().toISOString(),
          ranges: [{
            rangeId: 'r-ppt-1',
            blockId: pptTarget.id,
            leafId: pptTarget.leaf.id,
            baseRevision: pptTarget.revision,
            start: 0,
            end: pptQuote.length,
            quote: pptQuote,
          }],
          images: [],
        },
      },
    }
    await store.docs.prepareDocTurn(pptTurn)

    const tPptEditStart = performance.now()
    const pptEditRes = await store.docs.applyPptxToolEdit({
      mode: 'replace',
      requestId: pptTurn.requestId,
      edits: [{ target: 1, text: '这是第 3 页更新后的核心分析结论，性能基准验证通过。' }],
    }, 'sess-bench-ppt')
    const pptEditMs = performance.now() - tPptEditStart
    expect(pptEditRes.ok).toBe(true)

    const tPptReadStart = performance.now()
    const pptDocAfter = await store.docs.readDoc(pptWork.id)
    const pptReadMs = performance.now() - tPptReadStart
    const pptReadBytes = Buffer.byteLength(JSON.stringify(pptDocAfter), 'utf8')
    const pptCondRead = await store.docs.readDoc(pptWork.id, pptDocAfter.revision)
    const pptCondBytes = Buffer.byteLength(JSON.stringify(pptCondRead), 'utf8')
    const pptCtxChars = docContextText(pptTurn, pptDocBefore, docToolName('pptx'), '把第 3 页正文改成更新后的核心分析结论').length

    // 2. Build 300-paragraph, 10-image DOCX
    const docImages = await Promise.all(Array.from({ length: 10 }, (_, i) => makePngDataUrl(i + 20)))
    const { work: docxWork } = await store.docs.createDocWork('bench-docx-create', 'docx', '深度行业研究报告', 'sess-bench-docx')
    const docxBlocks: Array<
      | { kind: 'heading'; level: 1; text: string }
      | { kind: 'paragraph'; text: string }
      | { kind: 'image'; imageSrc: string; alt: string }
    > = [{ kind: 'heading', level: 1, text: '2026 行业深度研究报告' }]
    for (let i = 0; i < 300; i++) {
      docxBlocks.push({
        kind: 'paragraph',
        text: `第 ${i + 1} 段正文内容：围绕渠道效率、内容供给与转化漏斗展开详细论证，用于衡量长 Word 文档的局部编辑性能。`,
      })
      if (i % 30 === 0 && i / 30 < 10) {
        const imgIdx = i / 30
        docxBlocks.push({ kind: 'image', imageSrc: docImages[imgIdx]!, alt: `插图-${imgIdx + 1}` })
      }
    }
    const docxInit = await store.docs.applyDocxToolEdit({
      mode: 'document',
      blocks: docxBlocks.slice(0, 160),
    }, 'sess-bench-docx')
    expect(docxInit.ok).toBe(true)
    for (let offset = 160; offset < docxBlocks.length; offset += 40) {
      const docxMore = await store.docs.applyDocxToolEdit({
        mode: 'insert',
        position: 'end',
        blocks: docxBlocks.slice(offset, offset + 40),
      }, 'sess-bench-docx')
      expect(docxMore.ok).toBe(true)
    }

    const docxDocBefore = await store.docs.readDoc(docxWork.id)
    const docxTarget = docxDocBefore.blocks.find(b => b.kind === 'paragraph' && leafText(b.leaf).includes('第 150 段正文内容'))!
    expect(docxTarget).toBeTruthy()
    if (docxTarget.kind !== 'paragraph') throw new Error('expected paragraph')
    const docxQuote = leafText(docxTarget.leaf)
    const docxTurn: TurnContext = {
      workId: docxWork.id,
      sessionId: 'sess-bench-docx',
      requestId: 'req-bench-docx-replace',
      scope: {
        mode: 'ranges',
        selection: {
          id: 'sel-bench-docx',
          workId: docxWork.id,
          epoch: docxDocBefore.epoch,
          revisionSnapshot: docxDocBefore.revision,
          createdAt: new Date().toISOString(),
          ranges: [{
            rangeId: 'r-docx-1',
            blockId: docxTarget.id,
            leafId: docxTarget.leaf.id,
            baseRevision: docxTarget.revision,
            start: 0,
            end: docxQuote.length,
            quote: docxQuote,
          }],
          images: [],
        },
      },
    }
    await store.docs.prepareDocTurn(docxTurn)

    const tDocxEditStart = performance.now()
    const docxEditRes = await store.docs.applyDocxToolEdit({
      mode: 'replace',
      requestId: docxTurn.requestId,
      edits: [{ target: 1, text: '第 150 段正文已更新：聚焦高 ROI 增长杠杆与复购闭环分析。' }],
    }, 'sess-bench-docx')
    const docxEditMs = performance.now() - tDocxEditStart
    expect(docxEditRes.ok).toBe(true)

    const tDocxReadStart = performance.now()
    const docxDocAfter = await store.docs.readDoc(docxWork.id)
    const docxReadMs = performance.now() - tDocxReadStart
    const docxReadBytes = Buffer.byteLength(JSON.stringify(docxDocAfter), 'utf8')

    // 3. Simulate 200 streaming tokens on a session with historical quoted turns
    const entries: MirrorEntry[] = []
    let seq = 1
    const sessionId = 'sess-bench-ppt'
    for (let turn = 1; turn <= 10; turn++) {
      entries.push({
        type: 'event',
        event: { type: 'turn/start', sessionId, seq: seq++, data: { turn } },
      })
      entries.push({
        type: 'event',
        event: {
          type: 'user/message',
          sessionId,
          seq: seq++,
          data: {
            message: {
              id: `t-${turn}`,
              content: [{
                type: 'text',
                text: `${DOC_CONTEXT_MARKER}\n${JSON.stringify({ requestId: `r-${turn}`, ranges: [{ quote: `历史引用片段 ${turn}` }] })}\n用户问题 ${turn}`,
              }],
            },
          },
        },
      })
      entries.push({
        type: 'event',
        event: {
          type: 'assistant/message',
          sessionId,
          seq: seq++,
          data: { message: { id: `a-${turn}`, content: [{ type: 'text', text: `已完成第 ${turn} 轮修改。` }] } },
        },
      })
      entries.push({
        type: 'event',
        event: { type: 'turn/end', sessionId, seq: seq++, data: { turn, reason: { kind: 'completed' } } },
      })
    }
    const tStreamStart = performance.now()
    for (let tok = 0; tok < 200; tok++) {
      entries.push({
        type: 'event',
        event: {
          type: 'assistant/message',
          sessionId,
          seq: seq++,
          data: { message: { id: 'a-live', content: [{ type: 'text', text: `增量文本${tok} ` }] } },
        },
      })
      recoverSentQuotesFromEntries(entries, sessionId)
      latestWrite(entries, sessionId)
    }
    const stream200Ms = performance.now() - tStreamStart

    console.log('[doc-perf-bench]', JSON.stringify({
      pptEditMs: Number(pptEditMs.toFixed(1)),
      pptReadMs: Number(pptReadMs.toFixed(1)),
      pptReadBytes,
      pptCondBytes,
      pptCtxChars,
      docxEditMs: Number(docxEditMs.toFixed(1)),
      docxReadMs: Number(docxReadMs.toFixed(1)),
      docxReadBytes,
      stream200Ms: Number(stream200Ms.toFixed(1)),
    }))
  }, 60_000)
})
