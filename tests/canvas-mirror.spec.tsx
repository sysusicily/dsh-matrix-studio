// @vitest-environment happy-dom
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { CreationCanvas } from '../src/shell/canvas.tsx'
import { zh, type StudioKey } from '../src/shell/locales.ts'
import type { MirrorPort } from '../src/shell/mirror-port.ts'
import { createBlock, newWork, type Work } from '../src/shared/work.ts'

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

function translate(key: StudioKey): string { return zh[key] }

function work(): Work {
  const value = newWork('wx', 'wx1', '春季上新')
  value.sessionId = 'session-wx'
  value.blocks = [createBlock('p1', 'paragraph', '肩线低了八毫米。')]
  return value
}

function port(): MirrorPort {
  return {
    exists: () => true,
    window: () => ({ entries: [], hasMore: false, revision: 0 }),
    subscribe: () => () => undefined,
    async prompt() { /* unused */ },
    async cancel() { /* unused */ },
    async loadOlder() { /* unused */ },
  }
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
}

describe('canvas chooses its conversation column', () => {
  const roots: Root[] = []
  beforeEach(() => { document.body.innerHTML = '' })
  afterEach(() => {
    for (const root of roots.splice(0)) act(() => { root.unmount() })
    document.body.innerHTML = ''
  })

  function render(mirror: MirrorPort | undefined): HTMLDivElement {
    const view = mount(
      <CreationCanvas
        t={translate}
        work={work()}
        title="春季上新"
        actions={null}
        completeTurn={async () => ({ prose: '', patches: [] })}
        onAccept={async () => ({ status: 'stale' })}
        {...(mirror !== undefined ? { mirror } : {})}
      />,
    )
    roots.push(view.root)
    return view.host
  }

  it('uses the live mirror when the host has a session service', async () => {
    const host = render(port())
    await flush()
    expect(host.querySelector('[data-talk="live"]')).not.toBeNull()
    expect(host.querySelector('[data-talk="offline"]')).toBeNull()
  })

  it('falls back to the offline form when there is no session service', async () => {
    const host = render(undefined)
    await flush()
    expect(host.querySelector('[data-talk="offline"]')).not.toBeNull()
    expect(host.querySelector('[data-talk="live"]')).toBeNull()
  })

  it('keeps the offline form when the work has no session id', async () => {
    const bare = newWork('wx', 'wx2', '没有会话')
    bare.blocks = [createBlock('p1', 'paragraph', '正文')]
    const view = mount(
      <CreationCanvas
        t={translate}
        work={bare}
        title="没有会话"
        actions={null}
        completeTurn={async () => ({ prose: '', patches: [] })}
        onAccept={async () => ({ status: 'stale' })}
        mirror={port()}
      />,
    )
    roots.push(view.root)
    await flush()
    expect(view.host.querySelector('[data-talk="offline"]')).not.toBeNull()
  })
})
