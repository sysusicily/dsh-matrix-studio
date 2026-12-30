// @vitest-environment happy-dom
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { SourcesPage } from '../src/shell/sources.tsx'
import { zh, type StudioKey } from '../src/shell/locales.ts'
import type { StudioApi } from '../src/shell/api.ts'
import type { ToolStatus, ToolStatusReport } from '../src/shared/tool-status.ts'

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

const at = '2026-12-04T15:00:00.000Z'

function translate(key: StudioKey, params?: Record<string, unknown>): string {
  let text: string = zh[key]
  if (params !== undefined) {
    for (const [name, value] of Object.entries(params)) text = text.replaceAll(`{${name}}`, String(value))
  }
  return text
}

function tool(id: ToolStatus['id'], state: ToolStatus['state'], extra: Partial<ToolStatus> = {}): ToolStatus {
  return { id, state, checkedAt: at, ...extra }
}

function report(tools: ToolStatus[]): ToolStatusReport {
  return { tools, checkedAt: at }
}

function api(result: ToolStatusReport | Error, openPlugins = vi.fn()): StudioApi & { openPlugins: ReturnType<typeof vi.fn> } {
  return {
    listWorks: async () => ({ works: [], errors: [] }),
    createWork: async () => { throw new Error('unused') },
    ensureSession: async () => { throw new Error('unused') },
    addEvidence: async () => { throw new Error('unused') },
    saveBrief: async () => { throw new Error('unused') },
    adoptVersion: async () => { throw new Error('unused') },
    listVersions: async () => [],
    restoreVersion: async () => { throw new Error('unused') },
    addMaterial: async () => { throw new Error('unused') },
    removeMaterial: async () => { throw new Error('unused') },
    renameWork: async () => { throw new Error('unused') },
    deleteWork: async () => undefined,
    acceptPatch: async () => ({ status: 'stale' }),
    completeTurn: async () => ({ prose: '', patches: [] }),
    callAdapter: async () => ({ status: 'ready' }),
    resolveLink: async () => ({ unsupported: true }),
    toolStatus: async () => {
      if (result instanceof Error) throw result
      return result
    },
    openPlugins,
  } as unknown as StudioApi & { openPlugins: ReturnType<typeof vi.fn> }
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
  await act(async () => { await Promise.resolve() })
}

function row(host: ParentNode, id: string): Element | null {
  return host.querySelector(`[data-tool="${id}"]`)
}

