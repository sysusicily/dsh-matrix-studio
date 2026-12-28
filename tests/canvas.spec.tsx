// @vitest-environment happy-dom
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import type { StudioApi } from '../src/shell/api.ts'
import { zh, type StudioKey } from '../src/shell/locales.ts'
import { Studio } from '../src/shell/Studio.tsx'
import { mediaEntries } from './capability-entries.ts'
import { studioStorage, writeStudioView } from '../src/shell/view-state.ts'
import { createBlock, newWork, withArticleContent, withWxType, type Work } from '../src/shared/work.ts'

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

function translate(key: StudioKey, params?: Record<string, unknown>): string {
  let text: string = zh[key]
  if (params !== undefined) {
    for (const [name, value] of Object.entries(params)) text = text.replaceAll(`{${name}}`, String(value))
  }
  return text
}

function makeApi(initial: Work[]): StudioApi & { savedHtmls: string[] } {
  let works = initial.map(w => structuredClone(w))
  const savedHtmls: string[] = []
  return {
    savedHtmls,
    async listWorks() { return { works: works.map(w => structuredClone(w)), errors: [] } },
    async saveWxArticle(workId, patch) {
      if (patch.articleHtml) savedHtmls.push(patch.articleHtml)
      works = works.map(w => w.id === workId ? withArticleContent(w, patch) : w)
      return structuredClone(works.find(w => w.id === workId)!)
    },
    async ensureSession(id) { return structuredClone(works.find(w => w.id === id)!) },
    async callAdapter() { return { status: 'ready', loggedIn: true, accounts: [] } },
    async createWork() { throw new Error('unused') },
    async deleteWork() { /* unused */ },
    async renameWork(id, title) { return { ...works.find(w => w.id === id)!, title } },
    async copyWork(id) { return works.find(w => w.id === id)! },
    async listVersions() { return [] },
    async listMaterials() { return [] },
    async cachedToolStatus() { return undefined },
    async toolStatus() { return { checkedAt: '', tools: [] } },
    async resolveLink() { return { unsupported: true } },
    async acceptPatch() { return { status: 'stale' as const } },
    async completeTurn() { return { prose: '', patches: [] } },
  } as unknown as StudioApi & { savedHtmls: string[] }
}

describe('WeChat Article Creation Canvas', () => {
  const roots: Root[] = []
  beforeEach(() => { studioStorage().clear() })
  afterEach(() => {
    while (roots.length > 0) act(() => { roots.pop()?.unmount() })
    document.body.innerHTML = ''
  })

  it('opens a legacy block-based wx work in Article Studio as WeChat-compatible HTML and switches templates', async () => {
    const legacy = withWxType(newWork('wx', 'wx1', '给家里挑洗碗机'), 'article')
    legacy.sessionId = 'session-wx'
    legacy.blocks = [
      createBlock('title', 'title', '给家里挑洗碗机'),
      createBlock('p1', 'paragraph', '很多家庭买回去才发现嵌入宽度不够。'),
    ]
    writeStudioView({
      space: { domain: 'media', channel: 'wx', page: 'wx-article' },
      openDomains: ['media'],
      openChannels: ['wx'],
      lastPage: { wx: 'wx-article' },
      canvasOpen: true,
      selectedId: 'wx1',
    })
    const api = makeApi([legacy])
    const host = document.createElement('div')
    document.body.appendChild(host)
    const root = createRoot(host)
    roots.push(root)

    act(() => { root.render(<Studio t={translate} api={api} width={1200} entries={mediaEntries} />) })
    await act(async () => { await Promise.resolve() })
    await act(async () => { await Promise.resolve() })

    const editor = host.querySelector('[data-wx-article-editor]')
    expect(editor).toBeTruthy()
    expect(editor?.textContent).toContain('嵌入宽度不够')

    const warmBtn = host.querySelector('[data-article-template="warm-paper"]') as HTMLButtonElement
    await act(async () => { warmBtn.click() })
    await act(async () => { await Promise.resolve() })

    expect(api.savedHtmls[api.savedHtmls.length - 1]).toContain('#3A3126')
    expect(api.savedHtmls[api.savedHtmls.length - 1]).not.toContain('class=')
  })

  it('mounts the host native renderChat slot when provided', async () => {
    const art = withArticleContent(withWxType(newWork('wx', 'wx2', '测试文章'), 'article'), {
      title: '测试文章',
      articleHtml: '<p>正文内容。</p>',
    })
    art.sessionId = 'session-native-1'
    writeStudioView({
      space: { domain: 'media', channel: 'wx', page: 'wx-article' },
      openDomains: ['media'],
      openChannels: ['wx'],
      lastPage: { wx: 'wx-article' },
      canvasOpen: true,
      selectedId: 'wx2',
    })
    const host = document.createElement('div')
    document.body.appendChild(host)
    const root = createRoot(host)
    roots.push(root)

    act(() => {
      root.render(
        <Studio
          t={translate}
          api={makeApi([art])}
          width={1200}
          entries={mediaEntries}
          renderChat={({ sessionId }) => <div data-native-chat={sessionId}>Host Chat</div>}
        />,
      )
    })
    await act(async () => { await Promise.resolve() })
    await act(async () => { await Promise.resolve() })

    expect(host.querySelector('[data-native-chat="session-native-1"]')).toBeTruthy()
  })
})
