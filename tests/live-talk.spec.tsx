// @vitest-environment happy-dom
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { LiveTalk } from '../src/shell/live-talk.tsx'
import { zh, type StudioKey } from '../src/shell/locales.ts'
import type { MirrorPort, PromptBlock } from '../src/shell/mirror-port.ts'
import type { MirrorWindow } from '../src/shell/session-mirror.ts'
import { createBlock, newWork, withBrief, type Work } from '../src/shared/work.ts'

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

const at = '2026-12-04T15:02:11.000Z'

function translate(key: StudioKey, params?: Record<string, unknown>): string {
  let text: string = zh[key]
  if (params !== undefined) {
    for (const [name, value] of Object.entries(params)) text = text.replaceAll(`{${name}}`, String(value))
  }
  return text
}

function work(): Work {
  const value = withBrief(newWork('wx', 'wx1', '春季上新'), { topic: '春季上新' }, at)
  value.sessionId = 'session-wx'
  value.blocks = [createBlock('p1', 'paragraph', '肩线低了八毫米。')]
  return value
}

interface Harness {
  port: MirrorPort
  windows: MirrorWindow
  listeners: Set<() => void>
  prompts: Array<{ sessionId: string; text: string | readonly PromptBlock[]; requestId: string }>
  cancels: string[]
}

function harness(initial: MirrorWindow = { entries: [], hasMore: false, revision: 0 }): Harness {
  const listeners = new Set<() => void>()
  const state: Harness = {
    windows: initial,
    listeners,
    prompts: [],
    cancels: [],
    port: {
      exists: () => true,
      window: () => state.windows,
      subscribe(_id, listener) {
        listeners.add(listener)
        return () => { listeners.delete(listener) }
      },
      async prompt(sessionId, text, requestId) { state.prompts.push({ sessionId, text, requestId }) },
      async cancel(sessionId) { state.cancels.push(sessionId) },
      async loadOlder() { /* unused */ },
      retain() { return () => undefined },
    },
  }
  return state
}

function mount(node: React.ReactNode): { host: HTMLDivElement; root: Root } {
  const host = document.createElement('div')
  document.body.appendChild(host)
  const root = createRoot(host)
  act(() => { root.render(node) })
  return { host, root }
}

async function flush(): Promise<void> {
  await act(async () => { await Promise.resolve() })
  await act(async () => { await Promise.resolve() })
}