describe('sources page', () => {
  const roots: Root[] = []
  beforeEach(() => { document.body.innerHTML = '' })
  afterEach(() => {
    for (const root of roots.splice(0)) act(() => { root.unmount() })
    document.body.innerHTML = ''
  })

  it('shows a ready tool without any action button', async () => {
    const view = mount(<SourcesPage t={translate} api={api(report([
      tool('feishu', 'ready'),
      tool('tencent-docs', 'ready'),
      tool('wps', 'ready', { via: 'wps-cli' }),
      tool('office', 'ready'),
    ]))} />)
    roots.push(view.root)
    await flush()
    expect(row(view.host, 'feishu')?.getAttribute('data-state')).toBe('ready')
    expect(row(view.host, 'feishu')?.querySelector('button')).toBeNull()
  })

  it('offers authorization when the tool needs it', async () => {
    const view = mount(<SourcesPage t={translate} api={api(report([
      tool('feishu', 'ready'),
      tool('tencent-docs', 'needs-auth'),
      tool('wps', 'ready'),
      tool('office', 'ready'),
    ]))} />)
    roots.push(view.root)
    await flush()
    expect(row(view.host, 'tencent-docs')?.querySelector('[data-action="authorize-tool"]')).not.toBeNull()
  })

  it('offers both Kingsoft paths when it is not installed', async () => {
    const view = mount(<SourcesPage t={translate} api={api(report([
      tool('feishu', 'ready'),
      tool('tencent-docs', 'ready'),
      tool('wps', 'not-installed'),
      tool('office', 'ready'),
    ]))} />)
    roots.push(view.root)
    await flush()
    expect(row(view.host, 'wps')?.querySelector('[data-action="install-wps-cli"]')).not.toBeNull()
    expect(row(view.host, 'wps')?.querySelector('[data-action="use-wps-mcp"]')).not.toBeNull()
  })

  it('reports which Kingsoft path is in use', async () => {
    const view = mount(<SourcesPage t={translate} api={api(report([
      tool('feishu', 'ready'),
      tool('tencent-docs', 'ready'),
      tool('wps', 'ready', { via: 'wps-mcp' }),
      tool('office', 'ready'),
    ]))} />)
    roots.push(view.root)
    await flush()
    expect(row(view.host, 'wps')?.textContent).toContain(translate('toolWpsViaMcp'))
  })

  it('explains that Office is unavailable on this host', async () => {
    const view = mount(<SourcesPage t={translate} api={api(report([
      tool('feishu', 'ready'),
      tool('tencent-docs', 'ready'),
      tool('wps', 'ready'),
      tool('office', 'unavailable', { reason: 'no-engine' }),
    ]))} />)
    roots.push(view.root)
    await flush()
    expect(row(view.host, 'office')?.textContent).toContain(translate('toolOfficeMissing'))
    expect(row(view.host, 'office')?.querySelector('button')).toBeNull()
  })

  it('says what still works when every cloud tool is missing', async () => {
    const view = mount(<SourcesPage t={translate} api={api(report([
      tool('feishu', 'not-installed'),
      tool('tencent-docs', 'not-installed'),
      tool('wps', 'not-installed'),
      tool('office', 'unavailable'),
    ]))} />)
    roots.push(view.root)
    await flush()
    expect(view.host.textContent).toContain(translate('sourcesLead'))
    expect(row(view.host, 'feishu')?.textContent).toContain(translate('toolMissingHint'))
  })

  it('names states in words, not only by colour', async () => {
    const view = mount(<SourcesPage t={translate} api={api(report([
      tool('feishu', 'needs-auth'),
      tool('tencent-docs', 'not-installed'),
      tool('wps', 'not-installed'),
      tool('office', 'unavailable'),
    ]))} />)
    roots.push(view.root)
    await flush()
    expect(view.host.textContent).toContain(translate('toolNeedsAuthHint'))
    expect(view.host.textContent).toContain(translate('toolMissingHint'))
  })

  it('rechecks on demand', async () => {
    let calls = 0
    const service = api(report([tool('feishu', 'ready'), tool('tencent-docs', 'ready'), tool('wps', 'ready'), tool('office', 'ready')]))
    service.toolStatus = async () => {
      calls += 1
      return report([tool('feishu', 'ready'), tool('tencent-docs', 'ready'), tool('wps', 'ready'), tool('office', 'ready')])
    }
    const view = mount(<SourcesPage t={translate} api={service} />)
    roots.push(view.root)
    await flush()
    expect(calls).toBe(1)
    await act(async () => {
      view.host.querySelector<HTMLButtonElement>('[data-action="recheck-tools"]')?.click()
      await Promise.resolve()
    })
    await flush()
    expect(calls).toBe(2)
  })

  it('draws a cached report before the first check finishes', () => {
    const view = mount(
      <SourcesPage
        t={translate}
        api={api(new Error('slow'))}
        cached={report([
          tool('feishu', 'ready'),
          tool('tencent-docs', 'ready'),
          tool('wps', 'ready'),
          tool('office', 'ready'),
        ])}
      />,
    )
    roots.push(view.root)
    // Rendered synchronously from the cache, before any promise settles.
    expect(row(view.host, 'feishu')?.getAttribute('data-state')).toBe('ready')
  })

  it('keeps the cached report and explains a failed check', async () => {
    const view = mount(
      <SourcesPage
        t={translate}
        api={api(new Error('boom'))}
        cached={report([
          tool('feishu', 'ready'),
          tool('tencent-docs', 'ready'),
          tool('wps', 'ready'),
          tool('office', 'ready'),
        ])}
      />,
    )
    roots.push(view.root)
    await flush()
    expect(view.host.textContent).toContain(translate('toolsCheckFailed'))
    expect(row(view.host, 'feishu')?.getAttribute('data-state')).toBe('ready')
  })

  it('shows the check time', async () => {
    const view = mount(<SourcesPage t={translate} api={api(report([
      tool('feishu', 'ready'),
      tool('tencent-docs', 'ready'),
      tool('wps', 'ready'),
      tool('office', 'ready'),
    ]))} />)
    roots.push(view.root)
    await flush()
    expect(view.host.querySelector('[data-tools="checked-at"]')?.textContent).toContain(at)
  })

  it('does not show a token or a path anywhere', async () => {
    const view = mount(<SourcesPage t={translate} api={api(report([
      tool('feishu', 'ready'),
      tool('tencent-docs', 'needs-auth', { reason: 'token=abc123' }),
      tool('wps', 'ready', { via: 'wps-mcp' }),
      tool('office', 'ready'),
    ]))} />)
    roots.push(view.root)
    await flush()
    expect(view.host.textContent).not.toContain('token=abc123')
    expect(view.host.textContent).not.toContain('/usr/')
  })

  it('shows a sentence instead of a dead button when the host has no plugin page', async () => {
    const noJump = api(report([tool('feishu', 'not-installed')]))
    delete (noJump as { openPlugins?: unknown }).openPlugins
    const view = mount(<SourcesPage t={translate} api={noJump} />)
    roots.push(view.root)
    await flush()
    // No button that would do nothing; the row explains what to do instead.
    expect(view.host.querySelector('[data-action="install-tool"]')).toBeNull()
    expect(view.host.querySelector('[data-unavailable="install-tool"]')).not.toBeNull()
  })

  it('shows a device code when Kingsoft login starts', async () => {
    let auth: { phase: 'idle' | 'waiting'; userCode?: string; verifyUrl?: string; action?: 'login' } = { phase: 'idle' }
    const base = api(report([
      tool('feishu', 'ready'),
      tool('tencent-docs', 'ready'),
      tool('wps', 'needs-auth', { reason: 'logged-out', via: 'wps-cli' }),
      tool('office', 'needs-auth', { reason: 'logged-out', engine: 'wps-cli' }),
    ]))
    const view = mount(<SourcesPage t={translate} api={{
      ...base,
      officeSettings: async () => ({ engine: 'wps-cli', tencentConfigured: false }),
      setOfficeEngine: async engine => ({ engine, tencentConfigured: false }),
      beginWpsAuth: async () => {
        auth = { phase: 'waiting', action: 'login', userCode: 'RDVN-THDK', verifyUrl: 'https://openapi.wps.cn/oauth2/device/verify' }
        return auth
      },
      wpsAuthState: async () => auth,
    }} />)
    roots.push(view.root)
    await flush()
    const button = view.host.querySelector('[data-action="login-wps"]')
    expect(button).not.toBeNull()
    await act(async () => {
      button?.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })
    await flush()
    expect(view.host.querySelector('[data-wps-code]')?.textContent).toContain('RDVN-THDK')
    expect(view.host.querySelector('a')?.getAttribute('href')).toBe('https://openapi.wps.cn/oauth2/device/verify')
  })

  it('clears a Tencent key from the form after saving', async () => {
    const save = vi.fn(async () => ({ engine: 'tencent-lke' as const, tencentConfigured: true, region: 'ap-guangzhou' as const }))
    const base = api(report([
      tool('feishu', 'ready'),
      tool('tencent-docs', 'ready'),
      tool('wps', 'ready'),
      tool('office', 'needs-auth', { reason: 'no-secret', engine: 'tencent-lke' }),
    ]))
    const view = mount(<SourcesPage t={translate} api={{
      ...base,
      officeSettings: async () => ({ engine: 'tencent-lke', tencentConfigured: false }),
      setOfficeEngine: async engine => ({ engine, tencentConfigured: false }),
      saveTencentParser: save,
    }} />)
    roots.push(view.root)
    await flush()
    const key = view.host.querySelector('[data-field="tencent-key"]') as HTMLInputElement
    const id = view.host.querySelector('[data-field="tencent-id"]') as HTMLInputElement
    await act(async () => {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')?.set
      setter?.call(id, 'AKIDexample')
      id.dispatchEvent(new Event('input', { bubbles: true }))
      setter?.call(key, 'secret-value')
      key.dispatchEvent(new Event('input', { bubbles: true }))
    })
    await act(async () => {
      view.host.querySelector('form')?.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }))
    })
    await flush()
    expect(save).toHaveBeenCalledWith({ secretId: 'AKIDexample', secretKey: 'secret-value', region: 'ap-guangzhou' })
    expect((view.host.querySelector('[data-field="tencent-key"]') as HTMLInputElement).value).toBe('')
    expect(view.host.textContent).not.toContain('secret-value')
    expect(view.host.textContent).toContain(translate('officeTencentSaved'))
  })

  it('shows only a single AI guided install button per unready tool when host AI guide is available', async () => {
    const prompts: string[] = []
    let afterGuideCalled = 0
    const base = api(report([
      tool('feishu', 'ready'),
      tool('tencent-docs', 'not-installed'),
      tool('wps', 'not-installed'),
      tool('office', 'ready'),
    ]))
    const view = mount(
      <SourcesPage
        t={translate}
        api={{
          ...base,
          openGuideChat: async (prompt) => {
            prompts.push(prompt)
            return true
          },
        }}
        onAfterGuide={() => { afterGuideCalled += 1 }}
      />,
    )
    roots.push(view.root)
    await flush()

    // No duplicate top "AI setup all" button
    expect(view.host.querySelector('[data-action="ai-guide-all"]')).toBeNull()

    // WPS shows ONLY the single AI guided install button (no extra CLI / MCP buttons)
    const wpsRow = row(view.host, 'wps')!
    expect(wpsRow.querySelectorAll('button').length).toBe(1)
    expect(wpsRow.querySelector('[data-action="ai-guide-install"]')).not.toBeNull()
    expect(wpsRow.querySelector('[data-action="install-wps-cli"]')).toBeNull()
    expect(wpsRow.querySelector('[data-action="use-wps-mcp"]')).toBeNull()

    // Clicking Tencent Docs AI guide sends a clear install prompt
    const tencentBtn = row(view.host, 'tencent-docs')?.querySelector('[data-action="ai-guide-install"]') as HTMLButtonElement
    expect(tencentBtn).not.toBeNull()
    await act(async () => { tencentBtn.click() })
    await flush()
    expect(prompts.length).toBe(1)
    expect(prompts[0]).toContain('腾讯文档')
    expect(afterGuideCalled).toBe(1)
  })
})
