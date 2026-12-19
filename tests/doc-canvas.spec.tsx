// @vitest-environment happy-dom
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { Context } from '@deepseek-ai/cordis'
import { expect, it, vi } from 'vitest'
import { apply } from '../src/host/index.ts'
import { parseHtml } from '../src/shared/doc-sanitize.ts'
import { registerChat } from '../src/shell/doc-chat-bridge.ts'
import { DocCanvas } from '../src/shell/doc-canvas.tsx'
import { documentHtml } from '../src/shell/doc-reader.tsx'
import { selectRange } from '../src/shell/doc-selection.ts'
import type { StudioApi } from '../src/shell/api.ts'
import type { MirrorEntry } from '../src/shell/session-mirror.ts'
import type { TurnContext } from '../src/shared/doc.ts'

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

it('renders only read/source views, quotes from reading mode, injects selection via host pre-step, and commits the tool answer', async () => {
  const profileDir = await mkdtemp(join(tmpdir(), 'doc-canvas-'))
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  const frame = () => container.querySelector<HTMLIFrameElement>('iframe.ms-doc-reader-frame')!
  try {
    const ctx = new Context()
    const remote = apply(ctx, { profileDir })
    const { work } = await remote.createDocWork('new', 'html', '测试', 'session')
    await remote.writeDocBodies(work.id, 'seed', 1, parseHtml('<p>西湖，西湖。</p>'), true)
    const entries: MirrorEntry[] = []
    let notify = () => {}
    const prompt = vi.fn(async () => {})
    const api = Object.assign(remote, { mirror: {
      exists: () => true, retain: () => () => {}, prompt,
      window: () => ({ entries, revision: entries.length, hasMore: false }),
      subscribe: (_: string, cb: () => void) => { notify = cb; return () => {} },
    } }) as unknown as StudioApi
    const prepared = vi.spyOn(api, 'prepareDocTurn')
    const submit = vi.spyOn(api, 'applyDocPatch')
    const read = vi.spyOn(api, 'readDoc')
    let composer = ''
    const release = registerChat(work.id, {
      focus: () => true,
      append: text => { composer = composer ? `${composer}\n\n${text}` : text; return true },
      replace: (before, after) => { composer = composer.split(before).join(after); return true },
      attach: () => true,
    })
    await act(async () => {
      root.render(<DocCanvas api={api} work={work} onBack={vi.fn()} onWork={vi.fn()} autoFocus={false} zh
        renderChat={() => <div data-chat="native" />} />)
    })
    await act(async () => { await read.mock.results[0].value })
    // Only Read and Source tabs exist; no contentEditable editor.
    const tabs = Array.from(container.querySelectorAll('[role="tab"]')).map(el => el.textContent)
    expect(tabs).toEqual(['阅读', '源码'])
    expect(container.querySelector('[contenteditable=true]')).toBeNull()

    await act(async () => {
      await vi.waitFor(() => {
        expect(frame()?.contentDocument?.querySelector('.doc-content p')?.textContent).toBe('西湖，西湖。')
      })
    })
    const idoc = frame().contentDocument!
    const text = idoc.querySelector('.doc-content p')!.firstChild!
    const range = idoc.createRange()
    range.setStart(text, 3)
    range.setEnd(text, 5)
    await act(async () => {
      selectRange(range)
      idoc.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', ctrlKey: true, bubbles: true }))
    })
    await act(async () => {
      await vi.waitFor(() => expect(prepared).toHaveBeenCalledOnce())
      await prepared.mock.results[0].value
    })
    // Composer stays free of raw protocol JSON; chips render cleanly in the chat column.
    expect(composer).toBe('')
    expect(container.querySelector('.ms-doc-refs')?.textContent).toContain('西湖')
    const turn: TurnContext = prepared.mock.calls[0][0]
    if (turn.scope.mode !== 'ranges') throw Error('expected local edit')
    const [anchor] = turn.scope.selection.ranges
    expect(anchor).toMatchObject({ start: 3, end: 5, quote: '西湖', baseRevision: 1 })
    // Host pre-step silently injects the prepared selection context for the model.
    const admitted = [{ content: [{ type: 'text', text: '把这里改成白堤' }] }]
    const stepResult = await ctx.waterfall(
      'agent/pre-step' as never,
      { agent: { session: { id: 'session' } }, messages: admitted, step: 1, signal: { aborted: false } } as never,
      (async () => ({ messages: admitted })) as never,
    ) as { messages: { content: { text: string }[] }[] }
    expect(stepResult.messages[1]?.content[0]?.text).toContain('文档编辑上下文')
    expect(stepResult.messages[1]?.content[0]?.text).toContain(anchor.rangeId)
    const proposal = { requestId: turn.requestId, kind: 'ranges', edits: [
      { rangeId: anchor.rangeId, baseRevision: 1, replacementText: '白堤' },
    ] }
    entries.push(
      { type: 'event', event: { type: 'turn/start', data: { turn: 1, requestId: turn.requestId } } },
      { type: 'event', event: { type: 'tool/result', data: { turn: 1, toolName: 'matrix_studio_edit_doc', result: proposal } } },
      { type: 'event', event: { type: 'turn/end', data: { turn: 1, reason: { kind: 'completed' } } } },
    )
    await act(async () => { notify(); await new Promise(resolve => requestAnimationFrame(resolve)) })
    expect(container.querySelector('.ms-doc-refs')).toBeNull()
    await act(async () => {
      await vi.waitFor(() => expect(submit).toHaveBeenCalledOnce())
      await submit.mock.results[0].value
    })
    await act(async () => {
      await vi.waitFor(() => {
        const f = frame()
        const rendered = f.contentDocument?.body?.innerHTML || f.getAttribute('srcdoc') || ''
        expect(rendered).toContain('西湖，白堤。')
      })
    })
    expect((await remote.exportDoc(work.id, 3)).html).toContain('西湖，白堤。')
    expect((await remote.readDoc(work.id)).revision).toBe(3)
    const restore = vi.spyOn(api, 'restoreDocVersion')
    for (const [index, label, expected] of [[0, '撤销', '西湖，西湖。'], [1, '重做', '西湖，白堤。']] as const) {
      await act(async () => {
        container.querySelector<HTMLButtonElement>(`button[title="${label}"]`)!.click()
        await vi.waitFor(() => expect(restore).toHaveBeenCalledTimes(index + 1))
        await restore.mock.results[index].value
      })
      await act(async () => {
        await vi.waitFor(() => {
          const f = frame()
          const rendered = f.contentDocument?.body?.innerHTML || f.getAttribute('srcdoc') || ''
          expect(rendered).toContain(expected)
        })
      })
      expect((await remote.readDoc(work.id)).revision).toBe(4 + index)
    }
    release()
  } finally {
    act(() => root.unmount())
    container.remove()
    await rm(profileDir, { recursive: true, force: true })
  }
})

