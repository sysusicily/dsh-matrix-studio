// @vitest-environment happy-dom
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { AdoptButton, VersionDiff, VersionStrip } from '../src/shell/versions.tsx'
import { zh, type StudioKey } from '../src/shell/locales.ts'
import type { VersionSummary } from '../src/shared/version.ts'

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

function translate(key: StudioKey, params?: Record<string, unknown>): string {
  let text: string = zh[key]
  if (params !== undefined) {
    for (const [name, value] of Object.entries(params)) text = text.replaceAll(`{${name}}`, String(value))
  }
  return text
}

function version(n: number, origin: VersionSummary['origin'] = 'turn'): VersionSummary {
  return { n, createdAt: '2026-12-04T15:00:00.000Z', origin, title: '标题', chars: 120 }
}

function mount(node: React.ReactNode): { host: HTMLDivElement; root: Root } {
  const host = document.createElement('div')
  document.body.appendChild(host)
  const root = createRoot(host)
  act(() => { root.render(node) })
  return { host, root }
}

async function click(host: ParentNode, selector: string): Promise<void> {
  await act(async () => {
    host.querySelector<HTMLButtonElement>(selector)?.click()
    await Promise.resolve()
  })
}

describe('version strip', () => {
  const roots: Root[] = []
  beforeEach(() => { document.body.innerHTML = '' })
  afterEach(() => {
    for (const root of roots.splice(0)) act(() => { root.unmount() })
    document.body.innerHTML = ''
  })

  function render(overrides: Partial<Parameters<typeof VersionStrip>[0]> = {}) {
    const state = { read: [] as number[], restored: [] as number[], compared: [] as Array<number | undefined> }
    const view = mount(
      <VersionStrip
        t={translate}
        versions={[version(3), version(2), version(1)]}
        current={3}
        loading={false}
        onRead={n => { state.read.push(n) }}
        onRestore={n => { state.restored.push(n) }}
        onCompare={n => { state.compared.push(n) }}
        {...overrides}
      />,
    )
    roots.push(view.root)
    return { host: view.host, state }
  }

  it('lists every version newest first', () => {
    const { host } = render()
    const labels = [...host.querySelectorAll('[data-version]')].map(node => node.getAttribute('data-version'))
    expect(labels).toEqual(['3', '2', '1'])
  })

  it('marks the current version', () => {
    const { host } = render()
    expect(host.querySelector('[data-version="3"]')?.getAttribute('data-current')).toBe('true')
    expect(host.querySelector('[data-version="3"]')?.textContent).toBe(translate('versionCurrent', { n: 3 }))
  })

  it('shows no banner while the current version is shown', () => {
    const { host } = render()
    expect(host.querySelector('[data-versions="reading"]')).toBeNull()
  })

  it('shows a read-only banner for an older version', () => {
    const { host } = render({ reading: 2 })
    expect(host.querySelector('[data-versions="reading"]')).not.toBeNull()
    expect(host.textContent).toContain(translate('versionReading', { n: 2 }))
  })

  it('restores the version being read', async () => {
    const { host, state } = render({ reading: 2 })
    await click(host, '[data-action="restore-version"]')
    expect(state.restored).toEqual([2])
  })

  it('toggles the comparison for the version being read', async () => {
    const { host, state } = render({ reading: 2 })
    await click(host, '[data-action="compare-version"]')
    expect(state.compared).toEqual([2])
  })

  it('turns the comparison off on the second click', async () => {
    const { host, state } = render({ reading: 2, comparing: 2 })
    await click(host, '[data-action="compare-version"]')
    expect(state.compared).toEqual([undefined])
  })

  it('reads a version when its tab is chosen', async () => {
    const { host, state } = render()
    await click(host, '[data-version="1"]')
    expect(state.read).toEqual([1])
  })

  it('renders nothing when the work has no versions', () => {
    const { host } = render({ versions: [], current: undefined })
    expect(host.querySelector('[data-versions="list"]')).toBeNull()
  })

  it('shows the load state, then the error', () => {
    const { host } = render({ versions: [], loading: true })
    expect(host.querySelector('[data-versions="loading"]')).not.toBeNull()
    const second = render({ versions: [], loading: false, error: translate('versionListFailed') })
    expect(second.host.querySelector('[data-versions="error"]')).not.toBeNull()
  })
})

describe('version diff', () => {
  const roots: Root[] = []
  afterEach(() => {
    for (const root of roots.splice(0)) act(() => { root.unmount() })
    document.body.innerHTML = ''
  })

  it('marks added, removed, and unchanged rows', () => {
    const view = mount(
      <VersionDiff
        t={translate}
        rows={[
          { kind: 'same', text: '一' },
          { kind: 'removed', text: '旧' },
          { kind: 'added', text: '新' },
        ]}
      />,
    )
    roots.push(view.root)
    expect(view.host.querySelectorAll('[data-diff="same"]')).toHaveLength(1)
    expect(view.host.querySelectorAll('[data-diff="removed"]')).toHaveLength(1)
    expect(view.host.querySelectorAll('[data-diff="added"]')).toHaveLength(1)
  })
})

describe('adopt button', () => {
  const roots: Root[] = []
  afterEach(() => {
    for (const root of roots.splice(0)) act(() => { root.unmount() })
    document.body.innerHTML = ''
  })

  it('names the version it will produce', () => {
    const view = mount(
      <AdoptButton t={translate} nextVersion={4} fromVersion={3} disabled={false} onAdopt={() => undefined} />,
    )
    roots.push(view.root)
    expect(view.host.textContent).toContain('v4')
  })

  it('asks once before replacing the body, then adopts', async () => {
    const adopt = vi.fn()
    const view = mount(
      <AdoptButton t={translate} nextVersion={4} fromVersion={3} disabled={false} onAdopt={adopt} />,
    )
    roots.push(view.root)
    await click(view.host, '[data-action="adopt"]')
    expect(adopt).not.toHaveBeenCalled()
    expect(view.host.textContent).toContain(translate('adoptHint', { from: 'v3', to: 'v4' }))
    await click(view.host, '[data-action="confirm-adopt"]')
    expect(adopt).toHaveBeenCalledOnce()
  })

  it('can be cancelled after the confirmation appears', async () => {
    const adopt = vi.fn()
    const view = mount(
      <AdoptButton t={translate} nextVersion={2} fromVersion={1} disabled={false} onAdopt={adopt} />,
    )
    roots.push(view.root)
    await click(view.host, '[data-action="adopt"]')
    await click(view.host, '[data-action="cancel-adopt"]')
    expect(adopt).not.toHaveBeenCalled()
    expect(view.host.querySelector('[data-action="adopt"]')).not.toBeNull()
  })

  it('disables the control while adoption is unavailable', () => {
    const view = mount(
      <AdoptButton t={translate} nextVersion={2} fromVersion={1} disabled onAdopt={() => undefined} />,
    )
    roots.push(view.root)
    expect(view.host.querySelector<HTMLButtonElement>('[data-action="adopt"]')?.disabled).toBe(true)
  })
})
