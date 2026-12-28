// @vitest-environment happy-dom
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import type { StudioApi } from '../src/shell/api.ts'
import { zh, type StudioKey } from '../src/shell/locales.ts'
import { Studio } from '../src/shell/Studio.tsx'
import { studioStorage, writeStudioView } from '../src/shell/view-state.ts'
import { capabilityEntries, mediaEntries } from './capability-entries.ts'
import { newWork, withAccount, withArticleContent, withWxType, type Work } from '../src/shared/work.ts'

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

function translate(key: StudioKey, params?: Record<string, unknown>): string {
  let text: string = zh[key]
  if (params !== undefined) {
    for (const [name, value] of Object.entries(params)) text = text.replaceAll(`{${name}}`, String(value))
  }
  return text
}

function makeApi(initial: Work[] = []): StudioApi {
  let works = initial.map(w => structuredClone(w))
  return {
    async listWorks() { return { works: works.map(w => structuredClone(w)), errors: [] } },
    async createWork(channel, accountId) {
      const w = newWork(channel, `made-${works.length + 1}`, '')
      const saved = accountId ? withAccount(w, accountId) : w
      works = [saved, ...works]
      return saved
    },
    async ensureSession(id) { return works.find(w => w.id === id)! },
    async addEvidence(id) { return works.find(w => w.id === id)! },
    async saveBrief(id) { return works.find(w => w.id === id)! },
    async adoptVersion(id) { return { work: works.find(w => w.id === id)!, version: { n: 1, createdAt: '', origin: 'turn', title: '', chars: 0 } } },
    async listVersions() { return [] },
    async restoreVersion(id) { return { work: works.find(w => w.id === id)!, version: { n: 1, createdAt: '', origin: 'restore', title: '', chars: 0 } } },
    async getVersion() { return { n: 1, createdAt: '', origin: 'turn', title: '', blocks: [] } },
    async copyWork(id) { return works.find(w => w.id === id)! },
    async cachedToolStatus() { return undefined },
    async addMaterial() { return { ok: false, failure: { code: 'failed' } } },
    async removeMaterial(id) { return works.find(w => w.id === id)! },
    async listMaterials() { return [] },
    async resolveLink() { return { unsupported: true } },
    async toolStatus() { return { checkedAt: '', tools: [] } },
    async renameWork(id, title) {
      works = works.map(w => w.id === id ? { ...w, title } : w)
      return works.find(w => w.id === id)!
    },
    async deleteWork(id) { works = works.filter(w => w.id !== id) },
    async acceptPatch() { return { status: 'stale' } },
    async completeTurn() { return { prose: '', patches: [] } },
    async callAdapter() { return { status: 'ready', loggedIn: true, accounts: [] } },
    rebindDocSession: async (id) => works.find(w => w.id === id)!,
    getDocAsset: async () => ({} as never),
    listDocFormats: async () => [],
    createDocWork: async () => ({} as never),
    fetchDocHtml: async () => ({ html: '', title: '' }),
    importDocWork: async () => ({} as never),
    readDoc: async () => ({} as never),
    saveDocBlocks: async () => ({} as never),
    saveDocStructure: async () => ({} as never),
    prepareDocTurn: async () => ({ requestId: '', expiresAt: '' }),
    cancelDocTurn: async () => true,
    importDocImage: async () => ({} as never),
    getDocThumbnail: async () => '',
    prepareDocImages: async () => [],
    applyDocPatch: async () => ({} as never),
    adoptDoc: async () => ({} as never),
    writeDocBodies: async () => ({} as never),
    listDocVersions: async () => [],
    getDocVersion: async () => ({} as never),
    restoreDocVersion: async () => ({} as never),
    exportDoc: async () => ({ filename: '', html: '' }),
  }
}