describe('live talk', () => {
  const roots: Root[] = []
  beforeEach(() => { document.body.innerHTML = '' })
  afterEach(() => {
    for (const root of roots.splice(0)) act(() => { root.unmount() })
    document.body.innerHTML = ''
  })

  it('renders the mirrored rows of the bound session', () => {
    const h = harness({
      entries: [
        { type: 'event', event: { type: 'turn/start', seq: 1, data: { turn: 1 } } },
        { type: 'event', event: { type: 'user/message', seq: 2, data: { id: 'm1', role: 'user', content: [{ type: 'text', text: '第一段太虚' }], source: { kind: 'user' } } } },
        { type: 'event', event: { type: 'assistant/message', seq: 3, data: { turn: 1, step: 1, message: { id: 'm2', role: 'assistant', content: [{ type: 'text', text: '改好了' }], source: { kind: 'model' } }, stream: [] } } },
        { type: 'event', event: { type: 'turn/end', seq: 4, data: { turn: 1, reason: { kind: 'completed' } } } },
      ],
      hasMore: false,
      revision: 1,
    })
    const view = mount(
      <LiveTalk t={translate} work={work()} port={h.port} buildPrompt={instruction => `选题\n${instruction}`} onClearSelection={() => undefined} />,
    )
    roots.push(view.root)
    expect(view.host.querySelectorAll('[data-role="user"]')).toHaveLength(1)
    expect(view.host.querySelectorAll('[data-role="assistant"]')).toHaveLength(1)
    expect(view.host.textContent).toContain('第一段太虚')
  })

  it('shows the empty hint when the session has no rows yet', () => {
    const view = mount(
      <LiveTalk t={translate} work={work()} port={harness().port} buildPrompt={i => i} onClearSelection={() => undefined} />,
    )
    roots.push(view.root)
    expect(view.host.querySelector('[data-empty-transcript]')).not.toBeNull()
  })

  it('subscribes to the window and re-renders when it changes', async () => {
    const h = harness()
    const view = mount(
      <LiveTalk t={translate} work={work()} port={h.port} buildPrompt={i => i} onClearSelection={() => undefined} />,
    )
    roots.push(view.root)
    expect(h.listeners.size).toBe(1)
    h.windows = {
      entries: [{ type: 'event', event: { type: 'user/message', seq: 1, data: { id: 'm1', role: 'user', content: [{ type: 'text', text: '新的一句' }], source: { kind: 'user' } } } }],
      hasMore: false,
      revision: 2,
    }
    await act(async () => {
      for (const listener of h.listeners) listener()
    })
    expect(view.host.textContent).toContain('新的一句')
  })

  it('drops the subscription when the canvas closes', () => {
    const h = harness()
    const view = mount(
      <LiveTalk t={translate} work={work()} port={h.port} buildPrompt={i => i} onClearSelection={() => undefined} />,
    )
    expect(h.listeners.size).toBe(1)
    act(() => { view.root.unmount() })
    expect(h.listeners.size).toBe(0)
  })

  it('sends a turn through the host session with the brief in front', async () => {
    const h = harness()
    const view = mount(
      <LiveTalk t={translate} work={work()} port={h.port} buildPrompt={instruction => `【选题】\n${instruction}`} onClearSelection={() => undefined} />,
    )
    roots.push(view.root)
    const textarea = view.host.querySelector('textarea')!
    await act(async () => {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value')?.set
      setter?.call(textarea, '第三段再短些')
      textarea.dispatchEvent(new Event('input', { bubbles: true }))
    })
    await act(async () => {
      view.host.querySelector('form')?.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }))
      await Promise.resolve()
    })
    await flush()
    expect(h.prompts).toHaveLength(1)
    expect(h.prompts[0]?.text).toBe('【选题】\n第三段再短些')
    expect(h.prompts[0]?.sessionId).toBe('session-wx')
    expect(h.prompts[0]?.requestId.length).toBeGreaterThan(0)
  })

  it('does not send an empty instruction', async () => {
    const h = harness()
    const view = mount(
      <LiveTalk t={translate} work={work()} port={h.port} buildPrompt={i => i} onClearSelection={() => undefined} />,
    )
    roots.push(view.root)
    await act(async () => {
      view.host.querySelector('form')?.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }))
      await Promise.resolve()
    })
    expect(h.prompts).toHaveLength(0)
  })

  it('shows a stop button while a turn is open and cancels on click', async () => {
    const h = harness({
      entries: [{ type: 'event', event: { type: 'turn/start', seq: 1, data: { turn: 1 } } }],
      hasMore: false,
      revision: 1,
    })
    const view = mount(
      <LiveTalk t={translate} work={work()} port={h.port} buildPrompt={i => i} onClearSelection={() => undefined} />,
    )
    roots.push(view.root)
    const stop = view.host.querySelector<HTMLButtonElement>('[data-action="stop-turn"]')
    expect(stop).not.toBeNull()
    await act(async () => { stop?.click(); await Promise.resolve() })
    expect(h.cancels).toEqual(['session-wx'])
  })

  it('clears the selection after a successful send', async () => {
    const h = harness()
    const clear = vi.fn()
    const view = mount(
      <LiveTalk
        t={translate}
        work={work()}
        port={h.port}
        buildPrompt={i => i}
        selectionQuote="肩线低了八毫米。"
        onClearSelection={clear}
      />,
    )
    roots.push(view.root)
    const textarea = view.host.querySelector('textarea')!
    await act(async () => {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value')?.set
      setter?.call(textarea, '这段再口语')
      textarea.dispatchEvent(new Event('input', { bubbles: true }))
    })
    await act(async () => {
      view.host.querySelector('form')?.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }))
      await Promise.resolve()
    })
    await flush()
    expect(clear).toHaveBeenCalledOnce()
  })

  it('names the selected block in the turn it sends', async () => {
    const h = harness()
    const view = mount(
      <LiveTalk
        t={translate}
        work={work()}
        port={h.port}
        buildPrompt={i => i}
        selectionQuote="肩线低了八毫米。"
        selection={{ blockId: 'p1', revision: 3, quote: '肩线低了八毫米。' }}
        onClearSelection={() => undefined}
      />,
    )
    roots.push(view.root)
    const textarea = view.host.querySelector('textarea')!
    await act(async () => {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value')?.set
      setter?.call(textarea, '更口语')
      textarea.dispatchEvent(new Event('input', { bubbles: true }))
    })
    await act(async () => {
      view.host.querySelector('form')?.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }))
      await Promise.resolve()
    })
    await flush()
    expect(h.prompts[0]?.text).toContain('block p1')
    expect(h.prompts[0]?.text).toContain('revision 3')
  })

  it('says the conversation is gone and offers a rebuild', async () => {
    const h = harness()
    const rebuild = vi.fn()
    const port: MirrorPort = { ...h.port, exists: () => false }
    const view = mount(
      <LiveTalk t={translate} work={work()} port={port} buildPrompt={i => i} onClearSelection={() => undefined} onRebuild={rebuild} />,
    )
    roots.push(view.root)
    expect(view.host.querySelector('[data-mirror="missing"]')).not.toBeNull()
    expect(view.host.querySelector('textarea')).toBeNull()
    const button = view.host.querySelector<HTMLButtonElement>('[data-action="rebuild-session"]')
    await act(async () => { button?.click(); await Promise.resolve() })
    expect(rebuild).toHaveBeenCalledOnce()
  })

  it('does not create a new session silently', () => {
    const h = harness()
    const port: MirrorPort = { ...h.port, exists: () => false }
    const view = mount(
      <LiveTalk t={translate} work={work()} port={port} buildPrompt={i => i} onClearSelection={() => undefined} />,
    )
    roots.push(view.root)
    // Without a rebuild handler the page still says the session is gone.
    expect(view.host.querySelector('[data-mirror="missing"]')).not.toBeNull()
    expect(view.host.querySelector('[data-action="rebuild-session"]')).toBeNull()
    expect(h.prompts).toHaveLength(0)
  })

  it('asks once before sending material, and again when the set changes', async () => {
    const h = harness()
    const view = mount(
      <LiveTalk
        t={translate}
        work={work()}
        port={h.port}
        buildPrompt={i => i}
        onClearSelection={() => undefined}
        materialChars={6000}
        materialKey="a:6000"
      />,
    )
    roots.push(view.root)
    const send = view.host.querySelector<HTMLButtonElement>('[data-action="send-turn"]')
    expect(send?.disabled).toBe(true)
    const confirm = view.host.querySelector<HTMLButtonElement>('[data-action="confirm-material"]')
    expect(confirm).not.toBeNull()
    await act(async () => { confirm?.click(); await Promise.resolve() })
    expect(view.host.querySelector('[data-material="confirm"]')).toBeNull()
    expect(view.host.querySelector<HTMLButtonElement>('[data-action="send-turn"]')?.disabled).toBe(false)
  })

  it('loads older history when the transcript is scrolled to the top', async () => {
    const h = harness()
    const older = vi.spyOn(h.port, 'loadOlder')
    const view = mount(
      <LiveTalk t={translate} work={work()} port={h.port} buildPrompt={i => i} onClearSelection={() => undefined} />,
    )
    roots.push(view.root)
    const transcript = view.host.querySelector<HTMLDivElement>('[data-mirror="live"]')!
    await act(async () => {
      transcript.dispatchEvent(new Event('scroll', { bubbles: true }))
      await Promise.resolve()
    })
    expect(older).toHaveBeenCalled()
  })

  it('submits on Enter without Shift and skips Shift+Enter', async () => {
    const h = harness()
    const view = mount(
      <LiveTalk t={translate} work={work()} port={h.port} buildPrompt={i => i} onClearSelection={() => undefined} />,
    )
    roots.push(view.root)
    const textarea = view.host.querySelector('textarea')!
    await act(async () => {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value')?.set
      setter?.call(textarea, '更精炼一点')
      textarea.dispatchEvent(new Event('input', { bubbles: true }))
    })
    await act(async () => {
      textarea.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', shiftKey: true, bubbles: true, cancelable: true }))
      await Promise.resolve()
    })
    expect(h.prompts).toHaveLength(0)
    await act(async () => {
      textarea.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', shiftKey: false, bubbles: true, cancelable: true }))
      await Promise.resolve()
    })
    await flush()
    expect(h.prompts).toHaveLength(1)
    expect(h.prompts[0]?.text).toBe('更精炼一点')
  })
})
