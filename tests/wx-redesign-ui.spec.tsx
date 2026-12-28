// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { Studio } from '../src/shell/Studio.js'
import { studioStorage } from '../src/shell/view-state.js'
import { registerChat } from '../src/shell/doc-chat-bridge.js'
import { zh, type StudioKey } from '../src/shell/locales.js'
import type { StudioApi } from '../src/shell/api.js'
import { defaultTietuSpec } from '../src/shared/tietu.js'
import { newWork, withAccount, withArticleContent, withFidelity, withTietu, withWxType, type Work } from '../src/shared/work.js'

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

const t = (key: StudioKey, params?: Record<string, unknown>) => {
  let s = zh[key] ?? String(key)
  if (params) {
    for (const [k, v] of Object.entries(params)) s = s.replaceAll(`{${k}}`, String(v))
  }
  return s
}

let host: HTMLDivElement
let root: Root

beforeEach(() => {
  studioStorage().clear()
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
})

afterEach(async () => {
  await act(async () => { root.unmount() })
  host.remove()
})

function makeApi(initialWorks: Work[]): StudioApi {
  let works = [...initialWorks]
  const accounts = [
    { id: 'acct-1', label: '矩阵效率志', appIdMask: 'wx8a****3f12', workCount: 2 },
    { id: 'acct-2', label: '深思科技观察', appIdMask: 'wx4c****9d08', workCount: 1 },
  ]
  return {
    listWorks: async () => ({ works: [...works], errors: [] }),
    createWork: async (channel, accountId) => {
      const w = newWork(channel, `w-${works.length + 1}`, '新作品')
      const saved = accountId ? withAccount(w, accountId) : w
      works = [saved, ...works]
      return saved
    },
    createWxWork: async (wxType, title, accountId) => {
      let w = withWxType(newWork('wx', `wx-${works.length + 1}`, title), wxType)
      if (accountId) w = withAccount(w, accountId)
      if (wxType === 'article') {
        w = withArticleContent(w, {
          title,
          articleHtml: '<p>这是最好用的导语内容，专门说明这篇文章解决什么问题，帮你快速掌握自动化写作流程并节省大量排版时间。</p>',
          articleThemeId: 'editorial-sage',
        })
      } else {
        w = withTietu(w, defaultTietuSpec(title))
      }
      works = [w, ...works]
      return w
    },
    saveWxArticle: async (workId, patch) => {
      works = works.map(w => w.id === workId ? withArticleContent(w, patch) : w)
      return works.find(w => w.id === workId)!
    },
    saveWxTietu: async (workId, tietu) => {
      works = works.map(w => w.id === workId ? withTietu(w, tietu) : w)
      return works.find(w => w.id === workId)!
    },
    convertWxWork: async (workId, targetType) => {
      const src = works.find(w => w.id === workId)!
      let w = withWxType(newWork('wx', `conv-${works.length + 1}`, src.title), targetType)
      if (src.accountId) w = withAccount(w, src.accountId)
      if (targetType === 'tietu') w = withTietu(w, defaultTietuSpec(src.title))
      else w = withArticleContent(w, { title: src.title, articleHtml: '<p>扩写正文。</p>' })
      works = [w, ...works]
      return w
    },
    ensureSession: async (id) => works.find(w => w.id === id)!,
    addEvidence: async (id) => works.find(w => w.id === id)!,
    saveBrief: async (id) => works.find(w => w.id === id)!,
    adoptVersion: async (id) => ({ work: works.find(w => w.id === id)!, version: { n: 1, createdAt: '', origin: 'turn', title: '', chars: 0 } }),
    listVersions: async () => [{ n: 1, createdAt: '2026-12-26T10:00:00Z', origin: 'turn', title: '旧版', chars: 42 }],
    restoreVersion: async (id) => {
      works = works.map(w => w.id === id ? withArticleContent(w, { articleHtml: '<p>已恢复的 v1 历史正文。</p>' }) : w)
      return { work: works.find(w => w.id === id)!, version: { n: 2, createdAt: '', origin: 'restore', title: '', chars: 14 } }
    },
    getVersion: async () => ({ n: 1, createdAt: '', origin: 'turn', title: '', blocks: [] }),
    copyWork: async (id) => works.find(w => w.id === id)!,
    cachedToolStatus: async () => undefined,
    addMaterial: async () => ({ ok: false, failure: { code: 'failed' } }),
    removeMaterial: async (id) => works.find(w => w.id === id)!,
    listMaterials: async () => [],
    resolveLink: async () => ({ unsupported: true }),
    toolStatus: async () => ({ checkedAt: '', tools: [] }),
    renameWork: async (id, title) => {
      works = works.map(w => w.id === id ? { ...w, title } : w)
      return works.find(w => w.id === id)!
    },
    deleteWork: async (id) => { works = works.filter(w => w.id !== id) },
    acceptPatch: async () => ({ status: 'stale' }),
    completeTurn: async () => ({ status: 'unavailable', prose: '', patches: [] }),
    callAdapter: async (_ch, method, input) => {
      if (method === 'loginStatus') {
        const parsed = input ? JSON.parse(input) as { accountId?: string } : {}
        const active = accounts.find(a => a.id === parsed.accountId) ?? accounts[0]!
        return { status: 'ready', loggedIn: true, accounts, accountId: active.id, draftAuthor: active.label, openComment: true }
      }
      return { status: 'ready', loggedIn: true, accounts, accountId: 'acct-1' }
    },
    rebindDocSession: async (id) => works.find(w => w.id === id)!,
    getDocAsset: async () => ({ id: '', mime: 'image/png', dataUrl: '' } as never),
    listDocFormats: async () => [],
    createDocWork: async () => ({} as never),
    fetchDocHtml: async () => ({ html: '', title: '' }),
    importDocWork: async () => ({} as never),
    readDoc: async () => ({} as never),
    saveDocBlocks: async () => ({} as never),
    saveDocStructure: async () => ({} as never),
    prepareDocTurn: async () => ({ requestId: 'r1', expiresAt: '' }),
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
    exportDoc: async () => ({ filename: 'a.html', html: '' }),
  }
}

