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
})
