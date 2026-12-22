// @vitest-environment happy-dom
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { StudioApi } from '../src/shell/api.ts'
import { zh, type StudioKey } from '../src/shell/locales.ts'
import { Studio } from '../src/shell/Studio.tsx'
import { mediaEntries } from './capability-entries.ts'
import { studioStorage, writeStudioView } from '../src/shell/view-state.ts'
import type { AdapterOutcome } from '../src/shared/adapter.ts'
import { acceptPatch } from '../src/shared/patch.ts'
import { createBlock, createPatch, newWork, withEvidence, type Work } from '../src/shared/work.ts'

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

const TOKEN = 'TOKHIGH'

function translate(key: StudioKey, params?: Record<string, unknown>): string {
  let text: string = zh[key]
  if (params !== undefined) {
    for (const [name, value] of Object.entries(params)) text = text.replaceAll(`{${name}}`, String(value))
  }
  return text
}

function xhsWork(): Work {
  const work = newWork('xhs', 'xhs1', '先量水槽')
  work.sessionId = 'session-xhs'
  work.blocks = [
    createBlock('title', 'title', '先量水槽，再谈除菌'),
    createBlock('p1', 'paragraph', '洗碗机难用，常常是尺寸和碗型没对上。'),
  ]
  return work
}

function memoryApi(
  initial: Work[],
  callAdapter: StudioApi['callAdapter'],
): StudioApi & { works: Work[] } {
  const works = initial.map(work => structuredClone(work))
  const api = {
    works,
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
      return { prose: '', patches: [createPatch('p1', 1, '先看水槽。')] }
    },
    callAdapter,
  } satisfies Partial<StudioApi> & { works: Work[] }
  return api as unknown as StudioApi & { works: Work[] }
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

function xhsPage(host: ParentNode, name: string): HTMLButtonElement | undefined {
  const node = host.querySelector('[data-node="xhs"]')
  return [...(node?.querySelectorAll('button') ?? [])].find(button => button.textContent?.trim() === name)
}

async function openXiaohongshu(host: ParentNode, page?: string): Promise<void> {
  await click(buttonNamed(host, '小红书'))
  if (page !== undefined) await click(xhsPage(host, page))
}

function loggedIn(nickname = '阿梨'): AdapterOutcome {
  return { status: 'logged-in', loggedIn: true, nickname }
}

