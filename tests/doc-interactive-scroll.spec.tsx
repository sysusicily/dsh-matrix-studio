// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { describe, expect, it } from 'vitest'
import { DocInteractivePreview, prepareInteractiveHtml } from '../src/shell/doc-reader.tsx'

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

function tokenOf(srcDoc: string): string {
  const match = srcDoc.match(/var TOKEN=("(?:\\.|[^"\\])*")/)
  if (!match) throw new Error('missing preview token')
  return JSON.parse(match[1]!) as string
}

describe('interactive HTML preview scroll', () => {
  it('reports and restores iframe scroll across a rawHtml reload', () => {
    const prepared = prepareInteractiveHtml('<!doctype html><html><body><p>箱算</p></body></html>', 'tok-scroll')
    expect(prepared).toContain('ms-doc-scroll')
    expect(prepared).toContain('ms-doc-restore-scroll')
  })

  it('restores the last interactive scroll after quoted HTML is rewritten', async () => {
    const host = document.createElement('div')
    document.body.append(host)
    const root = createRoot(host)
    try {
      await act(async () => {
        root.render(<DocInteractivePreview html={'<!doctype html><html><body><p>报价单号</p><p>第一版</p></body></html>'} title="箱算" zh={true} revision={1} />)
      })
      const iframe = host.querySelector<HTMLIFrameElement>('iframe.ms-doc-reader-frame')!
      const nonce = tokenOf(iframe.getAttribute('srcdoc') ?? '')
      const frameWin = iframe.contentWindow!
      window.dispatchEvent(new MessageEvent('message', {
        data: { type: 'ms-doc-scroll', token: nonce, x: 0, y: 900 },
        source: frameWin,
      }))

      await act(async () => {
        root.render(<DocInteractivePreview html={'<!doctype html><html><body><p>报价单号</p><p>第二版已改</p></body></html>'} title="箱算" zh={true} revision={2} />)
      })
      const posted: Array<Record<string, unknown>> = []
      const liveWin = iframe.contentWindow!
      liveWin.postMessage = ((msg: Record<string, unknown>) => { posted.push(msg) }) as typeof liveWin.postMessage
      iframe.dispatchEvent(new Event('load'))

      expect(iframe.getAttribute('srcdoc') ?? '').toContain('第二版已改')
      expect(posted.some(msg => msg.type === 'ms-doc-restore-scroll' && msg.y === 900 && msg.x === 0)).toBe(true)
    } finally {
      act(() => root.unmount())
      host.remove()
    }
  })

  it('preserves nested container scroll and ignores zero-scroll reports until restore completes', async () => {
    const host = document.createElement('div')
    document.body.append(host)
    const root = createRoot(host)
    try {
      await act(async () => {
        root.render(<DocInteractivePreview html={'<!doctype html><html><body><main id="main"><p>第一版</p></main></body></html>'} title="容器滚动" zh={true} revision={1} />)
      })
      const iframe = host.querySelector<HTMLIFrameElement>('iframe.ms-doc-reader-frame')!
      const nonce = tokenOf(iframe.getAttribute('srcdoc') ?? '')
      const frameWin = iframe.contentWindow!
      window.dispatchEvent(new MessageEvent('message', {
        data: { type: 'ms-doc-scroll', token: nonce, x: 0, y: 0, containers: [{ selector: '#main', x: 0, y: 640 }] },
        source: frameWin,
      }))

      await act(async () => {
        root.render(<DocInteractivePreview html={'<!doctype html><html><body><main id="main"><p>第二版</p></main></body></html>'} title="容器滚动" zh={true} revision={2} />)
      })

      // A zero-scroll report from the freshly loading iframe must not clobber the saved scroll position.
      window.dispatchEvent(new MessageEvent('message', {
        data: { type: 'ms-doc-scroll', token: nonce, x: 0, y: 0, containers: [] },
        source: iframe.contentWindow!,
      }))

      const posted: Array<Record<string, unknown>> = []
      const liveWin = iframe.contentWindow!
      liveWin.postMessage = ((msg: Record<string, unknown>) => { posted.push(msg) }) as typeof liveWin.postMessage
      iframe.dispatchEvent(new Event('load'))

      expect(posted.some(msg =>
        msg.type === 'ms-doc-restore-scroll'
        && Array.isArray(msg.containers)
        && (msg.containers as Array<{ selector: string; y: number }>).some(c => c.selector === '#main' && c.y === 640),
      )).toBe(true)

      // Once the iframe confirms restoration, subsequent user scrolling is tracked again.
      window.dispatchEvent(new MessageEvent('message', {
        data: { type: 'ms-doc-scroll-restored', token: nonce },
        source: liveWin,
      }))
      window.dispatchEvent(new MessageEvent('message', {
        data: { type: 'ms-doc-scroll', token: nonce, x: 0, y: 320, containers: [] },
        source: liveWin,
      }))
      await act(async () => {
        root.render(<DocInteractivePreview html={'<!doctype html><html><body><main id="main"><p>第三版</p></main></body></html>'} title="容器滚动" zh={true} revision={3} />)
      })
      const posted2: Array<Record<string, unknown>> = []
      const liveWin2 = iframe.contentWindow!
      liveWin2.postMessage = ((msg: Record<string, unknown>) => { posted2.push(msg) }) as typeof liveWin2.postMessage
      iframe.dispatchEvent(new Event('load'))
      expect(posted2.some(msg => msg.type === 'ms-doc-restore-scroll' && msg.y === 320)).toBe(true)
    } finally {
      act(() => root.unmount())
      host.remove()
    }
  })
})
