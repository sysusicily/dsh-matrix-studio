// @vitest-environment happy-dom
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { CreationCanvas } from '../src/shell/canvas.tsx'
import { zh, type StudioKey } from '../src/shell/locales.ts'
import { createBlock, newWork, type Work } from '../src/shared/work.ts'
import type { VersionSummary } from '../src/shared/version.ts'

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
  value.blocks = [
    createBlock('t', 'title', '标题'),
    createBlock('p', 'paragraph', '当前的正文。'),
  ]
  return value
}

function versions(): VersionSummary[] {
  return [
    { n: 2, createdAt: '2026-12-04T15:00:00.000Z', origin: 'turn', title: '标题', chars: 10 },
    { n: 1, createdAt: '2026-12-04T14:00:00.000Z', origin: 'turn', title: '标题', chars: 9 },
  ]
}

function mount(node: React.ReactNode): { host: HTMLDivElement; root: Root } {
  const host = document.createElement('div')
  document.body.appendChild(host)
  const root = createRoot(host)
  act(() => { root.render(node) })
  return { host, root }
}

async function click(element: Element | null): Promise<void> {
  expect(element).not.toBeNull()
  await act(async () => { (element as HTMLElement).click() })
}

describe('canvas version reading and comparison', () => {
  const roots: Root[] = []
  beforeEach(() => { document.body.innerHTML = '' })
  afterEach(() => {
    for (const root of roots.splice(0)) act(() => { root.unmount() })
    document.body.innerHTML = ''
  })

  function render(overrides: { reading?: boolean; diff?: boolean } = {}) {
    const value = work()
    const read: number[] = []
    const view = mount(
      <CreationCanvas
        t={translate}
        work={value}
        title="标题"
        actions={null}
        completeTurn={async () => ({ prose: '', patches: [] })}
        onAccept={async () => ({ status: 'stale' })}
        versions={versions()}
        versionsLoading={false}
        currentVersion={2}
        readingVersion={overrides.reading === true ? 1 : undefined}
        comparingVersion={overrides.reading === true ? 1 : undefined}
        onReadVersion={n => { read.push(n) }}
        onRestoreVersion={() => undefined}
        onCompareVersion={() => undefined}
        {...(overrides.reading === true ? { reading: [
          createBlock('t', 'title', '标题'),
          createBlock('p', 'paragraph', '更早的那一版。'),
        ] } : {})}
        {...(overrides.diff === true ? {
          diff: [
            { kind: 'same' as const, text: '标题' },
            { kind: 'removed' as const, text: '更早的那一版。' },
            { kind: 'added' as const, text: '当前的正文。' },
          ],
        } : {})}
      />,
    )
    roots.push(view.root)
    return { host: view.host, read }
  }

  it('shows the older body read-only instead of the current one', () => {
    const view = render({ reading: true })
    expect(view.host.querySelector('[data-note="readonly"]')).not.toBeNull()
    expect(view.host.textContent).toContain('更早的那一版。')
    expect(view.host.textContent).not.toContain('当前的正文。')
    // A read-only viewer offers no block selection controls.
    const shown = view.host.querySelector('[data-note="readonly"] [data-block-id]')
    expect(shown?.closest('[data-readonly="true"]')).not.toBeNull()
  })

  it('marks only the paragraphs that differ', () => {
    const view = render({ reading: true, diff: true })
    const rows = [...view.host.querySelectorAll('[data-versions="diff"] li')]
    expect(rows.map(row => row.getAttribute('data-diff'))).toEqual(['same', 'removed', 'added'])
  })

  it('offers restore and compare while reading an old version', () => {
    const view = render({ reading: true })
    expect(view.host.querySelector('[data-action="restore-version"]')).not.toBeNull()
    expect(view.host.querySelector('[data-action="compare-version"]')).not.toBeNull()
  })

  it('switches the paper between the draft and the phone preview', async () => {
    const view = render()
    // The paper opens on the draft; the reader frame is a click away, never a
    // second panel beside it.
    expect(view.host.querySelector('[data-preview-body]')).toBeNull()
    expect(view.host.querySelector('[data-block-id]')).not.toBeNull()
    const preview = view.host.querySelector('[data-view="preview"]')
    expect(preview?.getAttribute('aria-selected')).toBe('false')
    await click(preview)
    expect(preview?.getAttribute('aria-selected')).toBe('true')
    expect(view.host.querySelector('[data-sheet-view="preview"] [data-device-width="375"]')).not.toBeNull()
    expect(view.host.querySelector('[data-preview-body]')?.textContent).toContain('当前的正文。')
    expect(view.host.querySelector('[data-block-id]')).toBeNull()
    await click(view.host.querySelector('[data-view="draft"]'))
    expect(view.host.querySelector('[data-preview-body]')).toBeNull()
    expect(view.host.querySelector('[data-block-id]')).not.toBeNull()
  })

  it('reads the conversation before the paper, so it is the left column', () => {
    const view = render()
    const talk = view.host.querySelector('[data-talk="offline"]')
    const sheet = view.host.querySelector('.dsh-matrix-studio-sheet')
    expect(talk).not.toBeNull()
    expect(sheet).not.toBeNull()
    expect(talk!.compareDocumentPosition(sheet!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })
})