describe('Redesigned Media / WeChat Studio UI', () => {
  it('renders simplified sidebar, settings drawer, article studio compliance + versions + chatFor, and official tietu editor', async () => {
    let dirtyArt = withArticleContent(
      withAccount(withWxType(newWork('wx', 'w-art-1', '测试文章标题'), 'article'), 'acct-1'),
      { title: '测试文章标题', articleHtml: '<p>这是最好用的自动化工作流介绍，帮你解决排版耗时问题并提升手机阅读体验，全文控制在清晰短段结构中。</p>' },
    )
    dirtyArt = withFidelity(dirtyArt, 'draft-old-1', 'match')
    dirtyArt = { ...dirtyArt, dirtySinceSync: true }

    const cleanArt = withArticleContent(
      withAccount(withWxType(newWork('wx', 'w-art-2', '另一篇草稿'), 'article'), 'acct-1'),
      { title: '另一篇草稿', articleHtml: '<p>普通草稿正文。</p>' },
    )
    const tie = withTietu(
      withAccount(withWxType(newWork('wx', 'w-tie-1', '贴图短标题'), 'tietu'), 'acct-1'),
      defaultTietuSpec('贴图短标题'),
    )

    const api = makeApi([dirtyArt, cleanArt, tie])
    const entries = { media: true, office: false, stock: false, commerce: false } as const

    // Register a mock native chat bridge for w-art-1
    const appendedToNative: string[] = []
    const unregister = registerChat('w-art-1', {
      focus: () => true,
      append: (text) => { appendedToNative.push(text); return true },
      replace: () => true,
      attach: () => true,
    })

    try {
      await act(async () => {
        root.render(<Studio t={t} api={api} width={1200} entries={entries} />)
      })

      // Sidebar has 文章创作 and 贴图创作, NO config and NO board
      expect(host.querySelector('[data-page-tab="wx-article"]')).toBeTruthy()
      expect(host.querySelector('[data-page-tab="wx-tietu"]')).toBeTruthy()
      expect(host.querySelector('[data-page-tab="config"]')).toBeNull()
      expect(host.querySelector('[data-page-tab="board"]')).toBeNull()

      // Xiaohongshu is a single placeholder node with no child pages
      const xhsNode = host.querySelector('[data-node="xhs"]')
      expect(xhsNode?.getAttribute('data-placeholder')).toBe('true')
      const xhsBtn = host.querySelector('[data-channel="xhs"]') as HTMLButtonElement
      await act(async () => { xhsBtn.click() })
      expect(host.querySelector('[data-xhs-placeholder="true"]')).toBeTruthy()

      // Go back to 公众号 / 文章创作 -> test 4-state sync filter (有待更新)
      const wxArtBtn = host.querySelector('[data-page-tab="wx-article"]') as HTMLButtonElement
      await act(async () => { wxArtBtn.click() })
      expect(host.querySelector('[data-wx-library="article"]')).toBeTruthy()
      const dirtyFilter = host.querySelector('[data-wx-filter="dirty"]') as HTMLButtonElement
      await act(async () => { dirtyFilter.click() })
      expect(host.querySelector('[data-wx-work-id="w-art-1"]')).toBeTruthy()
      expect(host.querySelector('[data-wx-work-id="w-art-2"]')).toBeNull()

      // Open Settings Drawer from workspace header
      const settingsBtn = host.querySelector('[data-action="open-wx-settings"]') as HTMLButtonElement
      await act(async () => { settingsBtn.click() })
      expect(host.querySelector('[data-wx-settings-drawer="open"]')).toBeTruthy()
      const closeBtn = host.querySelector('[data-action="close-wx-settings"]') as HTMLButtonElement
      await act(async () => { closeBtn.click() })
      expect(host.querySelector('[data-wx-settings-drawer="open"]')).toBeNull()

      // Open article into Article Studio -> check compliance fix, chatFor bridge, and version rollback
      const artCard = host.querySelector('[data-wx-work-id="w-art-1"] .go') as HTMLButtonElement
      await act(async () => { artCard.click() })
      expect(host.querySelector('[data-wx-studio="article"]')).toBeTruthy()
      expect(host.querySelectorAll('[data-article-template]').length).toBe(4)

      const compBadge = host.querySelector('[data-compliance-badge="error"]') as HTMLButtonElement
      await act(async () => { compBadge.click() })
      expect(host.querySelector('[data-compliance-badge="ok"]')).toBeTruthy()

      // Quick pill forwards directly to native composer via chatFor(work.id)
      const leadPill = [...host.querySelectorAll('.dsh-wx-quick-pill')].find(b => b.textContent?.includes('精炼导语')) as HTMLButtonElement
      await act(async () => { leadPill.click() })
      expect(appendedToNative.length).toBe(1)
      expect(appendedToNative[0]).toContain('80–150')

      // Open version history strip and restore v1
      const verBtn = host.querySelector('[data-action="toggle-wx-versions"]') as HTMLButtonElement
      await act(async () => { verBtn.click() })
      const restoreBtn = host.querySelector('[data-wx-version-strip] button') as HTMLButtonElement
      expect(restoreBtn).toBeTruthy()
      await act(async () => { restoreBtn.click() })
      expect(host.querySelector('[data-wx-article-editor]')?.textContent).toContain('已恢复的 v1 历史正文')

      // One-click Article -> Tietu conversion switches straight to Tietu Studio
      const convertBtn = host.querySelector('[data-action="convert-to-tietu"]') as HTMLButtonElement
      await act(async () => { convertBtn.click() })
      expect(host.querySelector('[data-wx-studio="tietu"]')).toBeTruthy()

      // Verify 1:1 official WeChat Tietu editor + live >20 / >32 title counter + plain-text blur sanitization
      const titleInput = host.querySelector('[data-tietu-title]') as HTMLInputElement
      const setInputVal = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')?.set
      await act(async () => {
        setInputVal?.call(titleInput, '这是一个明显超过二十个字且测试警告色的贴图标题')
        titleInput.dispatchEvent(new Event('input', { bubbles: true }))
      })
      expect(host.querySelector('[data-tietu-title-count]')?.textContent).toBe('23/20')

      const descInput = host.querySelector('[data-tietu-desc]') as HTMLTextAreaElement
      const setAreaVal = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value')?.set
      await act(async () => {
        setAreaVal?.call(descInput, '**重点** <p>段落内容</p> #DeepSeek')
        descInput.dispatchEvent(new Event('input', { bubbles: true }))
      })
      await act(async () => {
        descInput.dispatchEvent(new FocusEvent('focusout', { bubbles: true }))
      })
      expect(descInput.value).not.toContain('**')
      expect(descInput.value).not.toContain('<p>')
      expect(descInput.value).toContain('重点')
      expect(descInput.value).toContain('段落内容')
      expect(descInput.value).toContain('#DeepSeek')
      expect(host.querySelector('[data-tietu-native-settings]')?.textContent).toContain('位置')
      expect(host.querySelector('[data-tietu-native-settings]')?.textContent).toContain('留言')
    } finally {
      unregister()
    }
  })
})
