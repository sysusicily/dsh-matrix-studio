// @vitest-environment happy-dom
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, describe, expect, it } from 'vitest'
import { DraftReceipt } from '../src/shell/canvas.tsx'
import { zh, type StudioKey } from '../src/shell/locales.ts'
import { newWork, withFidelity, type Work } from '../src/shared/work.ts'

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

function translate(key: StudioKey, params?: Record<string, unknown>): string {
  let text: string = zh[key]
  if (params !== undefined) {
    for (const [name, value] of Object.entries(params)) text = text.replaceAll(`{${name}}`, String(value))
  }
  return text
}

function mount(work: Work): { host: HTMLDivElement; root: Root } {
  const host = document.createElement('div')
  document.body.appendChild(host)
  const root = createRoot(host)
  act(() => { root.render(<DraftReceipt t={translate} work={work} onRecheck={() => undefined} />) })
  return { host, root }
}

describe('draft receipt sentences', () => {
  const roots: Root[] = []
  afterEach(() => {
    for (const root of roots.splice(0)) act(() => { root.unmount() })
    document.body.innerHTML = ''
  })

  it('uses the plain saved sentence when the read-back matches', () => {
    const view = mount(withFidelity(newWork('wx', 'w', '标题'), 'DRAFT1', 'match'))
    roots.push(view.root)
    expect(view.host.querySelector('[data-draft="done"]')?.textContent).toContain('DRAFT1')
    expect(view.host.textContent).toContain('已写入草稿箱')
  })

  it('says the layout is unchecked and offers another look', () => {
    const work = withFidelity(newWork('wx', 'w', '标题'), 'DRAFT1', 'unread')
    const view = mount(work)
    roots.push(view.root)
    expect(view.host.querySelector('[data-draft="unread"]')?.textContent).toContain('还没核对')
    expect(view.host.querySelector('[data-action="recheck-draft"]')).not.toBeNull()
    expect(view.host.textContent).not.toContain('已写入草稿箱')
  })

  it('lists the losses in plain words', () => {
    const work = withFidelity(newWork('wx', 'w', '标题'), 'DRAFT1', 'mismatch', { differences: ['missing-bold'] })
    const view = mount(work)
    roots.push(view.root)
    const text = view.host.querySelector('[data-draft="mismatch"]')?.textContent ?? ''
    expect(text).toContain('加粗没有被保留')
    expect(text).not.toContain('strong')
    expect(text).not.toContain('font-weight')
    expect(text).not.toContain('已写入草稿箱')
  })
})
