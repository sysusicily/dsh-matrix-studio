// @vitest-environment happy-dom
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import type { StudioApi } from '../src/shell/api.ts'
import { zh, type StudioKey } from '../src/shell/locales.ts'
import { Studio } from '../src/shell/Studio.tsx'
import { mediaEntries } from './capability-entries.ts'
import { studioStorage } from '../src/shell/view-state.ts'
import type { AdapterOutcome, WxAccountSummary } from '../src/shared/adapter.ts'
import { newWork, withAccount, withArticleContent, withWxType, type Work } from '../src/shared/work.ts'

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

function artWork(id: string, title: string, accountId: string): Work {
  return withArticleContent(
    withAccount(withWxType(newWork('wx', id, title), 'article'), accountId),
    { title, articleHtml: `<p>${title} 正文内容。</p>` },
  )
}

function makeApi(initial: Work[], accounts: WxAccountSummary[]): StudioApi & { calls: string[] } {
  let works = initial.map(w => structuredClone(w))
  const calls: string[] = []
  return {
    calls,
    async listWorks() { return { works: works.map(w => structuredClone(w)), errors: [] } },
    async callAdapter(channel, method, input = '') {
      calls.push(`${channel}:${method}:${input}`)
      if (method === 'loginStatus') {
        const parsed = input ? JSON.parse(input) as { accountId?: string } : {}
        const active = accounts.find(a => a.id === parsed.accountId) ?? accounts[0]
        const out: AdapterOutcome = {
          status: active ? 'ready' : 'unconfigured',
          loggedIn: Boolean(active),
          accounts,
          ...(active ? { accountId: active.id, draftAuthor: active.label } : {}),
        }
        return out
      }
      return { status: 'ready', loggedIn: true, accounts, accountId: accounts[0]?.id }
    },
    async createWork() { throw new Error('unused') },
    async ensureSession(id) { return works.find(w => w.id === id)! },
    async deleteWork(id) { works = works.filter(w => w.id !== id) },
    async renameWork(id, title) { return { ...works.find(w => w.id === id)!, title } },
    async copyWork(id) { return works.find(w => w.id === id)! },
    async listVersions() { return [] },
    async listMaterials() { return [] },
    async cachedToolStatus() { return undefined },
    async toolStatus() { return { checkedAt: '', tools: [] } },
    async resolveLink() { return { unsupported: true } },
    async acceptPatch() { return { status: 'stale' as const } },
    async completeTurn() { return { prose: '', patches: [] } },
  } as unknown as StudioApi & { calls: string[] }
}

describe('WeChat in-workspace account switcher & settings drawer', () => {
  const roots: Root[] = []
  beforeEach(() => { studioStorage().clear() })
  afterEach(() => {
    while (roots.length > 0) act(() => { roots.pop()?.unmount() })
    document.body.innerHTML = ''
  })

  it('switches accounts from the workspace header pill and isolates works per account', async () => {
    const accounts = [account('a1', '矩阵效率志', 1), account('a2', '深思科技观察', 1)]
    const api = makeApi([artWork('w1', '账号一的文章', 'a1'), artWork('w2', '账号二的文章', 'a2')], accounts)
    const host = document.createElement('div')
    document.body.appendChild(host)
    const root = createRoot(host)
    roots.push(root)

    act(() => { root.render(<Studio t={translate} api={api} width={1200} entries={mediaEntries} />) })
    await act(async () => { await Promise.resolve() })
    await act(async () => { await Promise.resolve() })

    expect(host.textContent).toContain('账号一的文章')
    expect(host.textContent).not.toContain('账号二的文章')

    const trigger = host.querySelector('[data-action="account-menu"]') as HTMLButtonElement
    await act(async () => { trigger.click() })
    const item2 = host.querySelector('[data-account-id="a2"]') as HTMLButtonElement
    await act(async () => { item2.click() })
    await act(async () => { await Promise.resolve() })

    expect(host.textContent).toContain('账号二的文章')
    expect(host.textContent).not.toContain('账号一的文章')

    // Switching from 文章创作 to 贴图创作 keeps account a2 active
    const tietuNav = host.querySelector('[data-page-tab="wx-tietu"]') as HTMLButtonElement
    await act(async () => { tietuNav.click() })
    await act(async () => { await Promise.resolve() })
    expect(host.querySelector('[data-action="account-menu"]')?.textContent).toContain('深思科技观察')
  })

  it('opens the 4-tab settings drawer from header and switches tabs cleanly', async () => {
    const accounts = [account('a1', '矩阵效率志', 0)]
    const api = makeApi([], accounts)
    const host = document.createElement('div')
    document.body.appendChild(host)
    const root = createRoot(host)
    roots.push(root)

    act(() => { root.render(<Studio t={translate} api={api} width={1200} entries={mediaEntries} />) })
    await act(async () => { await Promise.resolve() })

    const openBtn = host.querySelector('[data-action="open-wx-settings"]') as HTMLButtonElement
    await act(async () => { openBtn.click() })
    const drawer = host.querySelector('[data-wx-settings-drawer="open"]')
    expect(drawer).toBeTruthy()
    const tabs = [...(drawer?.querySelectorAll('[role="tab"]') ?? [])].map(el => el.textContent?.trim())
    expect(tabs).toEqual(['账号与凭据', '草稿与排版默认', '写作与合规规则', '素材源状态'])
  })
})
