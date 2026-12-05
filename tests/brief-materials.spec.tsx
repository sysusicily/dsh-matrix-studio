// @vitest-environment happy-dom
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { BriefCard } from '../src/shell/brief.tsx'
import { zh, type StudioKey } from '../src/shell/locales.ts'
import type { MaterialRequest } from '../src/shared/material.ts'
import { newWork, withBrief, withSources, type BriefInput, type SourceRef, type Work } from '../src/shared/work.ts'

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

const at = '2026-12-04T15:02:11.000Z'

function translate(key: StudioKey, params?: Record<string, unknown>): string {
  let text: string = zh[key]
  if (params !== undefined) {
    for (const [name, value] of Object.entries(params)) text = text.replaceAll(`{${name}}`, String(value))
  }
  return text
}

function source(overrides: Partial<SourceRef> = {}): SourceRef {
  return {
    id: 'mat_1',
    kind: 'local-doc',
    title: '说明.docx',
    origin: 'file:///tmp/说明.docx',
    digest: `sha256:${'a'.repeat(64)}`,
    chars: 8421,
    truncated: false,
    capturedAt: at,
    provider: 'office-kit',
    ...overrides,
  }
}

function work(sources: SourceRef[]): Work {
  const base = withBrief(newWork('wx', 'w1', ''), { topic: '春季上新' }, at)
  return sources.length > 0 ? withSources(base, sources) : base
}

interface Harness {
  added: MaterialRequest[]
  removed: string[]
  saved: BriefInput[]
}

function mount(initial: Work, overrides: Partial<Parameters<typeof BriefCard>[0]> = {}): {
  host: HTMLDivElement
  root: Root
  harness: Harness
} {
  const host = document.createElement('div')
  document.body.appendChild(host)
  const root = createRoot(host)
  const harness: Harness = { added: [], removed: [], saved: [] }
  act(() => {
    root.render(
      <BriefCard
        t={translate}
        brief={initial.brief}
        collapsed={false}
        saving={false}
        onSave={input => { harness.saved.push(input) }}
        onStart={() => undefined}
        onExpand={() => undefined}
        sources={initial.sources}
        onAddMaterial={request => { harness.added.push(request) }}
        onRemoveMaterial={id => { harness.removed.push(id) }}
        estimateChars={(initial.sources ?? []).reduce((sum, item) => sum + item.chars, 0)}
        {...overrides}
      />,
    )
  })
  return { host, root, harness }
}

async function typeInto(element: HTMLInputElement | HTMLTextAreaElement | null, value: string): Promise<void> {
  await act(async () => {
    if (element === null) return
    const prototype = element instanceof HTMLTextAreaElement
      ? window.HTMLTextAreaElement.prototype
      : window.HTMLInputElement.prototype
    const setter = Object.getOwnPropertyDescriptor(prototype, 'value')?.set
    setter?.call(element, value)
    element.dispatchEvent(new Event('input', { bubbles: true }))
  })
}

async function click(host: ParentNode, selector: string): Promise<void> {
  await act(async () => {
    host.querySelector<HTMLButtonElement>(selector)?.click()
    await Promise.resolve()
  })
}

describe('materials on the topic card', () => {
  const roots: Root[] = []
  beforeEach(() => { document.body.innerHTML = '' })
  afterEach(() => {
    for (const root of roots.splice(0)) act(() => { root.unmount() })
    document.body.innerHTML = ''
  })

  it('lists the sources already attached', () => {
    const view = mount(work([source(), source({ id: 'mat_2', title: '清单.csv', chars: 300 })]))
    roots.push(view.root)
    expect(view.host.querySelectorAll('[data-material]')).toHaveLength(2)
    expect(view.host.textContent).toContain('说明.docx')
    expect(view.host.textContent).toContain('清单.csv')
  })

  it('shows the per-source size', () => {
    const view = mount(work([source()]))
    roots.push(view.root)
    expect(view.host.querySelector('[data-material-size]')?.textContent).toBe(translate('materialChars', { n: 8421 }))
  })

  it('marks a truncated source', () => {
    const view = mount(work([source({ truncated: true })]))
    roots.push(view.root)
    expect(view.host.querySelector('[data-truncated="true"]')).not.toBeNull()
  })

  it('removes a source by id', async () => {
    const view = mount(work([source()]))
    roots.push(view.root)
    await click(view.host, '[data-action="remove-material"]')
    expect(view.harness.removed).toEqual(['mat_1'])
  })

  it('adds a cloud document link when the button is pressed', async () => {
    const view = mount(work([]))
    roots.push(view.root)
    await typeInto(view.host.querySelector<HTMLInputElement>('[data-field="material-link"]'), 'https://acme.feishu.cn/docx/Z1Fj')
    await click(view.host, '[data-action="add-link"]')
    expect(view.harness.added).toEqual([{ kind: 'cloud-doc', url: 'https://acme.feishu.cn/docx/Z1Fj' }])
  })

  it('will not add an empty link', () => {
    const view = mount(work([]))
    roots.push(view.root)
    expect(view.host.querySelector<HTMLButtonElement>('[data-action="add-link"]')?.disabled).toBe(true)
  })

  it('adds pasted text after the paste panel is opened', async () => {
    const view = mount(work([]))
    roots.push(view.root)
    await click(view.host, '[data-action="toggle-paste"]')
    await typeInto(view.host.querySelector<HTMLTextAreaElement>('[data-field="material-paste"]'), '一段正文')
    await click(view.host, '[data-action="add-paste"]')
    expect(view.harness.added).toEqual([{ kind: 'pasted', text: '一段正文' }])
  })

  it('shows the estimated character count', () => {
    const view = mount(work([source({ chars: 1000 }), source({ id: 'mat_2', chars: 234 })]))
    roots.push(view.root)
    expect(view.host.querySelector('[data-material-estimate]')?.textContent).toBe(
      translate('materialEstimate', { n: 1234 }),
    )
  })

  it('shows the fetching state', () => {
    const view = mount(work([]), { addingMaterial: true })
    roots.push(view.root)
    expect(view.host.querySelector('[data-material="adding"]')).not.toBeNull()
  })

  it('shows a failure sentence instead of a code', () => {
    const view = mount(work([]), { materialError: translate('materialFailDenied') })
    roots.push(view.root)
    expect(view.host.textContent).toContain(translate('materialFailDenied'))
    expect(view.host.textContent).not.toContain('denied')
  })

  it('hides the material section when the host offers no material port', () => {
    const view = mount(work([]), { onAddMaterial: undefined })
    roots.push(view.root)
    expect(view.host.querySelector('[data-materials]')).toBeNull()
  })
})
