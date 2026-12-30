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
  let skillEnabled = true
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
    generateWxCover: async (workId) => {
      works = works.map(w => w.id === workId ? withArticleContent(w, {
        coverCrop: {
          filename: 'cover-gen.png',
          mime: 'image/png',
          assetPath: 'cover-gen.png',
          dataUrl: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',
          ratio235: '0_0_1_0.298519',
          ratio11: '0_0.298519_1_1',
        },
      }) : w)
      return works.find(w => w.id === workId)!
    },
    saveWxTietu: async (workId, tietu) => {
      works = works.map(w => w.id === workId ? withTietu(w, tietu) : w)
      return works.find(w => w.id === workId)!
    },
    readWxWork: async (workId) => works.find(w => w.id === workId)!,
    wxSkillState: async () => ({
      id: 'wechat-article-tietu',
      name: '公众号文章与贴图写作',
      version: '1.0.2',
      description: '内置微信公众号写作技能',
      enabled: skillEnabled,
    }),
    setWxSkillEnabled: async (enabled) => {
      skillEnabled = enabled
      return {
        id: 'wechat-article-tietu',
        name: '公众号文章与贴图写作',
        version: '1.0.2',
        description: '内置微信公众号写作技能',
        enabled: skillEnabled,
      }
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

      // Left Matrix Studio catalog supports collapse into slim icon rail, expand back, and right-edge resizing
      const resizerBefore = host.querySelector('[data-action="resize-catalog"]') as HTMLDivElement
      expect(resizerBefore).toBeTruthy()
      await act(async () => {
        resizerBefore.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }))
      })
      expect((host.querySelector('[data-catalog="tree"]') as HTMLElement).style.width).toBe('232px')

      const toggleCatalogBtn = host.querySelector('[data-action="toggle-catalog"]') as HTMLButtonElement
      expect(toggleCatalogBtn).toBeTruthy()
      expect(host.querySelector('[data-catalog="tree"]')?.getAttribute('data-catalog-collapsed')).toBe('false')
      await act(async () => { toggleCatalogBtn.click() })
      expect(host.querySelector('[data-catalog="tree"]')?.getAttribute('data-catalog-collapsed')).toBe('true')
      expect(host.querySelector('.dsh-matrix-studio-rail')).toBeTruthy()
      const railButtons = Array.from(host.querySelectorAll<HTMLButtonElement>('.dsh-matrix-studio-rail-btn'))
      const railGlyphs = railButtons.map(b => b.dataset.railGlyph)
      expect(new Set(railGlyphs).size).toBe(railGlyphs.length)
      await act(async () => {
        railButtons[0]?.dispatchEvent(new FocusEvent('focusin', { bubbles: true }))
        railButtons[0]?.focus()
      })
      expect(host.querySelector('[data-rail-tooltip]')?.textContent).toBeTruthy()
      expect(host.querySelector('[data-action="resize-catalog"]')).toBeNull()
      const expandCatalogBtn = host.querySelector('[data-action="toggle-catalog"]') as HTMLButtonElement
      await act(async () => { expandCatalogBtn.click() })
      expect(host.querySelector('[data-catalog="tree"]')?.getAttribute('data-catalog-collapsed')).toBe('false')
      expect(host.querySelector('[data-action="resize-catalog"]')).toBeTruthy()

      // Xiaohongshu is a single placeholder node with no child pages
      const xhsNode = host.querySelector('[data-node="xhs"]')
      expect(xhsNode?.getAttribute('data-placeholder')).toBe('true')
      const xhsBtn = host.querySelector('[data-channel="xhs"]') as HTMLButtonElement
      await act(async () => { xhsBtn.click() })
      expect(host.querySelector('[data-xhs-placeholder="true"]')).toBeTruthy()

      // Go back to 公众号 / 文章创作 -> renders as list (not cards) & test 4-state sync filter (有待更新)
      const wxArtBtn = host.querySelector('[data-page-tab="wx-article"]') as HTMLButtonElement
      await act(async () => { wxArtBtn.click() })
      expect(host.querySelector('[data-wx-library="article"]')).toBeTruthy()
      expect(host.querySelector('[data-wx-view="list"]')).toBeTruthy()
      expect(host.querySelector('.dsh-wx-row[data-wx-work-id="w-art-1"]')).toBeTruthy()
      expect(host.querySelector('.dsh-wx-lib-grid')).toBeNull()
      expect(host.querySelector('.dsh-wx-card')).toBeNull()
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

      // Open article into Article Studio -> defaults to Web reading view, can toggle Mobile reading view
      const artCard = host.querySelector('[data-wx-work-id="w-art-1"] .go') as HTMLButtonElement
      await act(async () => { artCard.click() })
      expect(host.querySelector('[data-wx-studio="article"]')).toBeTruthy()
      expect(host.querySelector('[data-view-mode="web"]')).toBeTruthy()
      const mobileBtn = host.querySelector('[data-reading-mode="mobile"]') as HTMLButtonElement
      await act(async () => { mobileBtn.click() })
      expect(host.querySelector('[data-view-mode="mobile"]')).toBeTruthy()
      const webBtn = host.querySelector('[data-reading-mode="web"]') as HTMLButtonElement
      await act(async () => { webBtn.click() })
      expect(host.querySelector('[data-view-mode="web"]')).toBeTruthy()
      expect(host.querySelectorAll('[data-article-template]').length).toBe(4)

      // Built-in wechat-mp-writer skill toggle is checked by default and can be unchecked by user
      const skillToggle = host.querySelector('[data-action="toggle-wx-skill"]') as HTMLInputElement
      expect(skillToggle).toBeTruthy()
      expect(skillToggle.checked).toBe(true)
      await act(async () => { skillToggle.click() })
      expect(skillToggle.checked).toBe(false)
      await act(async () => { skillToggle.click() })
      expect(skillToggle.checked).toBe(true)

      // Standalone cover generation + auto-generated digest box (<= 200 chars) + dual crop preview in push modal
      const genCoverBtn = host.querySelector('[data-action="generate-wx-cover"]') as HTMLButtonElement
      expect(genCoverBtn).toBeTruthy()
      await act(async () => { genCoverBtn.click() })
      expect(host.querySelector('[data-cover-crops-ready="true"]')).toBeTruthy()

      const digestInput = host.querySelector('[data-wx-digest-box] textarea') as HTMLTextAreaElement
      expect(digestInput).toBeTruthy()
      expect(digestInput.value.length).toBeGreaterThan(10)
      expect(digestInput.maxLength).toBe(200)

      const compBadge = host.querySelector('[data-compliance-badge="error"]') as HTMLButtonElement
      await act(async () => { compBadge.click() })
      expect(host.querySelector('[data-compliance-badge="ok"]')).toBeTruthy()

      // Open Push Modal -> redesigned 2-column view keeps only Title, Digest, Body & Dual Cover (no author/url/comment inputs)
      const openPushBtn = host.querySelector('[data-action="open-wx-push"]') as HTMLButtonElement
      await act(async () => { openPushBtn.click() })
      expect(host.querySelector('[data-wx-push-modal="open"]')).toBeTruthy()
      expect(host.querySelector('#wx-push-title')).toBeTruthy()
      expect(host.querySelector('[data-wx-cover-dual-preview]')).toBeTruthy()
      expect(host.querySelector('#wx-push-author')).toBeNull()
      expect(host.querySelector('#wx-push-url')).toBeNull()
      const modalDigest = host.querySelector('#wx-push-digest') as HTMLTextAreaElement
      expect(modalDigest.value.length).toBeGreaterThan(10)
      expect(modalDigest.maxLength).toBe(200)
      const closeModalBtn = host.querySelector('[data-wx-push-modal] .dsh-wx-modal-foot button') as HTMLButtonElement
      await act(async () => { closeModalBtn.click() })

      // Quick pills forward directly to native composer via chatFor(work.id), including 去极限词 when no local hits remain
      const leadPill = [...host.querySelectorAll('.dsh-wx-quick-pill')].find(b => b.textContent?.includes('精炼导语')) as HTMLButtonElement
      await act(async () => { leadPill.click() })
      expect(appendedToNative.length).toBe(1)
      expect(appendedToNative[0]).toContain('80–150')

      const deExtremePill = host.querySelector('[data-action="wx-quick-de-extreme"]') as HTMLButtonElement
      expect(deExtremePill).toBeTruthy()
      await act(async () => { deExtremePill.click() })
      expect(appendedToNative.length).toBe(2)
      expect(appendedToNative[1]).toContain('广告法极限词')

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
      expect(host.querySelector('[data-tietu-native-settings]')).toBeNull()

      // Every tietu card has a zoom preview trigger that opens the fullscreen lightbox with Prev/Next & Esc
      const cardSlots = host.querySelectorAll('[data-tietu-card]')
      const zoomBtns = host.querySelectorAll('[data-action="tietu-preview-card"]')
      expect(zoomBtns.length).toBe(cardSlots.length)
      expect(zoomBtns.length).toBeGreaterThanOrEqual(2)

      await act(async () => { (zoomBtns[1] as HTMLButtonElement).click() })
      expect(host.querySelector('[data-tietu-lightbox="open"]')).toBeTruthy()
      expect(host.querySelector('[data-tietu-lightbox-caption]')?.textContent).toContain(`卡片 #2 / ${cardSlots.length}`)

      const nextBtn = host.querySelector('[data-action="tietu-lightbox-next"]') as HTMLButtonElement
      await act(async () => { nextBtn.click() })
      expect(host.querySelector('[data-tietu-lightbox-caption]')?.textContent).toContain(`卡片 #${cardSlots.length > 2 ? 3 : 1} / ${cardSlots.length}`)

      await act(async () => {
        window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
      })
      expect(host.querySelector('[data-tietu-lightbox="open"]')).toBeNull()

      const phonePreview = host.querySelector('[data-action="tietu-preview-phone"]') as HTMLElement
      await act(async () => { phonePreview.click() })
      expect(host.querySelector('[data-tietu-lightbox="open"]')).toBeTruthy()
      await act(async () => { (host.querySelector('[data-action="tietu-lightbox-close"]') as HTMLButtonElement).click() })
      expect(host.querySelector('[data-tietu-lightbox="open"]')).toBeNull()
    } finally {
      unregister()
    }
  })

  it('distinguishes bound-but-whitelist accounts from unbound accounts in settings status', async () => {
    const { describeWxAccountConnection } = await import('../src/shell/wx-settings-drawer.js')
    const account = { id: 'acct-1', label: '穿拖鞋的兽兽 AI', appIdMask: '····9878', workCount: 4 }
    const whitelist = describeWxAccountConnection(account, {
      status: 'denied',
      loggedIn: false,
      reason: 'whitelist',
      detail: '114.242.248.12',
      appIdMask: '····9878',
    })
    expect(whitelist.bound).toBe(true)
    expect(whitelist.connected).toBe(false)
    expect(whitelist.state).toBe('whitelist')
    expect(whitelist.ip).toBe('114.242.248.12')
    expect(whitelist.summary).toContain('已绑定凭据')
    expect(whitelist.summary).toContain('白名单')
    expect(whitelist.summary).not.toContain('未绑定')

    const unbound = describeWxAccountConnection(undefined, { status: 'unconfigured', loggedIn: false, reason: 'unconfigured' })
    expect(unbound.bound).toBe(false)
    expect(unbound.state).toBe('unbound')
    expect(unbound.summary).toContain('尚未绑定')

    // In Push Modal, whitelist state offers a direct browser link to mp.weixin.qq.com + in-place recheck
    const { WxPushModal } = await import('../src/shell/wx-push-modal.js')
    const host = document.createElement('div')
    document.body.appendChild(host)
    const root = createRoot(host)
    try {
      let rechecked = 0
      const work = withArticleContent(
        withAccount(withWxType(newWork('wx', 'w-wl-1', '白名单测试'), 'article'), 'acct-1'),
        { title: '白名单测试', articleHtml: '<p>正文内容</p>' },
      )
      await act(async () => {
        root.render(
          <WxPushModal
            api={makeApi([work])}
            work={work}
            open
            account={account}
            accountOutcome={{ status: 'denied', loggedIn: false, reason: 'whitelist', detail: '43.255.191.171', appIdMask: '····9878' }}
            onClose={() => undefined}
            onUpdatedWork={() => undefined}
            onOpenSettings={() => undefined}
            onRoster={() => { rechecked += 1 }}
          />,
        )
      })
      const mpLink = host.querySelector('[data-action="open-wx-mp-admin"]') as HTMLAnchorElement
      expect(mpLink?.getAttribute('href')).toBe('https://mp.weixin.qq.com/')
      expect(mpLink?.getAttribute('target')).toBe('_blank')
      expect(host.querySelector('[data-wx-whitelist-ip]')?.textContent).toBe('43.255.191.171')
      const recheckBtn = host.querySelector('[data-action="push-recheck-account"]') as HTMLButtonElement
      await act(async () => { recheckBtn.click() })
      expect(rechecked).toBe(1)
    } finally {
      act(() => root.unmount())
    }
  })
})