it('quotes table cells and rich HTML blocks by clicking the floating Add to chat button', async () => {
  const profileDir = await mkdtemp(join(tmpdir(), 'doc-canvas-quote-'))
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  const frame = () => container.querySelector<HTMLIFrameElement>('iframe.ms-doc-reader-frame')!
  try {
    const ctx = new Context()
    const remote = apply(ctx, { profileDir })
    const { work } = await remote.createDocWork('new-rich', 'html', '报表', 'session-rich')
    const richHtml = '<header class="hero theme-ocean"><h1>季度报告</h1><p class="lead">核心增长亮点</p></header>'
      + '<div class="stats"><div class="stat"><span class="stat-value">4</span><span class="stat-label">类检查项</span></div>'
      + '<div class="stat"><span class="stat-value">3</span><span class="stat-label">种结论</span></div></div>'
      + '<table><tr><th>指标</th><th>数值</th></tr><tr><td>转化率</td><td>42%</td></tr></table>'
    await remote.writeDocBodies(work.id, 'seed', 1, parseHtml(richHtml), true)
    const api = Object.assign(remote, { mirror: {
      exists: () => true, retain: () => () => {}, prompt: vi.fn(async () => {}),
      window: () => ({ entries: [], revision: 0, hasMore: false }),
      subscribe: () => () => {},
    } }) as unknown as StudioApi
    const prepared = vi.spyOn(api, 'prepareDocTurn')
    const read = vi.spyOn(api, 'readDoc')
    const release = registerChat(work.id, {
      focus: () => true, append: () => true, replace: () => true, attach: () => true,
    })
    await act(async () => {
      root.render(<DocCanvas api={api} work={work} onBack={vi.fn()} onWork={vi.fn()} autoFocus={false} zh
        renderChat={() => <div data-chat="native" />} />)
    })
    await act(async () => { await read.mock.results[0].value })
    await act(async () => {
      await vi.waitFor(() => {
        expect(frame()?.contentDocument?.querySelector('.doc-content td')?.textContent).toBe('转化率')
      })
    })
    const idoc = frame().contentDocument!
    const cellText = idoc.querySelector('.doc-content td')!.firstChild!
    const range = idoc.createRange()
    range.setStart(cellText, 0)
    range.setEnd(cellText, 3)
    // Simulate a non-zero bounding rect so the floating button appears in happy-dom.
    range.getBoundingClientRect = () => ({ top: 40, left: 40, bottom: 60, right: 120, width: 80, height: 20 } as DOMRect)
    await act(async () => {
      selectRange(range)
      idoc.dispatchEvent(new MouseEvent('mouseup', { bubbles: true }))
    })
    const addButton = container.querySelector<HTMLButtonElement>('.ms-doc-reader-bar button')
    expect(addButton?.textContent).toBe('添加到对话')
    await act(async () => {
      addButton!.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true }))
    })
    await act(async () => {
      await vi.waitFor(() => expect(prepared).toHaveBeenCalledOnce())
      await prepared.mock.results[0].value
    })
    expect(container.querySelector('.ms-doc-refs')?.textContent).toContain('转化率')

    // Also quote text from the rich hero HTML block.
    const leadText = idoc.querySelector('.doc-content .lead')!.firstChild!
    const heroRange = idoc.createRange()
    heroRange.setStart(leadText, 0)
    heroRange.setEnd(leadText, 6)
    heroRange.getBoundingClientRect = () => ({ top: 20, left: 20, bottom: 40, right: 120, width: 100, height: 20 } as DOMRect)
    await act(async () => {
      selectRange(heroRange)
      idoc.dispatchEvent(new MouseEvent('mouseup', { bubbles: true }))
    })
    const addButton2 = container.querySelector<HTMLButtonElement>('.ms-doc-reader-bar button')
    expect(addButton2?.textContent).toBe('添加到对话')
    await act(async () => {
      addButton2!.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true }))
    })
    await act(async () => {
      await vi.waitFor(() => expect(prepared).toHaveBeenCalledTimes(2))
      await prepared.mock.results[1].value
    })
    expect(container.querySelector('.ms-doc-refs')?.textContent).toContain('核心增长亮点')

    // Click the table (with collapsed selection) to select and quote the entire table as one chip.
    idoc.getSelection()?.removeAllRanges()
    const tableEl = idoc.querySelector<HTMLElement>('.doc-content table')!
    tableEl.getBoundingClientRect = () => ({ top: 80, left: 20, bottom: 180, right: 320, width: 300, height: 100 } as DOMRect)
    await act(async () => {
      tableEl.querySelector('th')!.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })
    const addTableBtn = container.querySelector<HTMLButtonElement>('.ms-doc-reader-bar button')
    expect(addTableBtn?.textContent).toBe('添加表格到对话')
    await act(async () => {
      addTableBtn!.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true }))
    })
    await act(async () => {
      await vi.waitFor(() => expect(prepared).toHaveBeenCalledTimes(3))
      await prepared.mock.results[2].value
    })
    expect(container.querySelector('.ms-doc-refs')?.textContent).toContain('表格')
    expect(container.querySelector('.ms-doc-refs')?.textContent).toContain('指标 | 数值')

    // Click a stat card inside a .stats grid, expand to the enclosing 2-card group via "↑ 外层", and quote it.
    const statEl = idoc.querySelector<HTMLElement>('.doc-content .stat')!
    const statsEl = idoc.querySelector<HTMLElement>('.doc-content .stats')!
    statEl.getBoundingClientRect = () => ({ top: 40, left: 20, bottom: 110, right: 160, width: 140, height: 70 } as DOMRect)
    statsEl.getBoundingClientRect = () => ({ top: 40, left: 20, bottom: 110, right: 320, width: 300, height: 70 } as DOMRect)
    await act(async () => {
      statEl.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })
    expect(container.querySelector<HTMLButtonElement>('.ms-doc-reader-bar button')?.textContent).toBe('添加卡片到对话')
    const parentBtn = container.querySelector<HTMLButtonElement>('.ms-doc-reader-bar-sub')
    expect(parentBtn?.textContent).toBe('↑ 外层')
    await act(async () => {
      parentBtn!.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true }))
    })
    const addGroupBtn = container.querySelector<HTMLButtonElement>('.ms-doc-reader-bar button')
    expect(addGroupBtn?.textContent).toBe('添加区块组到对话')
    await act(async () => {
      addGroupBtn!.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true }))
    })
    await act(async () => {
      await vi.waitFor(() => expect(prepared).toHaveBeenCalledTimes(4))
      await prepared.mock.results[3].value
    })
    expect(container.querySelector('.ms-doc-refs')?.textContent).toContain('区块组')
    expect(container.querySelector('.ms-doc-refs')?.textContent).toContain('类检查项')
    expect(container.querySelector('.ms-doc-refs')?.textContent).toContain('种结论')
    release()
  } finally {
    act(() => root.unmount())
    container.remove()
    await rm(profileDir, { recursive: true, force: true })
  }
})