describe('studio shell (V2.1 navigation & workspace)', () => {
  const roots: Root[] = []
  beforeEach(() => { studioStorage().clear() })
  afterEach(() => {
    while (roots.length > 0) act(() => { roots.pop()?.unmount() })
    document.body.innerHTML = ''
  })

  it('opens with both office and media in the default build and lands on 工作台 / 创作', async () => {
    const host = document.createElement('div')
    document.body.appendChild(host)
    const root = createRoot(host)
    roots.push(root)
    act(() => { root.render(<Studio t={translate} api={makeApi()} width={1100} />) })
    await act(async () => { await Promise.resolve() })

    const topNodes = [...host.querySelectorAll('.dsh-matrix-studio-tree > li')].map(li => li.getAttribute('data-node'))
    expect(topNodes).toEqual(['office', 'media'])
    expect(host.querySelector('[data-path]')?.getAttribute('data-path')).toBe('工作台 / 创作')
  })

  it('lands on 自媒体 / 公众号 / 文章创作 when only media is enabled, with no outer config or board', async () => {
    const host = document.createElement('div')
    document.body.appendChild(host)
    const root = createRoot(host)
    roots.push(root)
    act(() => { root.render(<Studio t={translate} api={makeApi()} width={1100} entries={mediaEntries} />) })
    await act(async () => { await Promise.resolve() })

    expect(host.querySelector('[data-path]')?.getAttribute('data-path')).toBe('自媒体 / 公众号 / 文章创作')
    const wxPages = [...host.querySelectorAll('[data-node="wx"] [data-page-tab]')].map(b => b.getAttribute('data-page-tab'))
    expect(wxPages).toEqual(['wx-article', 'wx-tietu'])
    expect(host.querySelector('[data-page-tab="config"]')).toBeNull()
    expect(host.querySelector('[data-page-tab="board"]')).toBeNull()
    expect(host.querySelector('[data-node="xhs"]')?.getAttribute('data-placeholder')).toBe('true')
  })

  it('supports narrow layout, disabled domains, and returning from canvas to works library', async () => {
    const art = withArticleContent(withWxType(newWork('wx', 'w-1', '长文测试'), 'article'), {
      title: '长文测试',
      articleHtml: '<p>测试正文。</p>',
    })
    writeStudioView({
      space: { domain: 'media', channel: 'wx', page: 'wx-article' },
      openDomains: ['media'],
      openChannels: ['wx'],
      lastPage: { wx: 'wx-article' },
      canvasOpen: false,
    })

    const host = document.createElement('div')
    document.body.appendChild(host)
    const root = createRoot(host)
    roots.push(root)
    act(() => { root.render(<Studio t={translate} api={makeApi([art])} width={500} entries={capabilityEntries} />) })
    await act(async () => { await Promise.resolve() })

    expect(host.querySelector('[data-studio="shell"]')?.getAttribute('data-layout')).toBe('stack')

    // Click disabled stock domain -> shows coming soon
    const stockBtn = host.querySelector('[data-domain-node="stock"]') as HTMLButtonElement
    await act(async () => { stockBtn.click() })
    expect(host.querySelector('[data-domain-state="soon"]')).toBeTruthy()

    // Return to wx-article -> open work -> back to library
    const wxArtBtn = host.querySelector('[data-page-tab="wx-article"]') as HTMLButtonElement
    await act(async () => { wxArtBtn.click() })
    const openBtn = host.querySelector('[data-wx-work-id="w-1"] .go') as HTMLButtonElement
    await act(async () => { openBtn.click() })
    expect(host.querySelector('[data-wx-studio="article"]')).toBeTruthy()

    const backBtn = host.querySelector('[data-action="back-to-works"]') as HTMLButtonElement
    await act(async () => { backBtn.click() })
    expect(host.querySelector('[data-wx-library="article"]')).toBeTruthy()
  })

  it('shows only office when office-only table is passed', async () => {
    const officeOnly = { media: false, stock: false, office: true, commerce: false } as const
    const host = document.createElement('div')
    document.body.appendChild(host)
    const root = createRoot(host)
    roots.push(root)
    act(() => { root.render(<Studio t={translate} api={makeApi()} width={1100} entries={officeOnly} />) })
    await act(async () => { await Promise.resolve() })

    const topNodes = [...host.querySelectorAll('.dsh-matrix-studio-tree > li')].map(li => li.getAttribute('data-node'))
    expect(topNodes).toEqual(['office'])
  })
})
