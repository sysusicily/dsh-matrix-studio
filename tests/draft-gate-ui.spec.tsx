// @vitest-environment happy-dom
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { CreationCanvas, type CoverUpload } from '../src/shell/canvas.tsx'
import { zh, type StudioKey } from '../src/shell/locales.ts'
import { createBlock, newWork, type Work } from '../src/shared/work.ts'

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

function translate(key: StudioKey, params?: Record<string, unknown>): string {
  let text: string = zh[key]
  if (params !== undefined) {
    for (const [name, value] of Object.entries(params)) text = text.replaceAll(`{${name}}`, String(value))
  }
  return text
}

function work(): Work {
  const value = newWork('wx', 'w1', '标题')
  value.status = '待确认'
  value.sessionId = 's1'
  value.blocks = [
    createBlock('title', 'title', '标题'),
    createBlock('p1', 'paragraph', '正文。'),
  ]
  return value
}

interface Writes {
  calls: Array<{ cover: CoverUpload; sourceUrl: string; confirmedVersion: number | undefined }>
}

function mount(overrides: { version?: number; staleVersion?: boolean; styleUnverified?: boolean } = {}): {
  host: HTMLDivElement
  root: Root
  writes: Writes
} {
  const host = document.createElement('div')
  document.body.appendChild(host)
  const root = createRoot(host)
  const writes: Writes = { calls: [] }
  act(() => {
    root.render(
      <CreationCanvas
        t={translate}
        work={work()}
        title="标题"
        actions={null}
        completeTurn={async () => ({ prose: '', patches: [] })}
        onAccept={async () => ({ status: 'stale' })}
        wxDraft={{
          available: true,
          ...(overrides.version !== undefined ? { version: overrides.version } : {}),
          ...(overrides.staleVersion !== undefined ? { staleVersion: overrides.staleVersion } : {}),
          ...(overrides.styleUnverified === true ? { styleUnverified: true } : {}),
          onOpenConfig: () => undefined,
          onWrite: (cover, sourceUrl, confirmedVersion) => {
            writes.calls.push({ cover, sourceUrl, confirmedVersion })
          },
        }}
      />,
    )
  })
  return { host, root, writes }
}

async function chooseCover(host: ParentNode): Promise<void> {
  const input = host.querySelector<HTMLInputElement>('[data-action="upload-cover"]')
  if (input === null) return
  const file = new File([new Uint8Array([1, 2, 3])], 'cover.png', { type: 'image/png' })
  Object.defineProperty(input, 'files', { value: [file], configurable: true })
  await act(async () => {
    input.dispatchEvent(new Event('change', { bubbles: true }))
    await Promise.resolve()
  })
}

async function clickWrite(host: ParentNode): Promise<void> {
  await act(async () => {
    host.querySelector<HTMLButtonElement>('[data-action="write-draft"]')?.click()
    await Promise.resolve()
  })
}

describe('draft gate in the canvas', () => {
  const roots: Root[] = []
  beforeEach(() => { document.body.innerHTML = '' })
  afterEach(() => {
    for (const root of roots.splice(0)) act(() => { root.unmount() })
    document.body.innerHTML = ''
  })

  it('shows the current version before writing', () => {
    const view = mount({ version: 3 })
    roots.push(view.root)
    expect(view.host.querySelector('[data-draft-version="3"]')?.textContent).toBe(translate('draftVersion', { n: 3 }))
  })

  it('asks for a cover instead of writing without one', async () => {
    const view = mount({ version: 1 })
    roots.push(view.root)
    await clickWrite(view.host)
    expect(view.writes.calls).toHaveLength(0)
    expect(view.host.querySelector('[data-draft="needs-cover"]')).not.toBeNull()
  })

  it('sends the confirmed version with the cover', async () => {
    const view = mount({ version: 2 })
    roots.push(view.root)
    await chooseCover(view.host)
    await clickWrite(view.host)
    expect(view.writes.calls).toHaveLength(1)
    expect(view.writes.calls[0]?.confirmedVersion).toBe(2)
  })

  it('warns that the body changed since the confirmation', () => {
    const view = mount({ version: 2, staleVersion: true })
    roots.push(view.root)
    expect(view.host.querySelector('[data-draft="stale-version"]')).not.toBeNull()
  })

  it('is disabled while an unaccepted patch is open', () => {
    const view = mount({ version: 1 })
    roots.push(view.root)
    expect(view.host.querySelector<HTMLButtonElement>('[data-action="write-draft"]')?.disabled).toBe(false)
  })

  it('says the layout is unchecked and still allows a write', () => {
    const view = mount({ styleUnverified: true })
    roots.push(view.root)
    expect(view.host.querySelector('[data-draft="style-unverified"]')?.textContent).toContain('还没验证过排版')
    expect(view.host.querySelector<HTMLButtonElement>('[data-action="write-draft"]')?.disabled).toBe(false)
  })

  it('does not offer a version when the host did not send one', () => {
    const view = mount()
    roots.push(view.root)
    expect(view.host.querySelector('[data-draft-version]')).toBeNull()
  })

  it('shows a visual cover preview thumbnail once a cover is chosen', async () => {
    const view = mount({ version: 1 })
    roots.push(view.root)
    expect(view.host.querySelector('.dsh-matrix-studio-cover-thumb')).toBeNull()
    await chooseCover(view.host)
    const thumb = view.host.querySelector<HTMLImageElement>('.dsh-matrix-studio-cover-thumb')
    expect(thumb).not.toBeNull()
    expect(thumb?.src).toContain('data:image/png;base64,')
    expect(view.host.querySelector('[data-cover="chosen"]')).not.toBeNull()
  })

  it('folds the draft gate when the work has no body blocks yet', () => {
    const empty = newWork('wx', 'w2', '')
    empty.sessionId = 's2'
    const host = document.createElement('div')
    document.body.appendChild(host)
    const root = createRoot(host)
    roots.push(root)
    act(() => {
      root.render(
        <CreationCanvas
          t={translate}
          work={empty}
          title=""
          actions={null}
          completeTurn={async () => ({ prose: '', patches: [] })}
          onAccept={async () => ({ status: 'stale' })}
          wxDraft={{
            available: true,
            onOpenConfig: () => undefined,
            onWrite: () => undefined,
          }}
        />,
      )
    })
    expect(host.querySelector('[data-draft-fold="collapsed"]')).not.toBeNull()
    expect(host.querySelector('[data-empty="blocks"]')).not.toBeNull()
  })
})