it('renders a friendly sent quote card next to the sent user message and opens images on double-click', async () => {
  const profileDir = await mkdtemp(join(tmpdir(), 'doc-canvas-sent-'))
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  const frame = () => container.querySelector<HTMLIFrameElement>('iframe.ms-doc-reader-frame')!
  try {
    const ctx = new Context()
    const remote = apply(ctx, { profileDir })
    const { work } = await remote.createDocWork('new-sent', 'html', '图文报告', 'session-sent')
    const pixel = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=='
    const html = `<p>西湖春晓风光正好。</p><figure><img src="${pixel}" alt="西湖全景"><figcaption>西湖</figcaption></figure>`
    await remote.writeDocBodies(work.id, 'seed', 1, parseHtml(html), true)
    const entries: MirrorEntry[] = []
    let notify = () => {}
    const api = Object.assign(remote, { mirror: {
      exists: () => true, retain: () => () => {}, prompt: vi.fn(async () => {}),
      window: () => ({ entries, revision: entries.length, hasMore: false }),
      subscribe: (_: string, cb: () => void) => { notify = cb; return () => {} },
    } }) as unknown as StudioApi
    const prepared = vi.spyOn(api, 'prepareDocTurn')
    const read = vi.spyOn(api, 'readDoc')
    const attach = vi.fn(() => true)
    const release = registerChat(work.id, {
      focus: () => true, append: () => true, replace: () => true, attach,
    })
    let bubbles: Array<{ id: string; text: string }> = []
    const renderChat = () => (
      <div className="ms-doc-chat-native">
        {bubbles.map(item => <div key={item.id} className="msg-row"><div className="bubble">{item.text}</div></div>)}
      </div>
    )
    await act(async () => {
      root.render(<DocCanvas api={api} work={work} onBack={vi.fn()} onWork={vi.fn()} autoFocus={false} zh renderChat={renderChat} />)
    })
    await act(async () => { await read.mock.results[0].value })
    await act(async () => {
      await vi.waitFor(() => {
        expect(frame()?.contentDocument?.querySelector('.doc-content p')?.textContent).toBe('西湖春晓风光正好。')
      })
    })
    const idoc = frame().contentDocument!
    // 1. Double-click an image inside the article to open the fullscreen lightbox.
    const img = idoc.querySelector<HTMLImageElement>('.doc-content img')!
    await act(async () => {
      img.dispatchEvent(new MouseEvent('dblclick', { bubbles: true }))
    })
    const dialog = container.querySelector<HTMLElement>('.ms-doc-lightbox[role="dialog"]')
    expect(dialog).not.toBeNull()
    expect(dialog?.querySelector('img')?.getAttribute('alt')).toBe('西湖全景')
    await act(async () => {
      dialog!.querySelector<HTMLButtonElement>('button[aria-label="关闭"]')!.click()
    })
    expect(container.querySelector('.ms-doc-lightbox')).toBeNull()

    // 2. Quote text and send a user message; the sent quote card attaches directly above the user bubble.
    const text = idoc.querySelector('.doc-content p')!.firstChild!
    const range = idoc.createRange()
    range.setStart(text, 0)
    range.setEnd(text, 4)
    await act(async () => {
      selectRange(range)
      idoc.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', ctrlKey: true, bubbles: true }))
    })
    await act(async () => {
      await vi.waitFor(() => expect(prepared).toHaveBeenCalledOnce())
      await prepared.mock.results[0].value
    })
    bubbles = [{ id: 'u1', text: '请润色这句话' }]
    entries.push(
      { type: 'event', event: { type: 'turn/start', sessionId: 'session-sent', data: { turn: 1 } } },
      { type: 'event', event: { type: 'user/message', sessionId: 'session-sent', data: {
        turn: 1, message: { id: 'u1', content: [{ type: 'text', text: '请润色这句话' }] } } } },
    )
    await act(async () => {
      root.render(<DocCanvas api={api} work={work} onBack={vi.fn()} onWork={vi.fn()} autoFocus={false} zh renderChat={renderChat} />)
      notify()
      await new Promise(resolve => requestAnimationFrame(resolve))
    })
    const firstBubble = container.querySelector('.msg-row:nth-child(1) .bubble')
    const firstChip = firstBubble?.querySelector('.ms-doc-inline-quotes .ms-doc-q-chip')
    expect(firstChip).not.toBeNull()
    expect(firstChip?.textContent).toContain('西湖春晓')
    expect(firstChip?.textContent).toContain('#1')
    expect(firstBubble?.firstElementChild?.classList.contains('ms-doc-inline-quotes')).toBe(true)

    // 3. Click an inline <img> inside the HTML document, quote it to chat, and send a second message.
    img.getBoundingClientRect = () => ({ top: 60, left: 40, bottom: 160, right: 200, width: 160, height: 100 } as DOMRect)
    await act(async () => {
      img.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })
    const addImgBtn = container.querySelector<HTMLButtonElement>('.ms-doc-reader-bar button')
    expect(addImgBtn?.textContent).toBe('添加到对话')
    await act(async () => {
      addImgBtn!.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true }))
    })
    await act(async () => {
      await vi.waitFor(() => expect(prepared).toHaveBeenCalledTimes(2))
      await prepared.mock.results[1].value
    })
    expect(container.querySelector('.ms-doc-refs')?.textContent).toContain('图片 1')
    expect(attach).toHaveBeenCalledOnce()

    bubbles = [...bubbles, { id: 'u2', text: '帮我分析这张图' }]
    entries.push(
      { type: 'event', event: { type: 'turn/start', sessionId: 'session-sent', data: { turn: 2 } } },
      { type: 'event', event: { type: 'user/message', sessionId: 'session-sent', data: {
        turn: 2, message: { id: 'u2', content: [{ type: 'text', text: '帮我分析这张图' }] } } } },
    )
    await act(async () => {
      root.render(<DocCanvas api={api} work={work} onBack={vi.fn()} onWork={vi.fn()} autoFocus={false} zh renderChat={renderChat} />)
      notify()
      await new Promise(resolve => requestAnimationFrame(resolve))
    })
    const secondBubble = container.querySelector('.msg-row:nth-child(2) .bubble')
    const secondChip = secondBubble?.querySelector('.ms-doc-inline-quotes .ms-doc-q-chip')
    expect(secondChip).not.toBeNull()
    expect(secondChip?.getAttribute('data-kind')).toBe('image')
    expect(secondChip?.textContent).toContain('图片1')
    expect(secondChip?.textContent).toContain('西湖全景')
    expect(secondBubble?.firstElementChild?.classList.contains('ms-doc-inline-quotes')).toBe(true)

    // 4. Sliding-window mirror: even if entries.length stays constant (old entry dropped from front),
    // sending clears the composer dock and mounts the inline quote chip on the new user bubble.
    const range2 = idoc.createRange()
    range2.setStart(text, 4)
    range2.setEnd(text, 8)
    await act(async () => {
      selectRange(range2)
      idoc.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', ctrlKey: true, bubbles: true }))
    })
    await act(async () => {
      await vi.waitFor(() => expect(prepared).toHaveBeenCalledTimes(3))
      await prepared.mock.results[2].value
    })
    expect(container.querySelector('.ms-doc-refs')?.textContent).toContain('风光正好')
    bubbles = [...bubbles, { id: 'u3', text: '这段文字格式化一下' }]
    // Drop 2 old entries from front and push 2 new entries so entries.length is unchanged!
    entries.splice(0, 2)
    entries.push(
      { type: 'event', event: { type: 'turn/start', sessionId: 'session-sent', seq: 99, data: { turn: 3 } } },
      { type: 'event', event: { type: 'user/message', sessionId: 'session-sent', seq: 100, data: {
        turn: 3, message: { id: 'u3', content: [{ type: 'text', text: '这段文字格式化一下' }] } } } },
    )
    await act(async () => {
      root.render(<DocCanvas api={api} work={work} onBack={vi.fn()} onWork={vi.fn()} autoFocus={false} zh renderChat={renderChat} />)
      notify()
      await new Promise(resolve => requestAnimationFrame(resolve))
    })
    expect(container.querySelector('.ms-doc-refs')).toBeNull()
    const thirdBubble = container.querySelector('.msg-row:nth-child(3) .bubble')
    expect(thirdBubble?.querySelector('.ms-doc-inline-quotes .ms-doc-q-chip')?.textContent).toContain('风光正好')
    release()
  } finally {
    act(() => root.unmount())
    container.remove()
    await rm(profileDir, { recursive: true, force: true })
  }
})

