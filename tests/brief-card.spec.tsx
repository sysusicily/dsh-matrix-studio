// @vitest-environment happy-dom
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { BriefCard } from '../src/shell/brief.tsx'
import { zh, type StudioKey } from '../src/shell/locales.ts'
import { newWork, withBrief, type BriefInput, type Work } from '../src/shared/work.ts'

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

const at = '2026-12-04T15:02:11.000Z'

function translate(key: StudioKey, params?: Record<string, unknown>): string {
  let text: string = zh[key]
  if (params !== undefined) {
    for (const [name, value] of Object.entries(params)) text = text.replaceAll(`{${name}}`, String(value))
  }
  return text
}

interface Saves {
  saved: BriefInput[]
}

function mount(brief: Work['brief'], collapsed = false): {
  host: HTMLDivElement
  root: Root
  saves: Saves
  started: number
  expanded: number
} {
  const host = document.createElement('div')
  document.body.appendChild(host)
  const root = createRoot(host)
  const saves: Saves = { saved: [] }
  const state = { started: 0, expanded: 0 }
  act(() => {
    root.render(
      <BriefCard
        t={translate}
        brief={brief}
        collapsed={collapsed}
        saving={false}
        onSave={input => { saves.saved.push(input) }}
        onStart={() => { state.started += 1 }}
        onExpand={() => { state.expanded += 1 }}
      />,
    )
  })
  return {
    host,
    root,
    get saves() { return saves },
    get started() { return state.started },
    get expanded() { return state.expanded },
  }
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

function buttonNamed(host: ParentNode, name: string): HTMLButtonElement | undefined {
  // Some buttons carry a decorative arrow after their label, so compare the
  // words rather than the exact text node.
  return [...host.querySelectorAll('button')]
    .find(button => button.textContent?.replace(/→/g, '').trim() === name)
}

describe('brief card', () => {
  const roots: Root[] = []
  beforeEach(() => { document.body.innerHTML = '' })
  afterEach(() => {
    for (const root of roots.splice(0)) act(() => { root.unmount() })
    document.body.innerHTML = ''
  })

  it('opens on the topic field when the work has no brief', () => {
    const view = mount(undefined)
    roots.push(view.root)
    expect(view.host.querySelector('[data-brief="open"]')).not.toBeNull()
    expect(view.host.querySelector('[data-field="topic"]')).not.toBeNull()
  })

  it('disables the start button until a topic is typed', async () => {
    const view = mount(undefined)
    roots.push(view.root)
    const start = buttonNamed(view.host, zh.briefStart)
    expect(start?.disabled).toBe(true)
    await typeInto(view.host.querySelector<HTMLInputElement>('[data-field="topic"]'), '春季上新')
    expect(buttonNamed(view.host, zh.briefStart)?.disabled).toBe(false)
  })

  it('saves the topic and the other fields that were filled', async () => {
    const view = mount(undefined)
    roots.push(view.root)
    await typeInto(view.host.querySelector<HTMLInputElement>('[data-field="topic"]'), '  春季上新  ')
    await typeInto(view.host.querySelector<HTMLTextAreaElement>('[data-field="requirements"]'), '  别堆形容词  ')
    await typeInto(view.host.querySelector<HTMLInputElement>('[data-field="audience"]'), '  老客  ')
    await act(async () => {
      buttonNamed(view.host, zh.briefSave)?.click()
      await Promise.resolve()
    })
    expect(view.saves.saved).toHaveLength(1)
    // Only the fields the user filled are saved. The tone and length shown on
    // the card are defaults for the prompt, not decisions for the work file.
    expect(view.saves.saved[0]).toEqual({
      topic: '春季上新',
      requirements: '别堆形容词',
      audience: '老客',
    })
  })

  it('saves only the topic when nothing else was touched', async () => {
    const view = mount(undefined)
    roots.push(view.root)
    await typeInto(view.host.querySelector<HTMLInputElement>('[data-field="topic"]'), '春季上新')
    await act(async () => {
      buttonNamed(view.host, zh.briefSave)?.click()
      await Promise.resolve()
    })
    expect(view.saves.saved[0]).toEqual({ topic: '春季上新' })
  })

  it('saves a tone that was actually chosen', async () => {
    const view = mount(undefined)
    roots.push(view.root)
    await typeInto(view.host.querySelector<HTMLInputElement>('[data-field="topic"]'), '春季上新')
    const tone = view.host.querySelector<HTMLSelectElement>('[data-field="tone"]')
    await act(async () => {
      if (tone !== null) {
        const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, 'value')?.set
        setter?.call(tone, '直接犀利')
        tone.dispatchEvent(new Event('change', { bubbles: true }))
      }
    })
    await act(async () => {
      buttonNamed(view.host, zh.briefSave)?.click()
      await Promise.resolve()
    })
    expect(view.saves.saved[0]).toEqual({ topic: '春季上新', tone: '直接犀利' })
  })

  it('refuses to save a blank topic', async () => {
    const view = mount(undefined)
    roots.push(view.root)
    await typeInto(view.host.querySelector<HTMLInputElement>('[data-field="topic"]'), '   ')
    await act(async () => {
      view.host.querySelector('form')?.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }))
      await Promise.resolve()
    })
    expect(view.saves.saved).toHaveLength(0)
    expect(view.host.textContent).toContain(zh.briefTopicRequired)
  })

  it('starts writing from the card', async () => {
    const view = mount(undefined)
    roots.push(view.root)
    await typeInto(view.host.querySelector<HTMLInputElement>('[data-field="topic"]'), '主题')
    await act(async () => {
      buttonNamed(view.host, zh.briefStart)?.click()
      await Promise.resolve()
    })
    expect(view.started).toBe(1)
  })

  it('collapses to one line showing the topic once there is a body', () => {
    const work = withBrief(newWork('wx', 'w1', ''), { topic: '春季上新' }, at)
    const view = mount(work.brief, true)
    roots.push(view.root)
    expect(view.host.querySelector('[data-brief="collapsed"]')).not.toBeNull()
    expect(view.host.textContent).toContain('春季上新')
  })

  it('expands from the collapsed line', async () => {
    const work = withBrief(newWork('wx', 'w1', ''), { topic: '春季上新' }, at)
    const view = mount(work.brief, true)
    roots.push(view.root)
    await act(async () => {
      buttonNamed(view.host, zh.briefEdit)?.click()
      await Promise.resolve()
    })
    expect(view.expanded).toBe(1)
  })

  it('shows that an edit only affects the next round', () => {
    const work = withBrief(newWork('wx', 'w1', ''), { topic: '春季上新' }, at)
    const view = mount(work.brief, false)
    roots.push(view.root)
    expect(view.host.textContent).toContain(zh.briefOnlyNextTurn)
  })

  it('fills the topic field from the stored brief', () => {
    const work = withBrief(newWork('wx', 'w1', ''), { topic: '春季上新', tone: '直接犀利' }, at)
    const view = mount(work.brief, false)
    roots.push(view.root)
    expect(view.host.querySelector<HTMLInputElement>('[data-field="topic"]')?.value).toBe('春季上新')
    expect(view.host.querySelector<HTMLSelectElement>('[data-field="tone"]')?.value).toBe('直接犀利')
  })

  it('picks tone and length via pill buttons and shows topic character count', async () => {
    const view = mount(undefined)
    roots.push(view.root)
    await typeInto(view.host.querySelector<HTMLInputElement>('[data-field="topic"]'), '春季上新')
    expect(view.host.querySelector('.dsh-matrix-studio-char-count')?.textContent).toBe('4/200')
    await act(async () => {
      buttonNamed(view.host, '轻松有趣')?.click()
      buttonNamed(view.host, '1500–2200 字')?.click()
      await Promise.resolve()
    })
    expect(view.host.querySelector<HTMLSelectElement>('[data-field="tone"]')?.value).toBe('轻松有趣')
    expect(view.host.querySelector<HTMLSelectElement>('[data-field="length"]')?.value).toBe('1500–2200 字')
    await act(async () => {
      buttonNamed(view.host, zh.briefSave)?.click()
      await Promise.resolve()
    })
    expect(view.saves.saved[0]).toEqual({ topic: '春季上新', tone: '轻松有趣', length: '1500–2200 字' })
  })
})
