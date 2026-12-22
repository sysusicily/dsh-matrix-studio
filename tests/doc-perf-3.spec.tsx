// @vitest-environment happy-dom
import { describe, expect, it, vi } from 'vitest'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { Context } from '@deepseek-ai/cordis'
import { WorkStore } from '../src/host/store.js'
import { worksDirectory } from '../src/host/profile.js'
import { StudioRemote } from '../src/host/remote.js'
import { DOC_TOOL_DEFINITION } from '../src/host/doc-tool.js'
import { DOC_CONTEXT_MARKER, docContextText, docId, leaves, leafText, type Anchor, type DocDocument, type DocSelection } from '../src/shared/doc.js'
import { DOC_STYLE_GUIDE } from '../src/shared/doc-theme.js'

function makeSelection(doc: DocDocument, ranges: Anchor[]): DocSelection {
  return {
    id: docId(),
    workId: doc.workId,
    epoch: doc.epoch,
    revisionSnapshot: doc.revision,
    ranges,
    images: [],
    createdAt: new Date().toISOString(),
  }
}
import { renderDocument } from '../src/shared/doc-sanitize.js'
import { parsePptxProposalResult } from '../src/shared/pptx-proposal.js'
import { parseDocxProposalResult } from '../src/shared/docx-proposal.js'
import { recoverSentQuotesFromEntries } from '../src/shell/doc-sent-quotes.js'
import { base64ToBlobUrl } from '../src/shell/doc-canvas.js'
import { useDocActivities, type SessionStatusLike, type SessionStatusSource } from '../src/shell/session-activity.js'
import { DocList } from '../src/shell/doc-list.js'

