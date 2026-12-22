// @vitest-environment happy-dom
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import type { StudioApi } from '../src/shell/api.ts'
import { zh, type StudioKey } from '../src/shell/locales.ts'
import { Studio } from '../src/shell/Studio.tsx'
import { mediaEntries } from './capability-entries.ts'
import { studioStorage, writeStudioView } from '../src/shell/view-state.ts'
import { WX_CONFIG_KEY } from '../src/shell/wx-config-state.ts'
import type { AdapterOutcome } from '../src/shared/adapter.ts'
import { acceptPatch } from '../src/shared/patch.ts'
import { createBlock, createPatch, newWork, withEvidence, type Work } from '../src/shared/work.ts'

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

const APP_SECRET = '0123456789abcdef0123456789abcdef'

function translate(key: StudioKey, params?: Record<string, unknown>): string {
  let text: string = zh[key]
  if (params !== undefined) {
    for (const [name, value] of Object.entries(params)) text = text.replaceAll(`{${name}}`, String(value))
  }
  return text
}

function wxWork(): Work {
  const work = newWork('wx', 'wx1', '给家里挑洗碗机')
  work.sessionId = 'session-wx'
  work.blocks = [
    createBlock('title', 'title', '给家里挑洗碗机'),
    createBlock('p1', 'paragraph', '嵌入宽度不够。'),
  ]
  return work
}

function memoryApi(
  initial: Work[],
  callAdapter: StudioApi['callAdapter'],
): StudioApi & { works: Work[]; calls: string[] } {
  const works = initial.map(work => structuredClone(work))
  const calls: string[] = []
  const api = {
    works,
    calls,
    async listWorks() {
      return { works: works.map(work => structuredClone(work)), errors: [] }
    },
    async createWork(channel) {
      const work = newWork(channel, `made-${works.length + 1}`, '')
      work.sessionId = `session-${work.id}`
      works.push(work)
      return structuredClone(work)
    },
    async ensureSession(workId) {
      const found = works.find(work => work.id === workId)
      if (found === undefined) throw new Error('missing work')
      return structuredClone(found)
    },
    async addEvidence(workId, evidence) {
      const index = works.findIndex(work => work.id === workId)
      if (index < 0) throw new Error('missing work')
      const next = withEvidence(works[index], evidence)
      works[index] = next
      return structuredClone(next)
    },
    async renameWork(workId, title) {
      const index = works.findIndex(work => work.id === workId)
      if (index < 0) throw new Error('missing work')
      const next = { ...structuredClone(works[index]), title }
      works[index] = next
      return structuredClone(next)
    },
    async deleteWork() { /* unused */ },
    async acceptPatch(workId, patch) {
      const index = works.findIndex(work => work.id === workId)
      if (index < 0) throw new Error('missing work')
      const outcome = acceptPatch(works[index], patch)
      if (outcome.status === 'accepted') works[index] = outcome.work
      return outcome.status === 'accepted'
        ? { status: 'accepted' as const, work: structuredClone(outcome.work) }
        : outcome
    },
    async completeTurn() {
      return { prose: '', patches: [createPatch('p1', 1, '先看宽度。')] }
    },
    async callAdapter(channel, method, input = '') {
      calls.push(`${channel}:${method}:${input}`)
      return callAdapter(channel, method, input)
    },
  } satisfies Partial<StudioApi> & { works: Work[]; calls: string[] }
  return api as unknown as StudioApi & { works: Work[]; calls: string[] }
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
  return [...host.querySelectorAll('button')].find(button => button.textContent?.trim() === name)
}

async function click(button: HTMLButtonElement | undefined): Promise<void> {
  await act(async () => {
    button?.click()
    await Promise.resolve()
  })
}

async function typeInto(input: HTMLInputElement | null, value: string): Promise<void> {
  await act(async () => {
    if (input === null) return
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')?.set
    setter?.call(input, value)
    input.dispatchEvent(new Event('input', { bubbles: true }))
  })
}

function readyProbe(): AdapterOutcome {
  return { status: 'ready', loggedIn: true, reason: 'ok', appIdMask: '••••abcd', secretMask: '••••cdef' }
}

