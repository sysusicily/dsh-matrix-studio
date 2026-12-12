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
      await vi.waitFor(() => expect(frame().getAttribute('srcdoc')).toContain('西湖，白堤。'))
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
        await vi.waitFor(() => expect(frame().getAttribute('srcdoc')).toContain(expected))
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