describe('office-doc-perf-3: context slimming, batch/combined tools, preview cache & UI isolation', () => {
  it('slims PPTX docContextText by >50%, preserves instructions under >16KB load, and scopes style hints', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'perf3-ctx-'))
    try {
      const store = new WorkStore(worksDirectory(dir)).docs
      const created = await store.createDocWork(docId(), 'pptx', '年度复盘', 'sess-ctx-1')
      const req0 = docId()
      await store.prepareDocTurn({
        workId: created.work.id,
        sessionId: 'sess-ctx-1',
        requestId: req0,
        scope: { mode: 'document', epoch: created.document.epoch, baseDocRevision: created.document.revision },
      })
      const slides = Array.from({ length: 20 }, (_, i) => ({
        layout: 'bullets' as const,
        title: `第 ${i + 1} 页核心经营数据与季度增长分析报告`,
        bullets: [
          `第 ${i + 1} 页要点一：本季度核心指标持续提升，转化率与留存率均超出预期目标。`,
          `第 ${i + 1} 页要点二：重点推进大客户自动化交付流程与多端协同效率优化。`,
        ],
      }))
      const deckRes = await store.applyPptxToolEdit({ mode: 'deck', requestId: req0, slides }, 'sess-ctx-1')
      expect(deckRes.ok).toBe(true)

      const doc = await store.readDoc(created.work.id)
      const paraBlocks = doc.blocks.filter(b => b.kind === 'paragraph' || b.kind === 'heading')
      const b0 = paraBlocks[4]!
      const l0 = leaves(b0)[0]!
      const q0 = leafText(l0)

      const range0: Anchor = {
        rangeId: docId(),
        blockId: b0.id,
        leafId: l0.id,
        baseRevision: b0.revision,
        start: 0,
        end: q0.length,
        quote: q0,
      }
      const ctxCompact = docContextText({
        workId: doc.workId,
        sessionId: 'sess-ctx-1',
        requestId: docId(),
        scope: { mode: 'ranges', selection: makeSelection(doc, [range0]) },
      }, doc, undefined, '请把这句话改得更精炼并加粗标红')

      // Compact payload: < 1500 chars (down from ~3487 baseline), omits rangeId/leafId/start/end
      expect(ctxCompact.length).toBeLessThan(1500)
      expect(ctxCompact).not.toContain('"rangeId"')
      expect(ctxCompact).not.toContain('"leafId"')
      expect(ctxCompact).toContain('"targets"')
      expect(ctxCompact).toContain('【要求】')
      expect(ctxCompact).toContain('【严禁绕过工具】')
      // Mixed rewrite+style prompt should NOT trigger the pure-style-only hint
      expect(ctxCompact).not.toContain('无需重写文字')
      expect(ctxCompact).toContain('"mode":"replace"')

      // Pure style prompt SHOULD trigger the style hint
      const ctxStyleOnly = docContextText({
        workId: doc.workId,
        sessionId: 'sess-ctx-1',
        requestId: docId(),
        scope: { mode: 'ranges', selection: makeSelection(doc, [range0]) },
      }, doc, undefined, '把这段加粗并标红')
      expect(ctxStyleOnly).toContain('"mode":"style"')
      expect(ctxStyleOnly).toContain('无需重写文字')

      // Recover sent quote chips from the new compact targets JSON payload
      const recovered = recoverSentQuotesFromEntries([
        { type: 'event', event: { type: 'user/message', sessionId: 'sess-ctx-1', data: { id: 'm1', text: '改精炼' } } },
        { type: 'event', event: { type: 'user/message', sessionId: 'sess-ctx-1', data: { id: 'm2', text: ctxCompact } } },
      ], 'sess-ctx-1')
      expect(recovered.length).toBe(1)
      expect(recovered[0]!.items.length).toBe(1)
      const firstItem = recovered[0]!.items[0]!
      expect(firstItem.kind).toBe('text')
      if (firstItem.kind === 'text') expect(firstItem.quote).toBe(q0)

      // Over-budget multi-target load still preserves instructions at the end
      const hugeRanges: Anchor[] = paraBlocks.slice(0, 40).map((blk, idx) => {
        const lf = leaves(blk)[0]!
        const txt = leafText(lf)
        return {
          rangeId: `r${idx}`,
          blockId: blk.id,
          leafId: lf.id,
          baseRevision: blk.revision,
          start: 0,
          end: txt.length,
          quote: txt.repeat(12),
        }
      })
      const ctxHuge = docContextText({
        workId: doc.workId,
        sessionId: 'sess-ctx-1',
        requestId: docId(),
        scope: { mode: 'ranges', selection: makeSelection(doc, hugeRanges) },
      }, doc)
      expect(ctxHuge).toContain('【要求】')
      expect(ctxHuge).toContain('【严禁绕过工具】')

      // Global HTML tool description should no longer carry DOC_STYLE_GUIDE
      expect(DOC_TOOL_DEFINITION.description).not.toContain(DOC_STYLE_GUIDE)
      // HTML document mode context injects DOC_STYLE_GUIDE on demand
      const htmlCreated = await store.createDocWork(docId(), 'html', '视觉指南测试', 'sess-html-1')
      const htmlCtx = docContextText({
        workId: htmlCreated.work.id,
        sessionId: 'sess-html-1',
        requestId: docId(),
        scope: { mode: 'document', epoch: htmlCreated.document.epoch, baseDocRevision: htmlCreated.document.revision },
      }, htmlCreated.document)
      expect(htmlCtx).toContain(DOC_CONTEXT_MARKER)
      expect(htmlCtx).toContain(DOC_STYLE_GUIDE)
    } finally {
      await rm(dir, { recursive: true, force: true })
    }
  })

  it('validates batch style, combined replace+style, baseDocRevision tolerance, and DOCX color names', () => {
    const pStyle = parsePptxProposalResult({
      mode: 'style',
      baseDocRevision: 3,
      targets: [1, 2],
      bold: true,
      color: '红色',
    })
    expect(pStyle.ok).toBe(true)
    if (pStyle.ok && pStyle.proposal.mode === 'style') {
      expect(pStyle.proposal.targets).toEqual([1, 2])
      expect(pStyle.proposal.color).toBe('DC2626')
    }

    const pReplace = parsePptxProposalResult({
      mode: 'replace',
      baseDocRevision: 4,
      edits: [{ target: 1, text: '新标题', bold: true, color: '蓝色', fontSize: 28 }],
    })
    expect(pReplace.ok).toBe(true)
    if (pReplace.ok && pReplace.proposal.mode === 'replace') {
      expect(pReplace.proposal.edits[0]!.color).toBe('1D4ED8')
      expect(pReplace.proposal.edits[0]!.bold).toBe(true)
    }

    const dStyle = parseDocxProposalResult({
      mode: 'style',
      baseDocRevision: 2,
      targets: [1, 2],
      color: '红色',
      highlight: '标黄',
    })
    expect(dStyle.ok).toBe(true)
    if (dStyle.ok && dStyle.proposal.mode === 'style') {
      expect(dStyle.proposal.targets).toEqual([1, 2])
      expect(dStyle.proposal.color).toBe('DC2626')
      expect(dStyle.proposal.highlight).toBe('yellow')
    }

    const dDocRuns = parseDocxProposalResult({
      mode: 'document',
      blocks: [{
        kind: 'paragraph',
        runs: [{ text: '重点', color: '绿色', highlight: '标黄', bold: true }],
      }],
    })
    expect(dDocRuns.ok).toBe(true)
    if (dDocRuns.ok && dDocRuns.proposal.mode === 'document') {
      const first = dDocRuns.proposal.blocks[0]!
      if (first.kind === 'paragraph' && first.runs) {
        expect(first.runs[0]!.color).toBe('15803D')
        expect(first.runs[0]!.highlight).toBe('yellow')
      }
    }
  })

  it('executes atomic batch style and combined replace+style on PPTX and DOCX', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'perf3-atomic-'))
    try {
      const store = new WorkStore(worksDirectory(dir)).docs

      // 1. PPTX: batch style + rollback on invalid target + combined replace+style
      const ppt = await store.createDocWork(docId(), 'pptx', '原子测试PPT', 'sess-ppt-1')
      const reqDeck = docId()
      await store.prepareDocTurn({
        workId: ppt.work.id,
        sessionId: 'sess-ppt-1',
        requestId: reqDeck,
        scope: { mode: 'document', epoch: ppt.document.epoch, baseDocRevision: ppt.document.revision },
      })
      await store.applyPptxToolEdit({
        mode: 'deck',
        requestId: reqDeck,
        slides: [{ layout: 'bullets', title: '原始标题', bullets: ['要点甲', '要点乙'] }],
      }, 'sess-ppt-1')

      let docPpt = await store.readDoc(ppt.work.id)
      const pBlocks = docPpt.blocks.filter(b => b.kind === 'paragraph' || b.kind === 'heading')
      const [b1, b2] = [pBlocks[0]!, pBlocks[1]!]
      const [l1, l2] = [leaves(b1)[0]!, leaves(b2)[0]!]
      const ranges = [
        { rangeId: 'r1', blockId: b1.id, leafId: l1.id, baseRevision: b1.revision, start: 0, end: leafText(l1).length, quote: leafText(l1) },
        { rangeId: 'r2', blockId: b2.id, leafId: l2.id, baseRevision: b2.revision, start: 0, end: leafText(l2).length, quote: leafText(l2) },
      ]

      // Rollback test: target 99 is invalid, entire transaction must fail without bumping revision
      const revBeforeFail = docPpt.revision
      const reqFail = docId()
      await store.prepareDocTurn({
        workId: ppt.work.id, sessionId: 'sess-ppt-1', requestId: reqFail,
        scope: { mode: 'ranges', selection: makeSelection(docPpt, ranges) },
      })
      const failRes = await store.applyPptxToolEdit({
        mode: 'style', requestId: reqFail, targets: [1, 99], bold: true,
      }, 'sess-ppt-1')
      expect(failRes.ok).toBe(false)
      expect((await store.readDoc(ppt.work.id)).revision).toBe(revBeforeFail)

      // Batch style test: targets [1, 2] succeed in a single commit
      const reqBatch = docId()
      await store.prepareDocTurn({
        workId: ppt.work.id, sessionId: 'sess-ppt-1', requestId: reqBatch,
        scope: { mode: 'ranges', selection: makeSelection(docPpt, ranges) },
      })
      const batchRes = await store.applyPptxToolEdit({
        mode: 'style', requestId: reqBatch, targets: [1, 2], bold: true, color: '红色',
      }, 'sess-ppt-1')
      expect(batchRes.ok).toBe(true)
      docPpt = await store.readDoc(ppt.work.id)
      expect(docPpt.revision).toBe(revBeforeFail + 1)

      // Combined replace + style in one call
      const b1After = docPpt.blocks.find(b => b.id === b1.id)!
      const l1After = leaves(b1After)[0]!
      const reqCombo = docId()
      await store.prepareDocTurn({
        workId: ppt.work.id, sessionId: 'sess-ppt-1', requestId: reqCombo,
        scope: {
          mode: 'ranges',
          selection: makeSelection(docPpt, [{
            rangeId: docId(), blockId: b1After.id, leafId: l1After.id, baseRevision: b1After.revision, start: 0, end: leafText(l1After).length, quote: leafText(l1After),
          }]),
        },
      })
      const comboRes = await store.applyPptxToolEdit({
        mode: 'replace',
        requestId: reqCombo,
        edits: [{ target: 1, text: '全新高亮标题', bold: true, color: '蓝色' }],
      }, 'sess-ppt-1')
      expect(comboRes.ok).toBe(true)
      const docPptFinal = await store.readDoc(ppt.work.id)
      const b1Final = docPptFinal.blocks.find(b => b.id === b1.id)!
      expect(leafText(leaves(b1Final)[0]!)).toBe('全新高亮标题')
      expect(leaves(b1Final)[0]!.runs.some(r => 'marks' in r && r.marks.some(m => m.type === 'color' && m.hex === '1D4ED8'))).toBe(true)

      // 2. DOCX: batch style + combined replace+style
      const docx = await store.createDocWork(docId(), 'docx', '原子测试Word', 'sess-docx-1')
      const reqDocxInit = docId()
      await store.prepareDocTurn({
        workId: docx.work.id, sessionId: 'sess-docx-1', requestId: reqDocxInit,
        scope: { mode: 'document', epoch: docx.document.epoch, baseDocRevision: docx.document.revision },
      })
      await store.applyDocxToolEdit({
        mode: 'document',
        requestId: reqDocxInit,
        blocks: [
          { kind: 'paragraph', text: '第一段原始文案' },
          { kind: 'paragraph', text: '第二段原始文案' },
        ],
      }, 'sess-docx-1')

      let docWord = await store.readDoc(docx.work.id)
      const [w1, w2] = docWord.blocks
      const [wl1, wl2] = [leaves(w1!)[0]!, leaves(w2!)[0]!]
      const wRanges = [
        { rangeId: 'wr1', blockId: w1!.id, leafId: wl1.id, baseRevision: w1!.revision, start: 0, end: leafText(wl1).length, quote: leafText(wl1) },
        { rangeId: 'wr2', blockId: w2!.id, leafId: wl2.id, baseRevision: w2!.revision, start: 0, end: leafText(wl2).length, quote: leafText(wl2) },
      ]
      const reqWordBatch = docId()
      await store.prepareDocTurn({
        workId: docx.work.id, sessionId: 'sess-docx-1', requestId: reqWordBatch,
        scope: { mode: 'ranges', selection: makeSelection(docWord, wRanges) },
      })
      const wBatchRes = await store.applyDocxToolEdit({
        mode: 'style', requestId: reqWordBatch, targets: [1, 2], bold: true, color: '红色',
      }, 'sess-docx-1')
      expect(wBatchRes.ok).toBe(true)

      docWord = await store.readDoc(docx.work.id)
      const w1After = docWord.blocks.find(b => b.id === w1!.id)!
      const wl1After = leaves(w1After)[0]!
      const reqWordCombo = docId()
      await store.prepareDocTurn({
        workId: docx.work.id, sessionId: 'sess-docx-1', requestId: reqWordCombo,
        scope: {
          mode: 'ranges',
          selection: makeSelection(docWord, [{
            rangeId: docId(), blockId: w1After.id, leafId: wl1After.id, baseRevision: w1After.revision, start: 0, end: leafText(wl1After).length, quote: leafText(wl1After),
          }]),
        },
      })
      const wComboRes = await store.applyDocxToolEdit({
        mode: 'replace',
        requestId: reqWordCombo,
        edits: [{ target: 1, text: '修订后标黄文案', bold: true, highlight: '标黄' }],
      }, 'sess-docx-1')
      expect(wComboRes.ok).toBe(true)
      const docWordFinal = await store.readDoc(docx.work.id)
      const w1Final = docWordFinal.blocks.find(b => b.id === w1!.id)!
      expect(leafText(leaves(w1Final)[0]!)).toBe('修订后标黄文案')
      expect(leaves(w1Final)[0]!.runs.some(r => 'marks' in r && r.marks.some(m => m.type === 'highlight' && m.color === 'yellow'))).toBe(true)
    } finally {
      await rm(dir, { recursive: true, force: true })
    }
  })

  it('caches renderPptxPreview and renderDocxPdf per (workId, revision) and decodes base64 asynchronously', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'perf3-cache-'))
    const ctx = new Context()
    try {
      const renderImages = vi.fn(async () => ({
        pageCount: 1,
        images: [{ page: 1, png: new Uint8Array([137, 80, 78, 71]), width: 960, height: 540 }],
      }))
      const convert = vi.fn(async () => ({
        pdf: new Uint8Array([37, 80, 68, 70]),
      }))
      ctx.provide('officeKit', { renderImages, convert, convertTo: vi.fn() })
      const remote = new StudioRemote(ctx, { profileDir: dir })

      const ppt = await remote.createDocWork(docId(), 'pptx', '缓存PPT', '')
      const p1 = await remote.renderPptxPreview(ppt.work.id, ppt.document.revision)
      const p2 = await remote.renderPptxPreview(ppt.work.id, ppt.document.revision)
      expect(p1.available).toBe(true)
      expect(p2.available).toBe(true)
      expect(renderImages).toHaveBeenCalledTimes(1)

      const docx = await remote.createDocWork(docId(), 'docx', '缓存Word', '')
      const d1 = await remote.renderDocxPdf(docx.work.id, docx.document.revision)
      const d2 = await remote.renderDocxPdf(docx.work.id, docx.document.revision)
      expect(d1.available).toBe(true)
      expect(d2.available).toBe(true)
      expect(convert).toHaveBeenCalledTimes(1)

      // Async base64 -> Blob URL helper
      const url = await base64ToBlobUrl('SGVsbG8=', 'text/plain')
      expect(url.startsWith('blob:')).toBe(true)
      URL.revokeObjectURL(url)
    } finally {
      await rm(dir, { recursive: true, force: true })
    }
  })

  it('pauses DocList subscriptions in canvas mode, suppresses no-op activity re-renders, and emits content-visibility CSS', () => {
    // 1. CSS checks
    const html = renderDocument({
      schemaVersion: 1,
      workId: 'w-css',
      format: 'pptx',
      lang: 'zh-CN',
      epoch: 1,
      revision: 1,
      blocks: [],
      updatedAt: new Date().toISOString(),
    }, 'CSS Test')
    expect(html).toContain('content-visibility:auto')
    expect(html).not.toContain('background-attachment:fixed')
    expect(html).not.toContain('text-rendering:optimizeLegibility')

    // 2. DocList in canvas=true must NOT subscribe to statusSource
    const listeners = new Set<() => void>()
    let snap = new Map<string, SessionStatusLike>([['s1', { running: false }]])
    const subscribeSpy = vi.fn((fn: () => void) => {
      listeners.add(fn)
      return () => { listeners.delete(fn) }
    })
    const statusSource: SessionStatusSource = {
      getSnapshot: () => snap,
      subscribe: subscribeSpy,
    }

    const host = document.createElement('div')
    document.body.appendChild(host)
    const root = createRoot(host)

    act(() => {
      root.render(
        <DocList
          t={k => k}
          works={[{ id: 'w1', channel: 'doc', title: 'Doc 1', status: '创作中', blocks: [], sessionId: 's1', createdAt: '', updatedAt: '' }]}
          controls={{
            editingId: undefined, draftTitle: '', confirmId: undefined,
            onEdit: () => {}, onDraftTitle: () => {}, onSaveTitle: () => {}, onCancelEdit: () => {},
            onAskDelete: () => {}, onConfirmDelete: () => {}, onCancelDelete: () => {},
          }}
          canvas={true}
          loading={false}
          failed={false}
          statusSource={statusSource}
          onOpen={() => {}}
          onCopy={async () => {}}
          onReload={() => {}}
        />,
      )
    })
    expect(subscribeSpy).not.toHaveBeenCalled()

    // 3. useDocActivities suppresses re-render when activity state did not change
    let renders = 0
    function Probe() {
      renders++
      const activityOf = useDocActivities(['s1'], statusSource, undefined)
      return <span data-state={activityOf('s1')} />
    }
    act(() => { root.render(<Probe />) })
    expect(renders).toBe(1)
    expect(subscribeSpy).toHaveBeenCalledTimes(1)

    // Notify with unchanged activity (still idle) -> should NOT re-render
    act(() => { for (const fn of listeners) fn() })
    expect(renders).toBe(1)

    // Transition s1 to running -> SHOULD re-render
    snap = new Map<string, SessionStatusLike>([['s1', { running: true }]])
    act(() => { for (const fn of listeners) fn() })
    expect(renders).toBe(2)
    expect(host.querySelector('span')?.getAttribute('data-state')).toBe('running')

    act(() => { root.unmount() })
    host.remove()
  })
})
