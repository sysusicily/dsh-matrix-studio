import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { WorkStore } from '../src/host/store.ts'
import { createDocToolDefinition } from '../src/host/doc-tool.ts'
import { docContextText, docId, type Anchor, type TurnContext } from '../src/shared/doc.ts'
import { validateSelection } from '../src/shared/doc-sanitize.ts'

describe('office interactive HTML editing (inspect, compact context, find/replace patch, vm syntax check)', () => {
  const roots: string[] = []
  afterEach(async () => {
    await Promise.all(roots.splice(0).map(dir => rm(dir, { recursive: true, force: true })))
  })

  it('validates interactive anchors only on docs with rawHtml, caps context at 16KB, supports mode="inspect", and patches rawHtml with vm syntax guard', async () => {
    const root = await mkdtemp(join(tmpdir(), 'studio-interactive-edit-'))
    roots.push(root)
    const docs = new WorkStore(join(root, 'works')).docs
    const filler = Array.from({ length: 900 }, (_, i) => `  // padding line ${i + 1}: ${'x'.repeat(55)}`).join('\n')
    const bigInteractiveHtml = `<!DOCTYPE html><html><head><title>核价器</title><style>
:root { --brand: #1f6b4f; }
.price-big { color: var(--brand); }
</style></head><body>
<section id="resultCard" class="card">
  <span id="priceBig" class="price-big">—</span>
</section>
<script>
var DEFAULTS = {
  marginRate: 15,
  vatRate: 13
};
${filler}
function renderPrice() {
  document.getElementById('priceBig').textContent = '¥6.05';
}
renderPrice();
</script></body></html>`
    expect(bigInteractiveHtml.length).toBeGreaterThan(60_000)

    const { work, document: doc } = await docs.importDocWork('imp-big', '核价器', bigInteractiveHtml, 'sess-big')
    const anchor: Anchor = {
      rangeId: docId(),
      blockId: '__raw__',
      leafId: '__raw__',
      baseRevision: doc.revision,
      start: 0,
      end: 5,
      quote: '¥6.05',
      interactive: {
        selector: '#priceBig',
        tag: 'span',
        kind: 'text',
        outerHtml: '<span id="priceBig" class="price-big">¥6.05</span>',
      },
    }
    const selection = {
      id: docId(),
      workId: work.id,
      epoch: doc.epoch,
      revisionSnapshot: doc.revision,
      ranges: [anchor],
      images: [],
      createdAt: new Date().toISOString(),
    }
    // Interactive anchor validates cleanly on rawHtml doc, and is rejected on static doc.
    expect(() => validateSelection(doc, selection)).not.toThrow()
    const { rawHtml: _omit, ...staticDoc } = doc
    expect(() => validateSelection(staticDoc, selection)).toThrow('invalid')

    const turn: TurnContext = {
      workId: work.id,
      sessionId: 'sess-big',
      requestId: docId(),
      scope: { mode: 'ranges', selection },
    }
    await docs.prepareDocTurn(turn)

    // Compact context stays strictly <= 16KB and includes structural map + matched slices.
    const ctxText = docContextText(turn, doc, undefined, '把默认毛利率 marginRate 从 15 改成 20')
    expect(ctxText.length).toBeLessThanOrEqual(16_000)
    expect(ctxText).toContain('交互式 HTML 源码结构地图')
    expect(ctxText).toContain('function renderPrice')
    expect(ctxText).toContain('marginRate: 15')
    expect(ctxText).toContain('mode="inspect"')

    const tool = createDocToolDefinition(docs)

    // 1. Read-only mode="inspect" by query & by line range (does not bump revision).
    const inspected = await tool.execute({ mode: 'inspect', query: 'marginRate' }, { sessionId: 'sess-big' }) as { content: string; applied: boolean }
    expect(inspected.applied).toBe(false)
    expect(inspected.content).toContain('marginRate: 15')
    expect((await docs.readDoc(work.id)).revision).toBe(1)

    // 2. Non-existent find is rejected with diagnostic.
    await expect(tool.execute({
      mode: 'replace',
      edits: [{ find: 'doesNotExistInSource', replace: 'x' }],
    }, { sessionId: 'sess-big' })).rejects.toThrow(/未找到匹配/)

    // 3. Duplicate find is rejected with line numbers.
    await expect(tool.execute({
      mode: 'replace',
      edits: [{ find: 'padding line', replace: 'x' }],
    }, { sessionId: 'sess-big' })).rejects.toThrow(/命中了多处/)

    // 4. JS SyntaxError in inline <script> is blocked before commit.
    await expect(tool.execute({
      mode: 'replace',
      edits: [{ find: 'marginRate: 15,', replace: 'marginRate: (((,' }],
    }, { sessionId: 'sess-big' })).rejects.toThrow(/JavaScript 语法错误/)
    expect((await docs.readDoc(work.id)).revision).toBe(1)

    // 5. Valid unique find/replace patch commits atomically and preserves interactivity.
    const patched = await tool.execute({
      mode: 'replace',
      edits: [
        { find: 'marginRate: 15,', replace: 'marginRate: 20,' },
        { find: '--brand: #1f6b4f;', replace: '--brand: #1d4ed8;' },
      ],
    }, { sessionId: 'sess-big' }) as { applied: boolean; revision: number }
    expect(patched.applied).toBe(true)
    expect(patched.revision).toBe(2)

    const updated = await docs.readDoc(work.id)
    expect(updated.rawHtml).toContain('marginRate: 20,')
    expect(updated.rawHtml).toContain('--brand: #1d4ed8;')
    expect(updated.rawHtml).toContain('renderPrice();')
    expect((await docs.exportDoc(work.id, 2)).html).toBe(updated.rawHtml)

    // 6. Rollback to v1 restores original rawHtml.
    const rolled = await docs.restoreDocVersion(work.id, 1, updated.revision, 'rb-1')
    expect(rolled.status).toBe('accepted')
    expect((await docs.readDoc(work.id)).rawHtml).toContain('marginRate: 15,')
  })
})