describe('wechat channel pages', () => {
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

  it('asks for credentials when adding an account, not on an empty config page', async () => {
    let created = false
    const account = { id: 'acct-a', label: '品牌主号', appIdMask: '••••abcd', workCount: 0 }
    const api = memoryApi([], async (_channel, method, input = '') => {
      if (method === 'loginStatus') {
        if (!created) return { status: 'unconfigured', loggedIn: false, reason: 'unconfigured', accounts: [] }
        return {
          status: 'denied', loggedIn: false, reason: 'permission',
          appIdMask: '••••abcd', secretMask: '••••cdef', accounts: [account], accountId: account.id,
        }
      }
      if (method === 'startLogin') {
        expect(input).toContain(APP_SECRET)
        expect(input).toContain('"op":"create"')
        created = true
        return {
          status: 'denied', loggedIn: false, reason: 'permission',
          appIdMask: '••••abcd', secretMask: '••••cdef', accounts: [account], accountId: account.id,
        }
      }
      return { status: 'failed', failure: 'failed' }
    })
    const view = mount(<Studio t={translate} api={api} width={900} entries={mediaEntries} />)
    roots.push(view.root)
    await flush()
    await click(buttonNamed(view.host, '配置'))
    await flush()
    const config = view.host.querySelector('[data-page="config"]') as HTMLElement
    expect(config.dataset.roster).toBe('empty')
    expect(config.querySelector('[aria-label="AppID"]')).toBeNull()
    expect(config.querySelector('[aria-label="作者"]')).toBeNull()
    expect(config.textContent).toContain('还没有公众号')
    expect(config.textContent).not.toContain('还没有保存 AppID')
    expect(config.querySelector('[aria-label="小程序 AppID"]')).toBeTruthy()
    await click(config.querySelector('[data-action="add-account"]') as HTMLButtonElement)
    const dialog = view.host.querySelector('[data-dialog="add-account"]') as HTMLElement
    await typeInto(dialog.querySelector('[aria-label="名称"]'), '品牌主号')
    await typeInto(dialog.querySelector('[aria-label="AppID"]'), 'wx1234567890abcd')
    await typeInto(dialog.querySelector('[aria-label="AppSecret"]'), APP_SECRET)
    await click(dialog.querySelector('button[type="submit"]') as HTMLButtonElement)
    await flush()
    expect(view.host.querySelector('[data-secret-mask="••••cdef"]')?.textContent).toContain('只写')
    expect(view.host.querySelector('[data-probe="permission"]')?.textContent).toContain('不能写草稿')
    expect(view.host.textContent).not.toContain(APP_SECRET)
    expect(view.host.querySelector('[data-page="config"] [aria-label="AppSecret"]')).toBeNull()
    expect(api.works).toEqual([])
  })

  it('hides draft delivery when the probe failed', async () => {
    const api = memoryApi([wxWork()], async (_channel, method) => {
      if (method === 'loginStatus') {
        return { status: 'denied', loggedIn: false, reason: 'credentials', appIdMask: '••••abcd', secretMask: '••••cdef' }
      }
      return { status: 'failed', failure: 'failed' }
    })
    const view = mount(<Studio t={translate} api={api} width={900} entries={mediaEntries} />)
    roots.push(view.root)
    await flush()
    await click(buttonNamed(view.host, '公众号'))
    await click(view.host.querySelector('[data-work-id="wx1"]') as HTMLButtonElement)
    await flush()
    expect(view.host.querySelector('[data-action="write-draft"]')).toBeNull()
    expect(view.host.querySelector('[data-draft="closed"]')?.textContent).toContain('不能写入草稿箱')
    expect(api.calls.some(call => call.startsWith('wx:deliver'))).toBe(false)
  })

  it('asks for a cover before writing and sends the upload once a cover is chosen', async () => {
    const api = memoryApi([wxWork()], async (_channel, method, input = '') => {
      if (method === 'loginStatus') return readyProbe()
      if (method === 'deliver') {
        const next = { ...structuredClone(api.works[0]), status: '已交付' as const, receipt: { draftId: 'DRAFT1' } }
        api.works[0] = next
        expect(input).toContain('cover.jpg')
        expect(input).not.toContain(APP_SECRET)
        return { status: 'ready', reason: 'ok', work: structuredClone(next) }
      }
      return { status: 'failed', failure: 'failed' }
    })
    const view = mount(<Studio t={translate} api={api} width={900} entries={mediaEntries} />)
    roots.push(view.root)
    await flush()
    await click(buttonNamed(view.host, '公众号'))
    await click(view.host.querySelector('[data-work-id="wx1"]') as HTMLButtonElement)
    await flush()
    const write = view.host.querySelector('[data-action="write-draft"]') as HTMLButtonElement
    expect(write.disabled).toBe(false)
    await click(write)
    await flush()
    expect(view.host.querySelector('[data-draft="needs-cover"]')?.textContent).toContain('封面')
    expect(api.calls.some(call => call.startsWith('wx:deliver'))).toBe(false)
    const input = view.host.querySelector('[data-action="upload-cover"]') as HTMLInputElement
    const file = new File(['jpeg'], 'cover.jpg', { type: 'image/jpeg' })
    await act(async () => {
      Object.defineProperty(input, 'files', { configurable: true, value: { 0: file, length: 1, item: () => file } })
      input.dispatchEvent(new Event('change', { bubbles: true }))
      await Promise.resolve()
    })
    await flush()
    expect(view.host.querySelector('[data-cover="chosen"]')).toBeTruthy()
    await click(view.host.querySelector('[data-action="write-draft"]') as HTMLButtonElement)
    await flush()
    expect(api.calls.some(call => call.startsWith('wx:deliver'))).toBe(true)
    expect(api.works[0].status).toBe('已交付')
    expect(api.works[0].receipt).toEqual({ draftId: 'DRAFT1' })
    expect(view.host.querySelector('[data-draft="done"]')?.textContent).toContain('DRAFT1')
    expect(view.host.textContent).not.toContain(APP_SECRET)
  })

  it('keeps draft writing closed while a patch is unaccepted', async () => {
    const api = memoryApi([wxWork()], async (_channel, method) => {
      if (method === 'loginStatus') return readyProbe()
      return { status: 'failed', failure: 'failed' }
    })
    const view = mount(<Studio t={translate} api={api} width={900} entries={mediaEntries} />)
    roots.push(view.root)
    await flush()
    await click(buttonNamed(view.host, '公众号'))
    await click(view.host.querySelector('[data-work-id="wx1"]') as HTMLButtonElement)
    await flush()
    const area = view.host.querySelector('textarea')
    await act(async () => {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value')?.set
      setter?.call(area, '这段再短一点')
      area?.dispatchEvent(new Event('input', { bubbles: true }))
    })
    await click(buttonNamed(view.host, '调整这段'))
    await flush()
    const write = view.host.querySelector('[data-action="write-draft"]') as HTMLButtonElement
    expect(write.disabled).toBe(true)
    expect(view.host.textContent).toContain('还有未接受的修改')
    await click(write)
    expect(api.calls.some(call => call.startsWith('wx:deliver'))).toBe(false)
    expect(api.works[0].status).toBe('创作中')
    expect(api.works[0].blocks.find(block => block.id === 'p1')?.revision).toBe(1)
  })

  it('shows official-account figures and an empty mini program', async () => {
    const api = memoryApi([], async (_channel, method) => {
      if (method === 'loginStatus') return { status: 'unconfigured', loggedIn: false, reason: 'unconfigured' }
      if (method === 'board') {
        return {
          status: 'ok',
          board: {
            begin: '2026-11-24',
            end: '2026-11-30',
            official: {
              status: 'ok',
              newUser: 6,
              cancelUser: 1,
              cumulateUser: 15,
              articles: [{ title: '先量水槽', readUser: 10, readCount: 15, oriReadCount: 2, shareCount: 4, favCount: 1 }],
              draftCount: 1,
              draftIds: ['DRAFT1'],
            },
            mini: {
              status: 'unconfigured',
              reason: 'unconfigured',
              sessionCount: 0,
              visitPv: 0,
              visitUv: 0,
              visitUvNew: 0,
              stayTimeUv: 0,
              stayTimeSession: 0,
              visitDepth: 0,
              pages: [],
            },
          },
        }
      }
      return { status: 'failed', failure: 'failed' }
    })
    const view = mount(<Studio t={translate} api={api} width={900} entries={mediaEntries} />)
    roots.push(view.root)
    await flush()
    await click(buttonNamed(view.host, '数据看板'))
    await flush()
    expect(view.host.querySelector('[data-page="board"]')).toBeTruthy()
    expect(view.host.querySelector('[data-metric="new-user"]')?.textContent).toContain('6')
    expect(view.host.querySelector('[data-metric="net-user"]')?.textContent).toContain('5')
    expect(view.host.querySelector('[data-article-title="先量水槽"]')?.textContent).toContain('15')
    expect(view.host.querySelector('[data-board="mini"]')?.textContent).toContain('还没有保存小程序')
    expect(view.host.textContent).not.toContain('付费')
  })

  it('reloads the saved official-account config after a refresh and after leaving the page', async () => {
    const waiting: Array<() => void> = []
    let mode: 'empty' | 'saved' | 'hold' = 'empty'
    const savedOutcome: AdapterOutcome = {
      status: 'denied',
      loggedIn: false,
      reason: 'credentials',
      appIdMask: '••••abcd',
      secretMask: '••••cdef',
      draftAuthor: '水槽',
      draftSourceUrl: 'https://example.com/a',
      openComment: true,
      fansOnlyComment: true,
      mpAppIdMask: '••••90ab',
      mpSecretMask: '••••wxyz',
    }
    const roster = [{ id: 'acct-a', label: '公众号', appIdMask: '••••abcd', workCount: 0 }]
    const api = memoryApi([], async (_channel, method, input = '') => {
      if (method === 'startLogin') {
        const body = JSON.parse(input) as { op?: string }
        expect(input).not.toContain(APP_SECRET)
        if (body.op === 'save-mini') expect(input).toContain('mpsecret0123456789abcdef012345')
        if (body.op === 'update') expect(input).toContain('水槽')
        mode = 'saved'
        return { ...savedOutcome, accounts: roster, accountId: 'acct-a' }
      }
      if (method === 'loginStatus') {
        if (mode === 'hold') await new Promise<void>(resolve => { waiting.push(resolve) })
        return mode === 'empty'
          ? { status: 'ready' as const, loggedIn: true, reason: 'ok' as const, accounts: roster, accountId: 'acct-a' }
          : { ...savedOutcome, accounts: roster, accountId: 'acct-a' }
      }
      return { status: 'failed' as const, failure: 'failed' as const }
    })
    const first = mount(<Studio t={translate} api={api} width={900} entries={mediaEntries} />)
    roots.push(first.root)
    await flush()
    await click(buttonNamed(first.host, '配置'))
    await flush()
    await typeInto(first.host.querySelector('[aria-label="作者"]'), '水槽')
    await typeInto(first.host.querySelector('[aria-label="原文链接"]'), 'https://example.com/a')
    await click(first.host.querySelector('[aria-label="开启留言"]') as HTMLButtonElement)
    await click(first.host.querySelector('[aria-label="仅粉丝可留言"]') as HTMLButtonElement)
    await click(buttonNamed(first.host, '保存账号'))
    await typeInto(first.host.querySelector('[aria-label="小程序 AppID"]'), 'wxmp1234567890ab')
    await typeInto(first.host.querySelector('[aria-label="小程序 AppSecret"]'), 'mpsecret0123456789abcdef012345')
    await click(buttonNamed(first.host, '保存小程序'))
    await flush()
    expect(first.host.querySelector('[data-probe="credentials"]')?.textContent).toContain('密钥不正确')
    const stored = studioStorage().getItem(WX_CONFIG_KEY) ?? ''
    expect(stored).toContain('水槽')
    expect(stored).toContain('••••abcd')
    expect(stored).not.toContain('credentials')
    expect(stored).not.toContain(APP_SECRET)
    expect(stored).not.toContain('wx1234567890abcd')
    expect(stored).not.toContain('mpsecret0123456789abcdef012345')
    act(() => { first.root.unmount() })
    mode = 'hold'
    const again = mount(<Studio t={translate} api={api} width={900} entries={mediaEntries} />)
    roots.push(again.root)
    expect((again.host.querySelector('[aria-label="作者"]') as HTMLInputElement).value).toBe('水槽')
    expect((again.host.querySelector('[aria-label="原文链接"]') as HTMLInputElement).value).toBe('https://example.com/a')
    expect((again.host.querySelector('[aria-label="开启留言"]') as HTMLInputElement).checked).toBe(true)
    expect((again.host.querySelector('[aria-label="仅粉丝可留言"]') as HTMLInputElement).checked).toBe(true)
    expect(again.host.querySelector('[data-app-id-mask="••••abcd"]')).toBeTruthy()
    expect(again.host.querySelector('[data-mp-app-id-mask="••••90ab"]')).toBeTruthy()
    expect(again.host.querySelector('[data-probe="credentials"]')).toBeNull()
    expect(again.host.textContent).not.toContain('密钥不正确')
    expect(again.host.querySelector('[aria-label="AppSecret"]')).toBeNull()
    expect(again.host.textContent).not.toContain(APP_SECRET)
    await click(buttonNamed(again.host, '创作'))
    await click(buttonNamed(again.host, '配置'))
    expect((again.host.querySelector('[aria-label="作者"]') as HTMLInputElement).value).toBe('水槽')
    expect(again.host.querySelector('[data-secret-mask="••••cdef"]')).toBeTruthy()
    waiting.forEach(release => { release() })
    await flush()
    expect((again.host.querySelector('[aria-label="作者"]') as HTMLInputElement).value).toBe('水槽')
    expect(again.host.querySelector('[data-probe="credentials"]')?.textContent).toContain('密钥不正确')
    expect(studioStorage().getItem(WX_CONFIG_KEY) ?? '').not.toContain('credentials')
  })

  it('saves a changed draft field without the secret, and clears a saved pair', async () => {
    const saved = {
      status: 'denied' as const,
      loggedIn: false,
      reason: 'credentials' as const,
      appIdMask: '••••abcd',
      secretMask: '••••cdef',
      draftAuthor: '水槽',
      draftSourceUrl: 'https://example.com/a',
      openComment: true,
      fansOnlyComment: false,
      mpAppIdMask: '••••90ab',
      mpSecretMask: '••••wxyz',
    }
    const roster = [{ id: 'acct-a', label: '公众号', appIdMask: '••••abcd', workCount: 0 }]
    const api = memoryApi([], async (_channel, method, input = '') => {
      if (method === 'loginStatus') return { ...saved, accounts: roster, accountId: 'acct-a' }
      if (method === 'startLogin') {
        const body = JSON.parse(input) as { clearMp?: boolean; settings?: { author?: string } }
        if (body.clearMp === true) {
          return { ...saved, mpAppIdMask: undefined, mpSecretMask: undefined, accounts: roster, accountId: 'acct-a' }
        }
        return { ...saved, draftAuthor: body.settings?.author ?? saved.draftAuthor, accounts: roster, accountId: 'acct-a' }
      }
      return { status: 'failed', failure: 'failed' }
    })
    const view = mount(<Studio t={translate} api={api} width={900} entries={mediaEntries} />)
    roots.push(view.root)
    await flush()
    await click(buttonNamed(view.host, '配置'))
    await flush()
    await typeInto(view.host.querySelector('[aria-label="作者"]'), '厨房')
    await click(buttonNamed(view.host, '保存账号'))
    await flush()
    const patched = api.calls.filter(call => call.startsWith('wx:startLogin:')).at(-1) ?? ''
    expect(patched).toContain('厨房')
    expect(patched).toContain('"op":"update"')
    expect(patched).not.toContain(APP_SECRET)
    expect(patched).not.toContain('wx1234567890abcd')
    expect(patched).not.toContain('contentSourceUrl')
    expect((view.host.querySelector('[aria-label="作者"]') as HTMLInputElement).value).toBe('厨房')
    expect(view.host.querySelector('[data-app-id-mask="••••abcd"]')).toBeTruthy()
    expect(view.host.querySelector('[aria-label="AppID"]')).toBeNull()
    await click(view.host.querySelector('[data-action="replace-app-id"]') as HTMLButtonElement)
    await typeInto(view.host.querySelector('[aria-label="AppID"]'), 'wx1234567890abcd')
    await click(buttonNamed(view.host, '保存账号'))
    await flush()
    expect(view.host.querySelector('[data-probe="pair"]')?.textContent).toContain('成对填写')
    expect(api.calls.filter(call => call.startsWith('wx:startLogin:'))).toHaveLength(1)
    expect(view.host.querySelector('[data-mp-app-id-mask="••••90ab"]')).toBeTruthy()
    await click(view.host.querySelector('[data-action="clear-mini"]') as HTMLButtonElement)
    await click(buttonNamed(view.host, '保存小程序'))
    await flush()
    const mini = api.calls.filter(call => call.startsWith('wx:startLogin:')).at(-1) ?? ''
    expect(mini).toContain('clearMp')
    expect(mini).not.toContain('mpsecret')
    expect(view.host.querySelector('[data-mp-secret-mask]')).toBeNull()
  })

  it('does not show an IP whitelist banner on the config page', async () => {
    const roster = [{ id: 'acct-a', label: '品牌主号', appIdMask: '••••abcd', workCount: 0 }]
    const api = memoryApi([], async (_channel, method) => {
      if (method === 'loginStatus') {
        return {
          status: 'denied',
          loggedIn: false,
          reason: 'whitelist',
          appIdMask: '••••abcd',
          secretMask: '••••cdef',
          accounts: roster,
          accountId: 'acct-a',
        }
      }
      return { status: 'failed', failure: 'failed' }
    })
    const view = mount(<Studio t={translate} api={api} width={900} entries={mediaEntries} />)
    roots.push(view.root)
    await flush()
    await click(buttonNamed(view.host, '配置'))
    await flush()
    const config = view.host.querySelector('[data-page="config"]')
    expect(config?.querySelector('.dsh-matrix-studio-banner')).toBeNull()
    expect(config?.textContent).not.toContain('请到公众平台检查 IP 白名单')
    expect(config?.querySelector('[data-app-id-mask="••••abcd"]')).toBeTruthy()
  })
})
