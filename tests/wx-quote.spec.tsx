// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { WxArticleStudio } from '../src/shell/wx-article-studio.js'
import { WxTietuStudio } from '../src/shell/wx-tietu-studio.js'
import { registerChat } from '../src/shell/doc-chat-bridge.js'
import { studioStorage } from '../src/shell/view-state.js'
import type { StudioApi } from '../src/shell/api.js'
import type { WxQuoteItem } from '../src/shared/wx-quote.js'
import { defaultTietuSpec } from '../src/shared/tietu.js'
import { newWork, withArticleContent, withSession, withTietu, withWxType, type Work } from '../src/shared/work.js'
import { WorkStore } from '../src/host/store.js'
import { createWxToolDefinitions, WX_TOOL_NAMES } from '../src/host/wx-tool.js'
import { installWxContext, setPendingWxQuotes, WX_CONTEXT_MARKER } from '../src/host/wx-context.js'

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

const TINY_PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII='

let host: HTMLDivElement
let root: Root

beforeEach(() => {
  studioStorage().clear()
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
})

afterEach(async () => {
  await act(async () => { root.unmount() })
  host.remove()
})

function makeMinimalApi(overrides: Partial<StudioApi> = {}): StudioApi {
  return {
    listWorks: async () => ({ works: [], errors: [] }),
    createWork: async () => ({} as Work),
    ensureSession: async () => ({} as Work),
    addEvidence: async () => ({} as Work),
    saveBrief: async () => ({} as Work),
    adoptVersion: async () => ({} as never),
    listVersions: async () => [],
    restoreVersion: async () => ({} as never),
    getVersion: async () => ({} as never),
    copyWork: async () => ({} as Work),
    cachedToolStatus: async () => undefined,
    addMaterial: async () => ({ ok: false, failure: { code: 'failed' } }),
    removeMaterial: async () => ({} as Work),
    listMaterials: async () => [],
    resolveLink: async () => ({ unsupported: true }),
    toolStatus: async () => ({ checkedAt: '', tools: [] }),
    renameWork: async () => ({} as Work),
    deleteWork: async () => undefined,
    acceptPatch: async () => ({ status: 'stale' }),
    completeTurn: async () => ({ status: 'unavailable', prose: '', patches: [] }),
    callAdapter: async () => ({ status: 'ready', loggedIn: true }),
    rebindDocSession: async () => ({} as Work),
    getDocAsset: async () => ({} as never),
    listDocFormats: async () => [],
    createDocWork: async () => ({} as never),
    fetchDocHtml: async () => ({ html: '', title: '' }),
    importDocWork: async () => ({} as never),
    readDoc: async () => ({} as never),
    saveDocBlocks: async () => ({} as never),
    saveDocStructure: async () => ({} as never),
    prepareDocTurn: async () => ({ requestId: 'r1', expiresAt: '' }),
    cancelDocTurn: async () => true,
    importDocImage: async () => ({} as never),
    getDocThumbnail: async () => '',
    prepareDocImages: async () => [],
    applyDocPatch: async () => ({} as never),
    adoptDoc: async () => ({} as never),
    writeDocBodies: async () => ({} as never),
    listDocVersions: async () => [],
    getDocVersion: async () => ({} as never),
    restoreDocVersion: async () => ({} as never),
    exportDoc: async () => ({ filename: 'a.html', html: '' }),
    ...overrides,
  }
}

