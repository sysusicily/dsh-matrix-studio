// @vitest-environment happy-dom
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import type { StudioApi } from '../src/shell/api.ts'
import { zh, type StudioKey } from '../src/shell/locales.ts'
import { Studio } from '../src/shell/Studio.tsx'
import { mediaEntries } from './capability-entries.ts'
import { studioStorage } from '../src/shell/view-state.ts'
import { defaultTietuSpec } from '../src/shared/tietu.ts'
import { newWork, withArticleContent, withTietu, withWxType, type BriefInput, type Work } from '../src/shared/work.ts'

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

function translate(key: StudioKey, params?: Record<string, unknown>): string {
  let text: string = zh[key]
  if (params !== undefined) {
    for (const [name, value] of Object.entries(params)) text = text.replaceAll(`{${name}}`, String(value))
  }
  return text
}

function makeApi(initial: Work[]) {
  let works = [...initial]
  const createdBriefs: BriefInput[] = []
  const api = {
    createdBriefs,
    async listWorks() { return { works: [...works], errors: [] } },
    async createWork(channel) {
      const w = newWork(channel, `w-${works.length + 1}`, '')
      works = [w, ...works]
      return w
    },
    async createWxWork(wxType, title, _acct, _sess, opts) {
      if (opts?.brief) createdBriefs.push(opts.brief)
      let w = withWxType(newWork('wx', `wx-${works.length + 1}`, title), wxType)
      w = wxType === 'tietu'
        ? withTietu(w, defaultTietuSpec(title))
        : withArticleContent(w, { title, articleHtml: `<p>${title}</p>`, articleThemeId: opts?.themeId ?? 'editorial-sage' })
      works = [w, ...works]
      return w
    },
    async saveWxArticle(workId, patch) {
      works = works.map(w => w.id === workId ? withArticleContent(w, patch) : w)
      return works.find(w => w.id === workId)!
    },
    async ensureSession(id) { return works.find(w => w.id === id)! },
    async callAdapter() { return { status: 'ready', loggedIn: false, accounts: [] } },
    async deleteWork(id) { works = works.filter(w => w.id !== id) },
    async renameWork(id, title) {
      works = works.map(w => w.id === id ? { ...w, title } : w)
      return works.find(w => w.id === id)!
    },
    async copyWork(id) { return works.find(w => w.id === id)! },
    async listVersions() { return [] },
    async listMaterials() { return [] },
    async cachedToolStatus() { return undefined },
    async toolStatus() { return { checkedAt: '', tools: [] } },
    async resolveLink() { return { unsupported: true } },
    async acceptPatch() { return { status: 'stale' as const } },
    async completeTurn() { return { prose: '', patches: [] } },
  } as unknown as StudioApi & { createdBriefs: BriefInput[] }
  return api
}

describe('WeChat Quick-Create brief & offline creation integration', () => {
  const roots: Root[] = []
  beforeEach(() => { studioStorage().clear() })
  afterEach(() => {
    while (roots.length > 0) act(() => { roots.pop()?.unmount() })
    document.body.innerHTML = ''
  })

  it('creates an article with topic brief offline even when no WeChat account is bound', async () => {
    const api = makeApi([])
    const host = document.createElement('div')
    document.body.appendChild(host)
    const root = createRoot(host)
    roots.push(root)

    act(() => { root.render(<Studio t={translate} api={api} width={1200} entries={mediaEntries} />) })
    await act(async () => { await Promise.resolve() })

    const newBtn = host.querySelector('[data-action="wx-new-work"]') as HTMLButtonElement
    expect(newBtn).toBeTruthy()
    await act(async () => { newBtn.click() })
    expect(host.querySelector('[data-wx-new-modal="open"]')).toBeTruthy()

    const topicInput = host.querySelector('#wx-new-topic') as HTMLInputElement
    await act(async () => {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')?.set
      setter?.call(topicInput, '自动化写公众号实战指南')
      topicInput.dispatchEvent(new Event('input', { bubbles: true }))
    })
    const form = host.querySelector('[data-wx-new-modal="open"] form') as HTMLFormElement
    await act(async () => { form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })) })
    await act(async () => { await Promise.resolve() })

    expect(api.createdBriefs[0]?.topic).toBe('自动化写公众号实战指南')
    expect(host.querySelector('[data-wx-studio="article"]')).toBeTruthy()
  })
})