describe('xiaohongshu channel pages', () => {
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
    vi.useRealTimers()
    for (const root of roots) act(() => { root.unmount() })
    roots.length = 0
    document.body.innerHTML = ''
    studioStorage().clear()
  })

  it('shows install, login, nickname, and a QR that is not written onto the work', async () => {
    vi.useFakeTimers()
    let phase: 'out' | 'qr' | 'in' = 'out'
    const api = memoryApi([], async (_channel, method) => {
      if (method === 'installStatus') return { status: 'installed', installed: true }
      if (method === 'startLogin') {
        phase = 'qr'
        return { status: 'qr', qrImage: 'data:image/png;base64,AAAA' }
      }
      if (method === 'loginStatus') return phase === 'qr' ? loggedIn() : { status: 'logged-out', loggedIn: false }
      return { status: 'failed', failure: 'failed' }
    })
    const view = mount(<Studio t={translate} api={api} width={900} entries={mediaEntries} />)
    roots.push(view.root)
    await flush()
    await openXiaohongshu(view.host, '配置')
    await flush()
    const config = view.host.querySelector('[data-page="config"]')
    expect(config?.getAttribute('data-installed')).toBe('true')
    expect(config?.getAttribute('data-logged-in')).toBe('false')
    expect(config?.textContent).toContain('未登录')
    expect(buttonNamed(view.host, '扫码登录')).toBeTruthy()
    await click(buttonNamed(view.host, '扫码登录'))
    await flush()
    expect(view.host.querySelector('[data-qr="shown"]')?.getAttribute('src')).toContain('data:image/png')
    await act(async () => { await vi.advanceTimersByTimeAsync(2_000) })
    await flush()
    expect(view.host.querySelector('[data-nickname="阿梨"]')?.textContent).toContain('阿梨')
    expect(view.host.textContent).not.toContain(TOKEN)
    expect(api.works).toEqual([])
  })

  it('explains a missing runtime when install fails', async () => {
    const api = memoryApi([], async (_channel, method) => {
      if (method === 'installStatus' || method === 'install') {
        return { status: 'not-installed', installed: false, failure: 'not-installed', runtime: 'Python' }
      }
      if (method === 'loginStatus') return { status: 'logged-out', loggedIn: false }
      return { status: 'failed', failure: 'failed' }
    })
    const view = mount(<Studio t={translate} api={api} width={900} entries={mediaEntries} />)
    roots.push(view.root)
    await flush()
    await openXiaohongshu(view.host, '配置')
    await flush()
    await click(buttonNamed(view.host, '安装'))
    await flush()
    expect(view.host.textContent).toContain('缺少Python')
  })

  it('logs out from config', async () => {
    let signedIn = true
    const api = memoryApi([], async (_channel, method) => {
      if (method === 'installStatus') return { status: 'installed', installed: true }
      if (method === 'logout') {
        signedIn = false
        return { status: 'logged-out', loggedIn: false }
      }
      if (method === 'loginStatus') {
        return signedIn ? loggedIn() : { status: 'logged-out', loggedIn: false }
      }
      return { status: 'failed', failure: 'failed' }
    })
    const view = mount(<Studio t={translate} api={api} width={900} entries={mediaEntries} />)
    roots.push(view.root)
    await flush()
    await openXiaohongshu(view.host, '配置')
    await flush()
    expect(view.host.querySelector('[data-nickname="阿梨"]')).toBeTruthy()
    await click(buttonNamed(view.host, '退出'))
    await flush()
    expect(view.host.querySelector('[data-logged-in="false"]')).toBeTruthy()
  })

  it('requires a second confirmation and does not retry an unconfirmed submit', async () => {
    const calls: string[] = []
    const work = xhsWork()
    const api = memoryApi([work], async (_channel, method, input = '') => {
      if (method === 'loginStatus') return loggedIn()
      if (method === 'installStatus') return { status: 'installed', installed: true }
      if (method === 'deliver') {
        calls.push(input)
        const request = JSON.parse(input) as { phase: string }
        const current = api.works[0]
        if (request.phase === 'fill') {
          const next = { ...structuredClone(current), status: '待确认' as const }
          api.works[0] = next
          return { status: 'ready', publish: 'ready', nickname: '阿梨', title: '先量水槽，再谈除菌', body: '洗碗机难用，常常是尺寸和碗型没对上。', work: structuredClone(next) }
        }
        const next = { ...structuredClone(current), status: '待复核' as const }
        api.works[0] = next
        return { status: 'submitted_unconfirmed', publish: 'submitted_unconfirmed', work: structuredClone(next) }
      }
      return { status: 'failed', failure: 'failed' }
    })
    const view = mount(<Studio t={translate} api={api} width={900} entries={mediaEntries} />)
    roots.push(view.root)
    await flush()
    await openXiaohongshu(view.host)
    await click(view.host.querySelector('[data-work-id="xhs1"]') as HTMLButtonElement)
    await click(buttonNamed(view.host, '交付'))
    await flush()
    expect(view.host.querySelector('[data-status="待确认"]')).toBeTruthy()
    expect(view.host.querySelector('[data-publish="ready"]')).toBeTruthy()
    expect(view.host.querySelector('[data-publish-account]')?.textContent).toContain('阿梨')
    expect(view.host.querySelector('[data-publish-title]')?.textContent).toContain('先量水槽')
    expect(view.host.querySelector('[data-publish-body]')?.textContent).toContain('尺寸和碗型')
    expect(api.works[0].status).toBe('待确认')
    await click(buttonNamed(view.host, '确认提交'))
    await flush()
    expect(api.works[0].status).toBe('待复核')
    expect(view.host.querySelector('[data-publish="review"]')?.textContent).toContain('不会自动重试')
    expect(calls).toHaveLength(2)
    expect(calls[0]).toContain('"phase":"fill"')
    expect(calls[1]).toContain('"phase":"submit"')
  })

  it('keeps deliver closed while a patch is still unaccepted', async () => {
    const api = memoryApi([xhsWork()], async (_channel, method) => {
      if (method === 'loginStatus') return loggedIn()
      if (method === 'installStatus') return { status: 'installed', installed: true }
      return { status: 'failed', failure: 'failed' }
    })
    const view = mount(<Studio t={translate} api={api} width={900} entries={mediaEntries} />)
    roots.push(view.root)
    await flush()
    await openXiaohongshu(view.host)
    await click(view.host.querySelector('[data-work-id="xhs1"]') as HTMLButtonElement)
    const area = view.host.querySelector('textarea')
    await act(async () => {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value')?.set
      setter?.call(area, '这段再口语一点')
      area?.dispatchEvent(new Event('input', { bubbles: true }))
    })
    await click(buttonNamed(view.host, '调整这段'))
    await flush()
    const deliver = view.host.querySelector('[data-action="deliver"]') as HTMLButtonElement
    expect(deliver.disabled).toBe(true)
    expect(view.host.textContent).toContain('还有未接受的修改')
    expect(api.works[0].status).toBe('创作中')
  })
})