describe('WeChat Studio reusable quoting (blocks, tables, text, images)', () => {
  it('supports quoting table rows/cells, picked blocks, inline/cover images (with File attachment), and clearing in WxArticleStudio', async () => {
    let work = withSession(withWxType(newWork('wx', 'wx-q-1', '对比评测文章'), 'article'), 'sess-q-1')
    work = withArticleContent(work, {
      title: '对比评测文章',
      articleThemeId: 'editorial-sage',
      articleHtml: [
        '<p>这是导语段落，用来测试文字与区块引用能力。</p>',
        '<blockquote>核心观点：好工具应该让人专注内容本身。</blockquote>',
        '<table><thead><tr><th>维度</th><th>方案A</th><th>方案B</th></tr></thead><tbody><tr><td>速度</td><td>快</td><td>中</td></tr></tbody></table>',
        `<p><img src="${TINY_PNG}" alt="架构示意图" /></p>`,
      ].join(''),
      coverCrop: {
        filename: 'cover.png',
        mime: 'image/png',
        assetPath: 'cover.png',
        dataUrl: TINY_PNG,
      },
    })

    const preparedCalls: Array<{ workId: string; sessionId: string; quotes: readonly WxQuoteItem[] }> = []
    let clearedCount = 0
    const attachedFiles: File[] = []
    const api = makeMinimalApi({
      prepareWxQuotes: async (workId, sessionId, quotes) => {
        preparedCalls.push({ workId, sessionId, quotes })
        return { hostInjected: true }
      },
      clearWxQuotes: async () => {
        clearedCount += 1
        return true
      },
    })

    const unregister = registerChat(work.id, {
      focus: () => true,
      append: () => true,
      replace: () => true,
      attach: files => { attachedFiles.push(...files); return true },
    })

    try {
      await act(async () => {
        root.render(
          <WxArticleStudio
            api={api}
            work={work}
            zh
            account={undefined}
            accountOutcome={undefined}
            onWorkChange={() => undefined}
            onConvertToTietu={() => undefined}
            onOpenPush={() => undefined}
          />,
        )
      })

      const editor = host.querySelector('[data-wx-article-editor]') as HTMLElement
      expect(editor).toBeTruthy()

      // 1. Click a table cell -> floating bar shows 4 table scopes; switch to 整行 and quote
      const dataCell = editor.querySelector('tbody td') as HTMLElement
      expect(dataCell).toBeTruthy()
      await act(async () => { dataCell.click() })
      expect(host.querySelector('[data-wx-float-bar]')).toBeTruthy()
      const rowScopeBtn = host.querySelector('[data-table-scope="row"]') as HTMLButtonElement
      expect(rowScopeBtn).toBeTruthy()
      await act(async () => { rowScopeBtn.click() })
      const addBtn = host.querySelector('[data-action="wx-float-add"]') as HTMLButtonElement
      expect(addBtn.textContent).toContain('第 2 行')
      await act(async () => { addBtn.click() })

      expect(host.querySelector('[data-wx-refs]')).toBeTruthy()
      expect(host.querySelector('[data-wx-quote-chip="table-row"]')).toBeTruthy()
      expect(preparedCalls.at(-1)?.quotes.at(-1)?.table?.scope).toBe('row')
      expect(preparedCalls.at(-1)?.quotes.at(-1)?.table?.rowIndex).toBe(1)

      // 2. Even WITHOUT pickMode, clicking a rich object block (blockquote) works AND survives body blur before clicking Add
      const quoteEl = editor.querySelector('blockquote') as HTMLElement
      await act(async () => { quoteEl.click() })
      await act(async () => { editor.dispatchEvent(new FocusEvent('focusout', { bubbles: true })) })
      const addBlockBtn = host.querySelector('[data-action="wx-float-add"]') as HTMLButtonElement
      expect(addBlockBtn).toBeTruthy()
      expect(addBlockBtn.textContent).toContain('提示块')
      await act(async () => { addBlockBtn.click() })
      expect(host.querySelector('[data-wx-quote-chip="callout"]')).toBeTruthy()

      // 2b. Enable Pick Block mode -> click a plain paragraph -> quote block & exit pick mode
      const pickToggle = host.querySelector('[data-action="toggle-wx-pick-mode"]') as HTMLButtonElement
      await act(async () => { pickToggle.click() })
      expect(pickToggle.getAttribute('aria-pressed')).toBe('true')
      const paraEl = editor.querySelector('p') as HTMLElement
      await act(async () => { paraEl.click() })
      const addParaBtn = host.querySelector('[data-action="wx-float-add"]') as HTMLButtonElement
      expect(addParaBtn).toBeTruthy()
      expect(addParaBtn.textContent).toContain('区块')
      await act(async () => { addParaBtn.click() })
      expect(host.querySelector('[data-wx-quote-chip="block"]')).toBeTruthy()
      expect(pickToggle.getAttribute('aria-pressed')).toBe('false')

      // 3. Click inline image -> quote image & attach File to native composer
      const inlineImg = editor.querySelector('img') as HTMLImageElement
      await act(async () => { inlineImg.click() })
      const addImgBtn = host.querySelector('[data-action="wx-float-add"]') as HTMLButtonElement
      expect(addImgBtn.textContent).toContain('图片')
      await act(async () => { addImgBtn.click() })
      expect(host.querySelector('[data-wx-quote-chip="image"]')).toBeTruthy()
      expect(attachedFiles.length).toBe(1)
      expect(attachedFiles[0]?.type).toBe('image/png')

      // 4. Clear all staged quotes
      const clearBtn = host.querySelector('[data-action="wx-clear-quotes"]') as HTMLButtonElement
      await act(async () => { clearBtn.click() })
      expect(host.querySelector('[data-wx-refs]')).toBeNull()
      expect(clearedCount).toBe(1)
    } finally {
      unregister()
    }
  })

  it('supports staging card quotes in WxTietuStudio', async () => {
    const work = withTietu(
      withSession(withWxType(newWork('wx', 'wx-tie-q', '贴图测试'), 'tietu'), 'sess-tie-q'),
      defaultTietuSpec('贴图测试'),
    )
    const preparedCalls: Array<readonly WxQuoteItem[]> = []
    const api = makeMinimalApi({
      prepareWxQuotes: async (_workId, _sessionId, quotes) => {
        preparedCalls.push(quotes)
        return { hostInjected: true }
      },
      clearWxQuotes: async () => true,
    })

    await act(async () => {
      root.render(
        <WxTietuStudio
          api={api}
          work={work}
          zh
          account={undefined}
          accountOutcome={undefined}
          onWorkChange={() => undefined}
          onConvertToArticle={() => undefined}
          onOpenPush={() => undefined}
        />,
      )
    })

    const quoteCardBtn = host.querySelector('[data-action="tietu-quote-card"]') as HTMLButtonElement
    expect(quoteCardBtn).toBeTruthy()
    await act(async () => { quoteCardBtn.click() })

    expect(host.querySelector('[data-wx-refs]')).toBeTruthy()
    expect(host.querySelector('[data-wx-quote-chip="card"]')).toBeTruthy()
    expect(preparedCalls.at(-1)?.[0]?.tietuCard?.cardId).toBe(work.tietu?.cards[0]?.id)
  })

  it('injects pending quotes once in host agent/pre-step and supports multi-snippet edits in wx_patch_article_html', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'wx-quote-host-'))
    try {
      const store = new WorkStore(join(dir, 'works'))
      let work = await store.create('wx', undefined, 'sess-host-q')
      work = withWxType(work, 'article')
      work = withArticleContent(work, {
        title: '宿主测试文章',
        articleThemeId: 'editorial-sage',
        articleHtml: '<p>第一段保留不变。</p><blockquote>旧观点内容</blockquote><table><tbody><tr><td>旧数值</td></tr></tbody></table>',
      })
      const { saveWork, readWork } = await import('../src/host/store.js')
      await saveWork(store.worksDir!, work)

      // 1. Verify installWxContext injects staged quotes once on step 1
      let listener: ((payload: unknown, next: () => Promise<{ messages: unknown[] }>) => Promise<{ messages: unknown[] }>) | undefined
      const fakeCtx = {
        on(name: string, fn: typeof listener) {
          if (name === 'agent/pre-step') listener = fn
          return () => undefined
        },
      }
      installWxContext(fakeCtx as never, store, dir)
      setPendingWxQuotes(work.id, 'sess-host-q', [
        {
          id: 'q1',
          kind: 'callout',
          quote: '旧观点内容',
          html: '<blockquote>旧观点内容</blockquote>',
        },
        {
          id: 'q2',
          kind: 'table-cell',
          quote: '旧数值',
          table: { scope: 'cell', rowIndex: 0, colIndex: 0, rowCount: 1, colCount: 1 },
        },
      ])

      const first = await listener!(
        { step: 1, agent: { session: { id: 'sess-host-q' } }, messages: [] },
        async () => ({ messages: [] }),
      )
      const firstText = ((first.messages[0] as { content: { text: string }[] }).content[0]!).text
      expect(firstText).toContain(WX_CONTEXT_MARKER)
      expect(firstText).toContain('【用户本次精准引用的修改目标（指哪改哪）】')
      expect(firstText).toContain('旧观点内容')
      expect(firstText).toContain('第 1 行第 1 列单元格')

      // Second turn without new quotes does not re-inject consumed quotes
      const second = await listener!(
        { step: 1, agent: { session: { id: 'sess-host-q' } }, messages: [] },
        async () => ({ messages: [] }),
      )
      const secondText = ((second.messages[0] as { content: { text: string }[] }).content[0]!).text
      expect(secondText).not.toContain('【用户本次精准引用的修改目标（指哪改哪）】')

      // 2. Verify wx_patch_article_html applies multi-snippet `edits` surgically while keeping untouched text
      const tools = createWxToolDefinitions(store)
      const patchTool = tools.find(t => t.name === WX_TOOL_NAMES.patchArticleHtml)!
      const rawResult = await patchTool.execute({
        workId: work.id,
        edits: [
          { targetSnippet: '旧观点内容', replacementHtml: '更新后的精准观点' },
          { targetSnippet: '旧数值', replacementHtml: '99.5%' },
        ],
      })
      const parsed = JSON.parse(String(rawResult)) as { ok: boolean }
      expect(parsed.ok).toBe(true)

      const updated = await readWork(store.worksDir!, work.id)
      expect(updated.articleHtml).toContain('第一段保留不变。')
      expect(updated.articleHtml).toContain('更新后的精准观点')
      expect(updated.articleHtml).toContain('99.5%')
      expect(updated.articleHtml).not.toContain('旧观点内容')
      expect(updated.articleHtml).not.toContain('旧数值')
    } finally {
      await rm(dir, { recursive: true, force: true })
    }
  })

  it('does NOT overwrite article body with assistant summary reply after wx_patch_article_html synced during tool/result', async () => {
    let work = withSession(withWxType(newWork('wx', 'wx-sync-safe', '大睡理论数据拆解'), 'article'), 'sess-sync-safe')
    work = withArticleContent(work, {
      title: '大睡理论数据拆解',
      articleThemeId: 'editorial-sage',
      articleDigest: '旧摘要',
      articleHtml: '<p>这是原本完整且很长的深度文章正文第一段，包含核心论据与数据表格分析，绝对不能被助手的总结回复覆盖。</p><h2>01 · 核心数据表</h2><p>这里是详细的数据解读内容，共超过两百字用于验证正文完整性不会被破坏。</p>',
    })
    work = { ...work, updatedAt: '2026-12-30T10:00:00.000Z' }

    const remoteAfterTool: Work = {
      ...withArticleContent(work, { articleDigest: '优化后的 95 字精准摘要内容，紧扣文章数据表与核心结论。' }),
      updatedAt: '2026-12-30T10:01:00.000Z',
    }
    let currentRemote = work
    const saveCalls: unknown[] = []
    const listeners = new Set<() => void>()
    const entries: Array<{ type: 'event'; event: { type: string; sessionId: string; seq: number; data?: unknown } }> = []
    const mirror = {
      window: () => ({ entries: [...entries] }),
      subscribe: (_sid: string, cb: () => void) => {
        listeners.add(cb)
        return () => { listeners.delete(cb) }
      },
      prompt: async () => undefined,
    }
    const emit = (type: string, data?: unknown) => {
      entries.push({ type: 'event', event: { type, sessionId: 'sess-sync-safe', seq: entries.length + 1, data } })
      for (const cb of listeners) cb()
    }

    const api = makeMinimalApi({
      mirror: mirror as never,
      readWxWork: async () => currentRemote,
      saveWxArticle: async (_id, patch) => {
        saveCalls.push(patch)
        return currentRemote
      },
    })

    await act(async () => {
      root.render(
        <WxArticleStudio
          api={api}
          work={work}
          zh
          account={undefined}
          accountOutcome={undefined}
          onWorkChange={() => undefined}
          onConvertToTietu={() => undefined}
          onOpenPush={() => undefined}
        />,
      )
    })

    // 1. User sends prompt & AI runs wx_patch_article_html -> host updates digest -> tool/result fires
    currentRemote = remoteAfterTool
    await act(async () => {
      emit('user/message', { message: { content: '优化一下摘要内容' } })
      emit('tool/call', { toolName: 'wx_patch_article_html', callId: 'c1' })
      emit('tool/result', { toolName: 'wx_patch_article_html', callId: 'c1', result: { ok: true, workId: work.id } })
      await Promise.resolve()
    })

    // 2. AI finishes turn with a multi-paragraph summary + alternatives reply
    await act(async () => {
      emit('assistant/message', {
        message: {
          content: '文章摘要已优化并同步到右侧画布，仍为 95 字。\n\n## 当前摘要\n\n优化后的 95 字精准摘要内容。\n\n## 备选一\n\n这是另一条备选摘要供参考，字数足够长以测试不会误触发全文覆盖。',
        },
      })
      emit('turn/end', {})
      await new Promise(r => setTimeout(r, 20))
    })

    // Digest was synced from tool, body is 100% preserved, and fallback NEVER called saveWxArticle!
    const digestEl = host.querySelector('[data-wx-digest-box] textarea') as HTMLTextAreaElement
    const editorEl = host.querySelector('[data-wx-article-editor]') as HTMLElement
    expect(digestEl.value).toContain('优化后的 95 字精准摘要内容')
    expect(editorEl.textContent).toContain('核心数据表')
    expect(editorEl.textContent).not.toContain('文章摘要已优化并同步到右侧画布')
    expect(saveCalls.length).toBe(0)
  })

  it('deduplicates unchanged snapshots, counts plain-text chars, and restores body + digest cleanly via StudioRemote', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'wx-ver-restore-'))
    try {
      const { Context } = await import('@deepseek-ai/cordis')
      const { StudioRemote } = await import('../src/host/remote.js')
      const ctx = new Context()
      const remote = new StudioRemote(ctx, { profileDir: dir })
      const created = await remote.createWxWork('article', '版本恢复测试', '', '', JSON.stringify({ themeId: 'editorial-sage' }))

      await remote.saveWxArticle(created.id, JSON.stringify({
        title: '第一版标题',
        articleHtml: '<p>这是第一版完整正文内容。</p>',
        articleDigest: '第一版精准摘要',
      }))
      // Identical save must NOT create a duplicate version
      await remote.saveWxArticle(created.id, JSON.stringify({
        title: '第一版标题',
        articleHtml: '<p>这是第一版完整正文内容。</p>',
        articleDigest: '第一版精准摘要',
      }))
      await remote.saveWxArticle(created.id, JSON.stringify({
        title: '第二版标题',
        articleHtml: '<p>这是第二版被改写后的正文。</p>',
        articleDigest: '第二版摘要',
      }))

      const listed = await remote.listVersions(created.id)
      expect(listed.length).toBe(2)
      // Plain-text char count (12 chars), NOT inflated inline-style HTML length!
      const v1 = listed.find(v => v.n === 1)!
      expect(v1.chars).toBe('这是第一版完整正文内容。'.length)

      const restored = await remote.restoreVersion(created.id, 1)
      expect(restored.work.title).toBe('第一版标题')
      expect(restored.work.articleHtml).toContain('这是第一版完整正文内容。')
      expect(restored.work.articleDigest).toBe('第一版精准摘要')
    } finally {
      await rm(dir, { recursive: true, force: true })
    }
  })
})
