// @vitest-environment happy-dom
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { PhonePreview, PREVIEW_SIZES } from '../src/shell/preview.tsx'
import { serializeArticle } from '../src/shared/article.ts'
import { articleFields } from '../src/modules/media/channels/wx/draft.ts'
import { zh, type StudioKey } from '../src/shell/locales.ts'
import { createBlock, newWork, type Block } from '../src/shared/work.ts'

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

function translate(key: StudioKey, params?: Record<string, unknown>): string {
  let text: string = zh[key]
  if (params !== undefined) {
    for (const [name, value] of Object.entries(params)) text = text.replaceAll(`{${name}}`, String(value))
  }
  return text
}

function blocks(): Block[] {
  return [
    createBlock('t', 'title', '春季上新'),
    createBlock('h', 'heading', '一、肩线'),
    createBlock('p', 'paragraph', '肩线低了八毫米。'),
    createBlock('l', 'list', '- 扣位上移'),
    createBlock('q', 'quote', '原话'),
  ]
}

function mount(node: React.ReactNode): { host: HTMLDivElement; root: Root } {
  const host = document.createElement('div')
  document.body.appendChild(host)
  const root = createRoot(host)
  act(() => { root.render(node) })
  return { host, root }
}

async function choose(host: ParentNode, selector: string, value: string): Promise<void> {
  await act(async () => {
    const element = host.querySelector<HTMLSelectElement>(selector)
    if (element === null) return
    const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, 'value')?.set
    setter?.call(element, value)
    element.dispatchEvent(new Event('change', { bubbles: true }))
  })
}

describe('phone preview', () => {
  const roots: Root[] = []
  beforeEach(() => { document.body.innerHTML = '' })
  afterEach(() => {
    for (const root of roots.splice(0)) act(() => { root.unmount() })
    document.body.innerHTML = ''
  })

  it('renders a 375-wide device frame with the serializer output', () => {
    const view = mount(<PhonePreview t={translate} title="春季上新" blocks={blocks()} />)
    roots.push(view.root)
    const device = view.host.querySelector('[data-device-width="375"]')
    expect(device).not.toBeNull()
    expect(device?.getAttribute('style')).toContain('375px')
    const body = view.host.querySelector('[data-preview-body]')
    const expected = serializeArticle({ blocks: blocks(), allowRefFallback: true })
    expect(body?.innerHTML).toBe(expected.html)
    const work = newWork('wx', 'w', '春季上新')
    work.blocks = blocks()
    expect(articleFields(work)?.content).toBe(body?.innerHTML)
    // The same body the draft write would send.
    expect(expected.html).not.toContain('<style')
    expect(expected.html).not.toContain('class=')
  })

  it('changes only the preview when the size changes', async () => {
    const view = mount(<PhonePreview t={translate} title="春季上新" blocks={blocks()} />)
    roots.push(view.root)
    const before = view.host.querySelector('[data-preview-body]')?.innerHTML ?? ''
    await choose(view.host, '[data-preview-size]', 'large')
    const after = view.host.querySelector('[data-preview-body]')?.innerHTML ?? ''
    expect(after).toBe(before)
    expect(view.host.querySelector('[data-device-width="375"]')?.getAttribute('style')).toContain('scale(1.118)')
    expect(blocks().map(block => block.text)).toEqual(['春季上新', '一、肩线', '肩线低了八毫米。', '- 扣位上移', '原话'])
  })

  it('changes only the page colours when the background changes', async () => {
    const view = mount(<PhonePreview t={translate} title="春季上新" blocks={blocks()} />)
    roots.push(view.root)
    const device = view.host.querySelector('[data-device-width="375"]') as HTMLElement
    expect(device.getAttribute('data-preview-paper')).toBe('white')
    await choose(view.host, '[data-preview-background]', 'dark')
    expect(device.getAttribute('data-preview-paper')).toBe('dark')
    expect(device.getAttribute('style')).toContain('#1f2124')
  })

  it('offers three sizes and three backgrounds', () => {
    expect(PREVIEW_SIZES).toHaveLength(3)
    const view = mount(<PhonePreview t={translate} title="春季上新" blocks={blocks()} />)
    roots.push(view.root)
    expect(view.host.querySelectorAll('[data-preview-size] option')).toHaveLength(3)
    expect(view.host.querySelectorAll('[data-preview-background] option')).toHaveLength(3)
  })

  it('says an outside link is ordinary text when this account cannot keep it', () => {
    const linked = [
      ...blocks(),
      {
        ...createBlock('p2', 'paragraph', '见原文'),
        runs: [
          { kind: 'text' as const, text: '见' },
          { kind: 'link' as const, text: '原文', href: 'https://example.com/a' },
        ],
      },
    ]
    const view = mount(<PhonePreview t={translate} title="春季上新" blocks={linked} linksKept={false} />)
    roots.push(view.root)
    expect(view.host.querySelector('[data-preview="links-plain"]')?.textContent).toContain('普通文字')
    const html = view.host.querySelector('[data-preview-body]')?.innerHTML ?? ''
    expect(html).not.toContain('<a ')
    expect(html).toContain('原文')
  })

  it('never exposes the draft over the network', () => {
    const view = mount(<PhonePreview t={translate} title="春季上新" blocks={blocks()} />)
    roots.push(view.root)
    // Nothing in the frame is an iframe or an external asset request.
    expect(view.host.querySelector('iframe')).toBeNull()
    const html = view.host.innerHTML
    expect(html).not.toMatch(/https?:\/\/(?!.*example)/)
  })
})
