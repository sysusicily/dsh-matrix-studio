// @vitest-environment happy-dom
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import type { StudioApi } from '../src/shell/api.ts'
import { zh, type StudioKey } from '../src/shell/locales.ts'
import { Studio } from '../src/shell/Studio.tsx'
import { mediaEntries } from './capability-entries.ts'
import { studioStorage, writeStudioView } from '../src/shell/view-state.ts'
import type { AdapterOutcome, WxAccountSummary } from '../src/shared/adapter.ts'
import { newWork, type Work } from '../src/shared/work.ts'

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

function translate(key: StudioKey, params?: Record<string, unknown>): string {
  let text: string = zh[key]
  if (params !== undefined) {
    for (const [name, value] of Object.entries(params)) text = text.replaceAll(`{${name}}`, String(value))
  }
  return text
}

function account(id: string, label: string, workCount: number): WxAccountSummary {
  return { id, label, appIdMask: '••••abcd', workCount }
}

function work(id: string, title: string, accountId: string): Work {
  return { ...newWork('wx', id, title), accountId, sessionId: `session-${id}` }
}

function memoryApi(
  initial: Work[],
  outcome: AdapterOutcome | ((method: string, input: string) => AdapterOutcome | Promise<AdapterOutcome>),
): StudioApi & { calls: string[]; creates: Array<{ channel: string; accountId: string | undefined }> } {
  const works = initial.map(item => structuredClone(item))
  const calls: string[] = []
  const creates: Array<{ channel: string; accountId: string | undefined }> = []
  const api = {
    calls,
    creates,
    async listWorks() {
      return { works: works.map(item => structuredClone(item)), errors: [] }
    },
    async createWork(channel, accountId) {
      creates.push({ channel, accountId })
      const created = newWork(channel, `made-${works.length + 1}`, '')
      if (accountId !== undefined && accountId.length > 0) created.accountId = accountId
      created.sessionId = `session-${created.id}`
      works.push(created)
      return structuredClone(created)
    },
    async ensureSession(workId) {
      const found = works.find(item => item.id === workId)
      if (found === undefined) throw new Error('missing work')
      return structuredClone(found)
    },
    async addEvidence() { throw new Error('unused') },
    async renameWork() { throw new Error('unused') },
    async deleteWork() { /* unused */ },
    async acceptPatch() { return { status: 'stale' } },
    async completeTurn() { return { prose: '', patches: [] } },
    async callAdapter(_channel, method, input = '') {
      calls.push(`${_channel}:${method}:${input}`)
      return typeof outcome === 'function' ? await outcome(method, input) : outcome
    },
  } satisfies Partial<StudioApi> & { calls: string[]; creates: Array<{ channel: string; accountId: string | undefined }> }
  return api as unknown as StudioApi & { calls: string[]; creates: Array<{ channel: string; accountId: string | undefined }> }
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

function buttonNamed(host: ParentNode, name: string): HTMLButtonElement | undefined {
  return [...host.querySelectorAll('button')].find(button => button.textContent?.includes(name))
}

describe('official account switcher', () => {
  const roots: Root[] = []
  beforeEach(() => {
    studioStorage().clear()
    writeStudioView({
      space: { domain: 'media', channel: 'wx', page: 'create' },
      openDomains: ['media'],
      openChannels: ['wx'],
      lastPage: {},
      canvasOpen: false,
    })
  })
  afterEach(() => {
    for (const root of roots) act(() => { root.unmount() })
    roots.length = 0
    document.body.innerHTML = ''
    studioStorage().clear()
  })

  it('keeps each account list separate and closes the canvas when the account changes', async () => {
    const accounts = [account('acct-a', '甲号', 1), account('acct-b', '乙号', 1)]
    const api = memoryApi(
      [work('work-a', '甲的作品', 'acct-a'), work('work-b', '乙的作品', 'acct-b')],
      { status: 'ready', loggedIn: true, reason: 'ok', accounts, accountId: 'acct-a' },
    )
    const view = mount(<Studio t={translate} api={api} width={900} entries={mediaEntries} />)
    roots.push(view.root)
    await flush()
    expect(view.host.querySelector('[data-work-id="work-a"]')).toBeTruthy()
    expect(view.host.querySelector('[data-work-id="work-b"]')).toBeNull()
    await act(async () => {
      (view.host.querySelector('[data-work-id="work-a"]') as HTMLButtonElement).click()
    })
    expect(view.host.querySelector('[data-action="back-to-works"]')).toBeTruthy()
    expect(view.host.querySelector('.dsh-matrix-studio-create-account')?.textContent).toContain('甲号')
    await act(async () => { buttonNamed(view.host, '甲号')?.click() })
    await act(async () => {
      (view.host.querySelector('[data-account-id="acct-b"]') as HTMLButtonElement).click()
    })
    await flush()
    expect(view.host.querySelector('[data-action="back-to-works"]')).toBeNull()
    expect(view.host.querySelector('[data-work-id="work-a"]')).toBeNull()
    expect(view.host.querySelector('[data-work-id="work-b"]')).toBeTruthy()
    expect(view.host.querySelector('[data-account-label]')?.textContent).toBeUndefined()
  })

  it('keeps add-account outside the menu and marks the current account as switchable', async () => {
    const accounts = [account('acct-a', '甲号', 1), account('acct-b', '乙号', 0)]
    const api = memoryApi([work('work-a', '甲的作品', 'acct-a')], {
      status: 'ready', loggedIn: true, reason: 'ok', accounts, accountId: 'acct-a',
    })
    const view = mount(<Studio t={translate} api={api} width={900} entries={mediaEntries} />)
    roots.push(view.root)
    await flush()
    const trigger = view.host.querySelector('[data-action="account-menu"]')
    expect(trigger?.textContent).toContain('切换账号')
    expect(trigger?.getAttribute('aria-label')).toContain('切换账号')
    const bar = view.host.querySelector('.dsh-matrix-studio-account-bar')
    expect(bar?.querySelector('[data-action="add-account"]')?.textContent).toContain('添加账号')
    await act(async () => { (trigger as HTMLButtonElement).click() })
    const menu = view.host.querySelector('.dsh-matrix-studio-account-menu')
    expect(menu?.querySelector('[data-action="add-account"]')).toBeNull()
    expect(menu?.textContent).not.toContain('添加账号')
    expect(menu?.querySelector('[data-account-id="acct-b"]')).toBeTruthy()
  })

  it('offers add-account when the roster is empty and hides the switcher on Xiaohongshu', async () => {
    const api = memoryApi([], { status: 'unconfigured', loggedIn: false, reason: 'unconfigured', accounts: [] })
    const view = mount(<Studio t={translate} api={api} width={900} entries={mediaEntries} />)
    roots.push(view.root)
    await flush()
    expect(view.host.querySelector('[data-account-switch]')).toBeNull()
    expect(buttonNamed(view.host, '添加账号')).toBeTruthy()
    expect(view.host.textContent).toContain('先添加一个公众号')
    await act(async () => { buttonNamed(view.host, '小红书')?.click() })
    await flush()
    expect(view.host.querySelector('[data-account-switch]')).toBeNull()
    expect(buttonNamed(view.host, '添加账号')).toBeUndefined()
  })

  it('lists the works of an upgraded single account', async () => {
    const accounts = [account('legacy', '公众号', 1)]
    const api = memoryApi(
      [work('legacy-work', '升级前的作品', 'legacy')],
      { status: 'ready', loggedIn: true, reason: 'ok', accounts, accountId: 'legacy', appIdMask: '••••abcd', secretMask: '••••cdef' },
    )
    const view = mount(<Studio t={translate} api={api} width={900} entries={mediaEntries} />)
    roots.push(view.root)
    await flush()
    expect(view.host.querySelector('[data-work-id="legacy-work"]')?.textContent).toContain('升级前的作品')
    expect(view.host.querySelector('[data-account-switch]')?.textContent).toContain('公众号')
    expect(view.host.querySelector('[data-account-switch]')?.textContent).toContain('••••abcd')
  })

  it('falls back when the stored account is gone and names an empty account', async () => {
    writeStudioView({
      space: { domain: 'media', channel: 'wx', page: 'create' },
      openDomains: ['media'],
      openChannels: ['wx'],
      lastPage: {},
      canvasOpen: false,
      wxAccountId: 'missing-id',
    })
    const api = memoryApi([work('work-b', '乙的作品', 'acct-b')], async () => ({
      status: 'ready', loggedIn: true, accounts: [account('acct-a', '甲号', 0), account('acct-b', '乙号', 1)], accountId: 'acct-a',
    }))
    const view = mount(<Studio t={translate} api={api} width={900} entries={mediaEntries} />)
    roots.push(view.root)
    await flush()
    expect(view.host.querySelector('[data-account-switch]')?.textContent).toContain('甲号')
    expect(view.host.textContent).toContain('这个账号还没有作品')
    expect(view.host.querySelector('[data-work-id="work-b"]')).toBeNull()
  })

  it('keeps the canvas when the same account is chosen again', async () => {
    const accounts = [account('acct-a', '甲号', 1)]
    const api = memoryApi(
      [work('work-a', '甲的作品', 'acct-a')],
      { status: 'ready', loggedIn: true, accounts, accountId: 'acct-a' },
    )
    const view = mount(<Studio t={translate} api={api} width={900} entries={mediaEntries} />)
    roots.push(view.root)
    await flush()
    await act(async () => { (view.host.querySelector('[data-work-id="work-a"]') as HTMLButtonElement).click() })
    await act(async () => { buttonNamed(view.host, '甲号')?.click() })
    await act(async () => { (view.host.querySelector('[data-account-id="acct-a"]') as HTMLButtonElement).click() })
    expect(view.host.querySelector('[data-action="back-to-works"]')).toBeTruthy()
  })

  it('saves the account and the mini program separately and follows the switched account', async () => {
    const board = {
      begin: '2026-11-24',
      end: '2026-11-30',
      official: {
        status: 'ok' as const, newUser: 1, cancelUser: 0, cumulateUser: 2,
        articles: [], draftCount: 0, draftIds: [],
      },
      mini: {
        status: 'ok' as const, sessionCount: 1, visitPv: 2, visitUv: 1, visitUvNew: 0,
        stayTimeUv: 0, stayTimeSession: 0, visitDepth: 0, pages: [],
      },
    }
    const accounts = [account('acct-a', '甲号', 0), account('acct-b', '乙号', 0)]
    const api = memoryApi([], (method, input) => {
      const body = input.length > 0 ? JSON.parse(input) as { accountId?: string } : {}
      const id = body.accountId === 'acct-b' ? 'acct-b' : 'acct-a'
      if (method === 'board') return { status: 'ok', board }
      return {
        status: 'ready',
        loggedIn: true,
        accounts,
        accountId: id,
        draftAuthor: id === 'acct-b' ? '乙作者' : '甲作者',
      }
    })
    const view = mount(<Studio t={translate} api={api} width={900} entries={mediaEntries} />)
    roots.push(view.root)
    await flush()
    await act(async () => { buttonNamed(view.host, '甲号')?.click() })
    await act(async () => { (view.host.querySelector('[data-account-id="acct-b"]') as HTMLButtonElement).click() })
    await flush()
    await act(async () => { buttonNamed(view.host, '配置')?.click() })
    await flush()
    expect((view.host.querySelector('input[aria-label="作者"]') as HTMLInputElement).value).toBe('乙作者')
    await act(async () => { buttonNamed(view.host, '保存账号')?.click() })
    await act(async () => { buttonNamed(view.host, '保存小程序')?.click() })
    await flush()
    const update = api.calls.find(call => call.includes('"op":"update"'))
    const mini = api.calls.find(call => call.includes('"op":"save-mini"'))
    expect(update).toContain('acct-b')
    expect(update).not.toContain('mpAppId')
    expect(mini).toContain('acct-b')
    expect(mini).not.toContain('author')
    await act(async () => { buttonNamed(view.host, '数据看板')?.click() })
    await flush()
    expect(view.host.querySelector('[data-account-label]')?.textContent).toContain('乙号')
    expect(api.calls.some(call => call.startsWith('wx:board:') && call.includes('acct-b'))).toBe(true)
  })

  it('waits for the roster before creating, so 新作品 never lands without an account', async () => {
    const accounts = [account('acct-a', '甲号', 0)]
    let release: ((value: AdapterOutcome) => void) | undefined
    const roster = new Promise<AdapterOutcome>(resolve => { release = resolve })
    const api = memoryApi([], () => roster)
    const view = mount(<Studio t={translate} api={api} width={900} entries={mediaEntries} />)
    roots.push(view.root)
    await flush()
    const button = buttonNamed(view.host, '新作品')
    expect(button).toBeTruthy()
    await act(async () => { button?.click() })
    // The roster is still loading: no work is written and the button says so.
    expect(api.creates).toEqual([])
    expect(buttonNamed(view.host, '正在新建…')).toBeTruthy()
    release?.({ status: 'ready', loggedIn: true, reason: 'ok', accounts, accountId: 'acct-a' })
    await flush()
    expect(api.creates).toEqual([{ channel: 'wx', accountId: 'acct-a' }])
    expect(view.host.querySelector('[data-action="back-to-works"]')).toBeTruthy()
  })

  it('opens the add-account dialog instead of writing a work when the roster is empty', async () => {
    const api = memoryApi([], { status: 'unconfigured', loggedIn: false, reason: 'unconfigured', accounts: [] })
    const view = mount(<Studio t={translate} api={api} width={900} entries={mediaEntries} />)
    roots.push(view.root)
    await flush()
    await act(async () => { buttonNamed(view.host, '添加账号')?.click() })
    await flush()
    expect(api.creates).toEqual([])
    expect(view.host.textContent).toContain('AppID')
  })
})
