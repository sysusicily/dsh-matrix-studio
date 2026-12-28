// @vitest-environment happy-dom
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import type { StudioApi } from '../src/shell/api.ts'
import { zh, type StudioKey } from '../src/shell/locales.ts'
import { Studio } from '../src/shell/Studio.tsx'
import { mediaEntries } from './capability-entries.ts'
import { studioStorage, writeStudioView } from '../src/shell/view-state.ts'

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

function translate(key: StudioKey, params?: Record<string, unknown>): string {
  let text: string = zh[key]
  if (params !== undefined) {
    for (const [name, value] of Object.entries(params)) text = text.replaceAll(`{${name}}`, String(value))
  }
  return text
}

function stubApi(): StudioApi {
  return {
    async listWorks() { return { works: [], errors: [] } },
    async createWork() { throw new Error('unused') },
    async ensureSession() { throw new Error('unused') },
    async addEvidence() { throw new Error('unused') },
    async saveBrief() { throw new Error('unused') },
    async adoptVersion() { throw new Error('unused') },
    async listVersions() { return [] },
    async restoreVersion() { throw new Error('unused') },
    async getVersion() { throw new Error('unused') },
    async copyWork() { throw new Error('unused') },
    async cachedToolStatus() { return undefined },
    async addMaterial() { throw new Error('unused') },
    async removeMaterial() { throw new Error('unused') },
    async listMaterials() { return [] },
    async resolveLink() { return { unsupported: true } },
    async toolStatus() { return { checkedAt: '', tools: [] } },
    async renameWork() { throw new Error('unused') },
    async deleteWork() { /* unused */ },
    async acceptPatch() { return { status: 'stale' } },
    async completeTurn() { return { prose: '', patches: [] } },
    async callAdapter() { return { status: 'ready', loggedIn: true, accounts: [] } },
    rebindDocSession: async () => { throw new Error('unused') },
    getDocAsset: async () => { throw new Error('unused') },
    listDocFormats: async () => [],
    createDocWork: async () => { throw new Error('unused') },
    fetchDocHtml: async () => ({ html: '', title: '' }),
    importDocWork: async () => { throw new Error('unused') },
    readDoc: async () => { throw new Error('unused') },
    saveDocBlocks: async () => { throw new Error('unused') },
    saveDocStructure: async () => { throw new Error('unused') },
    prepareDocTurn: async () => ({ requestId: '', expiresAt: '' }),
    cancelDocTurn: async () => true,
    importDocImage: async () => { throw new Error('unused') },
    getDocThumbnail: async () => '',
    prepareDocImages: async () => [],
    applyDocPatch: async () => { throw new Error('unused') },
    adoptDoc: async () => { throw new Error('unused') },
    writeDocBodies: async () => { throw new Error('unused') },
    listDocVersions: async () => [],
    getDocVersion: async () => { throw new Error('unused') },
    restoreDocVersion: async () => { throw new Error('unused') },
    exportDoc: async () => ({ filename: '', html: '' }),
  }
}

describe('xiaohongshu single-level placeholder', () => {
  const roots: Root[] = []
  beforeEach(() => { studioStorage().clear() })
  afterEach(() => {
    while (roots.length > 0) act(() => { roots.pop()?.unmount() })
    document.body.innerHTML = ''
  })

  it('shows Xiaohongshu as a single placeholder directory with no child pages', async () => {
    const host = document.createElement('div')
    document.body.appendChild(host)
    const root = createRoot(host)
    roots.push(root)
    act(() => { root.render(<Studio t={translate} api={stubApi()} width={1100} entries={mediaEntries} />) })
    await act(async () => { await Promise.resolve() })

    const xhsNode = host.querySelector('[data-node="xhs"]')
    expect(xhsNode).toBeTruthy()
    expect(xhsNode?.getAttribute('data-placeholder')).toBe('true')
    expect(xhsNode?.querySelectorAll('[data-page-tab]').length).toBe(0)

    const xhsBtn = host.querySelector('[data-channel="xhs"]') as HTMLButtonElement
    await act(async () => { xhsBtn.click() })
    expect(host.querySelector('[data-xhs-placeholder="true"]')).toBeTruthy()
    expect(host.textContent).toContain('即将上线')
  })

  it('migrates legacy persisted xhs sub-page directly to the placeholder view', async () => {
    writeStudioView({
      space: { domain: 'media', channel: 'xhs', page: 'config' },
      openDomains: ['media'],
      openChannels: ['xhs'],
      lastPage: { xhs: 'config' },
      canvasOpen: false,
    })
    const host = document.createElement('div')
    document.body.appendChild(host)
    const root = createRoot(host)
    roots.push(root)
    act(() => { root.render(<Studio t={translate} api={stubApi()} width={1100} entries={mediaEntries} />) })
    await act(async () => { await Promise.resolve() })

    expect(host.querySelector('[data-xhs-placeholder="true"]')).toBeTruthy()
  })
})