it('clears chat context by minting and rebinding a new session while preserving the document', async () => {
  const profileDir = await mkdtemp(join(tmpdir(), 'doc-canvas-reset-'))
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(true)
  try {
    const ctx = new Context()
    const remote = apply(ctx, { profileDir })
    const { work } = await remote.createDocWork('new-reset', 'html', '方案', 'session-old')
    await remote.writeDocBodies(work.id, 'seed', 1, parseHtml('<p>保留的正文</p>'), true)
    const createSession = vi.fn(async () => 'session-fresh')
    const api = Object.assign(remote, {
      createSession,
      mirror: {
        exists: () => true, retain: () => () => {}, prompt: vi.fn(async () => {}),
        window: () => ({ entries: [], revision: 0, hasMore: false }),
        subscribe: () => () => {},
      },
    }) as unknown as StudioApi
    const onWork = vi.fn()
    const read = vi.spyOn(api, 'readDoc')
    await act(async () => {
      root.render(<DocCanvas api={api} work={work} onBack={vi.fn()} onWork={onWork} autoFocus={false} zh
        renderChat={({ sessionId }) => <div data-session={sessionId} />} />)
    })
    await act(async () => { await read.mock.results[0].value })
    const resetBtn = container.querySelector<HTMLButtonElement>('.ms-doc-chat-reset')
    expect(resetBtn?.textContent).toBe('清空上下文')
    await act(async () => {
      resetBtn!.click()
      await vi.waitFor(() => expect(onWork).toHaveBeenCalledOnce())
    })
    expect(createSession).toHaveBeenCalledOnce()
    expect(onWork.mock.calls[0]?.[0]?.sessionId).toBe('session-fresh')
    // Document content stays intact.
    expect(JSON.stringify(await remote.readDoc(work.id))).toContain('保留的正文')
  } finally {
    confirmSpy.mockRestore()
    act(() => root.unmount())
    container.remove()
    await rm(profileDir, { recursive: true, force: true })
  }
})

it('defaults to isolated interactive preview for imported script HTML, keeps sandbox without allow-same-origin, and preserves full HTML in source and browser open', async () => {
  const profileDir = await mkdtemp(join(tmpdir(), 'doc-canvas-interactive-'))
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  try {
    const ctx = new Context()
    const remote = apply(ctx, { profileDir })
    const interactiveHtml = `<!DOCTYPE html><html><head><title>箱算</title></head><body>`
      + `<div id="price">—</div><div id="err" hidden>错误</div>`
      + `<script>document.getElementById('price').textContent='¥6.05'</script></body></html>`
    const { work, document: importedDoc } = await remote.importDocWork('open-interactive-ui', '箱算', interactiveHtml, 'session-int')
    const api = Object.assign(remote, {
      mirror: {
        exists: () => true, retain: () => () => {}, prompt: vi.fn(async () => {}),
        window: () => ({ entries: [], revision: 0, hasMore: false }),
        subscribe: () => () => {},
      },
    }) as unknown as StudioApi
    const read = vi.spyOn(api, 'readDoc')
    await act(async () => {
      root.render(<DocCanvas api={api} work={work} onBack={vi.fn()} onWork={vi.fn()} autoFocus={false} zh
        renderChat={() => <div data-chat="native" />} />)
    })
    await act(async () => { await read.mock.results[0].value })

    const tabButtons = Array.from(container.querySelectorAll<HTMLButtonElement>('[role="tab"]'))
    expect(tabButtons.map(el => el.textContent)).toEqual(['交互预览', '阅读', '源码'])
    expect(tabButtons[0]?.getAttribute('aria-selected')).toBe('true')

    const interactiveFrame = container.querySelector<HTMLIFrameElement>('[data-reader="interactive"] iframe.ms-doc-reader-frame')
    expect(interactiveFrame).toBeTruthy()
    const sandbox = interactiveFrame!.getAttribute('sandbox') ?? ''
    expect(sandbox).toContain('allow-scripts')
    expect(sandbox).not.toContain('allow-same-origin')
    const srcDoc = interactiveFrame!.getAttribute('srcdoc') ?? ''
    expect(srcDoc).toContain("document.getElementById('price').textContent='¥6.05'")
    expect(srcDoc).toContain('ms-doc-zoom')

    // Switch to Source tab and verify full raw HTML with script is displayed.
    await act(async () => { tabButtons[2]!.click() })
    expect(container.querySelector('.ms-doc-source')?.textContent).toBe(interactiveHtml)

    // Switch to Read tab and verify scriptless reader frame stays sandboxed without allow-scripts.
    await act(async () => { tabButtons[1]!.click() })
    const readerFrame = container.querySelector<HTMLIFrameElement>('[data-reader="ready"] iframe.ms-doc-reader-frame')
    expect(readerFrame).toBeTruthy()
    expect(readerFrame!.getAttribute('sandbox') ?? '').not.toContain('allow-scripts')
    expect(readerFrame!.getAttribute('sandbox') ?? '').toContain('allow-same-origin')

    // Browser open / copy gets full interactive HTML; annotated reader path gets static HTML.
    expect(await documentHtml(api, importedDoc, work.title)).toBe(interactiveHtml)
    expect(await documentHtml(api, importedDoc, work.title, { annotate: true })).not.toContain('<script>')

    // Switch back to Interactive tab: Pick block button is available, nonce-authenticated postMessage works, forged messages are ignored.
    await act(async () => { tabButtons[0]!.click() })
    const pickBtn = container.querySelector<HTMLButtonElement>('.ms-doc-pick-toggle')
    expect(pickBtn).toBeTruthy()
    const tokenMatch = /var TOKEN=("[^"]+")/.exec(srcDoc)
    expect(tokenMatch).toBeTruthy()
    const nonce = JSON.parse(tokenMatch![1]!) as string
    const iframeWin = interactiveFrame!.contentWindow!

    // Forged token must be ignored.
    await act(async () => {
      window.dispatchEvent(new MessageEvent('message', {
        source: iframeWin,
        data: { type: 'ms-doc-select', token: 'wrong-token', selector: '#price', tag: 'div', quote: '¥6.05', rect: { top: 20, left: 20, width: 40, bottom: 40 } },
      }))
    })
    expect(container.querySelector('[data-reader="interactive"] .ms-doc-reader-bar')).toBeNull()

    // Valid nonce selection shows floating Add to chat bar and adds interactive anchor to ms-doc-refs.
    const prepared = vi.spyOn(api, 'prepareDocTurn')
    await act(async () => {
      window.dispatchEvent(new MessageEvent('message', {
        source: iframeWin,
        data: {
          type: 'ms-doc-select',
          token: nonce,
          selector: '#price',
          tag: 'div',
          quote: '¥6.05',
          outerHtml: '<div id="price">¥6.05</div>',
          rect: { top: 60, left: 40, width: 50, bottom: 80 },
        },
      }))
    })
    const addBtn = container.querySelector<HTMLButtonElement>('[data-reader="interactive"] .ms-doc-reader-bar-add')
    expect(addBtn?.textContent).toBe('添加到对话')
    await act(async () => {
      addBtn!.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }))
      await vi.waitFor(() => expect(prepared).toHaveBeenCalled())
    })
    expect(container.querySelector('.ms-doc-refs')?.textContent).toContain('¥6.05')

    // Valid runtime error message displays top alert banner with Ask assistant to fix.
    await act(async () => {
      window.dispatchEvent(new MessageEvent('message', {
        source: iframeWin,
        data: { type: 'ms-doc-runtime-error', token: nonce, message: 'ReferenceError: foo is not defined (L12)' },
      }))
    })
    const errBanner = container.querySelector('[data-runtime-error]')
    expect(errBanner?.textContent).toContain('ReferenceError: foo is not defined')

    // In Read mode for interactive docs, manual text edit ("人工修改") is disabled.
    await act(async () => { tabButtons[1]!.click() })
    const rdoc = readerFrame!.contentDocument!
    const textNode = rdoc.querySelector('.doc-content #price')?.firstChild
    if (textNode) {
      const range = rdoc.createRange()
      range.setStart(textNode, 0)
      range.setEnd(textNode, 1)
      await act(async () => {
        selectRange(range)
        rdoc.dispatchEvent(new MouseEvent('mouseup', { bubbles: true }))
      })
      expect(container.querySelector('[data-reader="ready"] .ms-doc-reader-bar')?.textContent ?? '').not.toContain('人工修改')
    }
  } finally {
    act(() => root.unmount())
    container.remove()
    await rm(profileDir, { recursive: true, force: true })
  }
})
