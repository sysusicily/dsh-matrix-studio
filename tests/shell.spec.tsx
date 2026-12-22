// @vitest-environment happy-dom
import { act, type ComponentProps } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { STUDIO_VIEW_KEY, studioStorage } from '../src/shell/view-state.ts'
import type { StudioApi } from '../src/shell/api.ts'
import { en, zh, type StudioKey } from '../src/shell/locales.ts'
import { COMPACT_MIN_PX } from '../src/shell/layout.ts'
import { Studio, StudioMain } from '../src/shell/Studio.tsx'
import { acceptPatch } from '../src/shared/patch.ts'
import { createBlock, newWork, withEvidence, type Evidence, type Patch, type Work } from '../src/shared/work.ts'
import type { ModuleEntries } from '../src/shell/entries.ts'
import type { ChannelId } from '../src/shared/domain.ts'

/** Every level-1 entry on. The default build leaves three of them off. */
const allEntries: ModuleEntries = {
  media: true,
  stock: true,
  office: true,
  commerce: true,
}

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

const dictionaries = { zh, en }

function translate(language: 'zh' | 'en') {
  const dict = dictionaries[language]
  return (key: StudioKey, params?: Record<string, unknown>) => {
    let text: string = dict[key]
    if (params !== undefined) {
      for (const [name, value] of Object.entries(params)) text = text.replaceAll(`{${name}}`, String(value))
    }
    return text
  }
}

function memoryApi(initial: Work[] = [], errors: { id: string; message: string }[] = []): StudioApi & {
  created: ChannelId[]
  works: Work[]
} {
  const works = initial.map(work => structuredClone(work))
  const api = {
    created: [] as ChannelId[],
    works,
    async listWorks() {
      return { works: works.map(work => structuredClone(work)), errors: [...errors] }
    },
    async createWork(channel: ChannelId) {
      api.created.push(channel)
      const work = newWork(channel, `made-${api.created.length}`, '')
      work.sessionId = `session-${work.id}`
      works.push(work)
      return structuredClone(work)
    },
    async ensureSession(workId: string) {
      const index = works.findIndex(work => work.id === workId)
      if (index < 0) throw new Error('missing work')
      if (works[index].sessionId !== undefined) return structuredClone(works[index])
      const next = { ...structuredClone(works[index]), sessionId: `session-${workId}` }
      works[index] = next
      return structuredClone(next)
    },
    async addEvidence(workId: string, evidence: Evidence) {
      const index = works.findIndex(work => work.id === workId)
      if (index < 0) throw new Error('missing work')
      const next = withEvidence(works[index], evidence)
      works[index] = next
      return structuredClone(next)
    },
    async renameWork(workId: string, title: string) {
      const index = works.findIndex(work => work.id === workId)
      if (index < 0) throw new Error('missing work')
      const next = { ...structuredClone(works[index]), title: title.trim() }
      works[index] = next
      return structuredClone(next)
    },
    async deleteWork(workId: string) {
      const index = works.findIndex(work => work.id === workId)
      if (index < 0) throw new Error('missing work')
      works.splice(index, 1)
    },
    async acceptPatch(workId: string, patch: Patch) {
      const index = works.findIndex(work => work.id === workId)
      if (index < 0) throw new Error('missing work')
      const outcome = acceptPatch(works[index], patch)
      if (outcome.status === 'accepted') works[index] = outcome.work
      return outcome.status === 'accepted'
        ? { status: 'accepted' as const, work: structuredClone(outcome.work) }
        : outcome
    },
    async completeTurn() {
      return { prose: '', patches: [], unavailable: 'no-work-turn' as const }
    },
    async callAdapter() {
      return { status: 'unavailable', reason: 'adapter-unavailable' }
    },
  }
  return api as unknown as StudioApi & { created: ChannelId[]; works: Work[] }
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
}

function buttonNamed(host: ParentNode, name: string): HTMLButtonElement | undefined {
  return [...host.querySelectorAll('button')].find(button => button.textContent?.trim() === name)
}

/** The work title as drawn on the create page: the draft's own title block. */
function draftTitle(host: ParentNode): string | null {
  return host.querySelector('[data-page="create"] .dsh-matrix-studio-block[data-kind="title"]')?.textContent ?? null
}

/** The disclosure triangle of a level-1 or level-2 node, found by its label text. */
function toggleNamed(host: ParentNode, name: string): HTMLButtonElement | undefined {
  return [...host.querySelectorAll<HTMLButtonElement>('[data-toggle]')]
    .find(button => {
      const label = button.getAttribute('aria-label') ?? ''
      return label.replace(/^(展开|收起|Expand |Collapse )/, '') === name
    })
}

/** A level-3 page row under one channel. Other channels may show the same page name. */
function channelPage(host: ParentNode, channel: ChannelId, page: string): HTMLButtonElement | undefined {
  const node = host.querySelector(`[data-node="${channel}"]`) as HTMLElement | null
  if (node === null) return undefined
  return [...node.querySelectorAll('button')].find(button => button.textContent?.trim() === page)
}

async function typeInto(input: HTMLInputElement | null, value: string): Promise<void> {
  await act(async () => {
    if (input === null) return
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')?.set
    setter?.call(input, value)
    input.dispatchEvent(new Event('input', { bubbles: true }))
  })
}

async function click(button: HTMLButtonElement | undefined): Promise<void> {
  await act(async () => {
    button?.click()
    await Promise.resolve()
  })
}

/** 自媒体 starts collapsed on a first visit. Open it before using its channels. */
async function expandMedia(host: ParentNode): Promise<void> {
  const media = host.querySelector('[data-node="media"]')
  if (media?.getAttribute('aria-expanded') === 'true') return
  await click(buttonNamed(host, '自媒体') ?? buttonNamed(host, 'Self-media'))
}

/** Move the workspace to 公众号 / 创作. A first visit is on 工作台 / 创作. */
async function openWechat(host: ParentNode): Promise<void> {
  await expandMedia(host)
  if (host.querySelector('[data-studio="shell"]')?.getAttribute('data-space-channel') === 'wx') return
  await click(buttonNamed(host, '公众号') ?? buttonNamed(host, 'WeChat Official Account'))
}

describe('studio shell', () => {
  const roots: Root[] = []
  beforeEach(() => {
    studioStorage().clear()
  })
  afterEach(() => {
    for (const root of roots) act(() => { root.unmount() })
    roots.length = 0
    document.body.innerHTML = ''
    studioStorage().clear()
    vi.unstubAllGlobals()
  })

  it('opens the empty studio when no session is selected', async () => {
    const api = memoryApi()
    const view = mount(
      <StudioMain {...{
        t: translate('zh'),
        listWorks: api.listWorks,
        createWork: api.createWork,
        ensureSession: api.ensureSession,
        addEvidence: api.addEvidence,
        renameWork: api.renameWork,
        deleteWork: api.deleteWork,
        acceptPatch: api.acceptPatch,
        completeTurn: api.completeTurn,
        callAdapter: api.callAdapter,
      } as ComponentProps<typeof StudioMain>} />,
    )
    roots.push(view.root)
    await flush()
    const shell = view.host.querySelector('[data-studio="shell"]')
    expect(shell?.getAttribute('data-session')).toBe('none')
    expect(shell?.textContent).toContain('矩阵工坊')
    expect(view.host.querySelector('[data-page]')?.textContent).toContain('写下第一篇文档')
    expect(buttonNamed(view.host, '创作')?.getAttribute('aria-current')).toBe('true')
    expect(buttonNamed(view.host, '新建文档')).toBeTruthy()
    const tree = [...view.host.querySelectorAll('.dsh-matrix-studio-tree > li')]
    expect(tree.map(node => node.getAttribute('data-node'))).toEqual(['office'])
    expect(view.host.querySelector('[data-node="office"]')?.getAttribute('aria-expanded')).toBe('true')
    expect(view.host.querySelector('[data-node="media"]')).toBeNull()
    expect(view.host.querySelector('[data-node="stock"]')).toBeNull()
    expect(view.host.querySelector('[data-node="commerce"]')).toBeNull()
    expect(view.host.querySelector('[data-path]')?.getAttribute('data-path')).toBe('工作台 / 创作')
  })

  it('opens on the first level-1 entry and selects its first page', async () => {
    const api = memoryApi()
    const view = mount(<Studio t={translate('zh')} api={api} width={COMPACT_MIN_PX} />)
    roots.push(view.root)
    await flush()
    const shell = view.host.querySelector('[data-studio="shell"]')
    expect(shell?.getAttribute('data-layout')).toBe('split')
    const catalog = view.host.querySelector('.dsh-matrix-studio-catalog')
    const desk = view.host.querySelector('.dsh-matrix-studio-desk')
    expect(catalog!.compareDocumentPosition(desk!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    const path = view.host.querySelector('[data-path]')
    expect(path?.getAttribute('data-path')).toBe('工作台 / 创作')
    expect([...view.host.querySelectorAll('.dsh-matrix-studio-tree > li')].map(node => node.getAttribute('data-node'))).toEqual(['office'])
    const office = view.host.querySelector('[data-node="office"]') as HTMLElement
    expect(office.getAttribute('aria-expanded')).toBe('true')
    expect(view.host.querySelector('[data-node="media"]')).toBeNull()
    expect(view.host.querySelector('[data-node="wx"]')).toBeNull()
    const leaves = [...office.querySelectorAll('[data-page-tab]')]
    expect(leaves.map(leaf => leaf.getAttribute('data-page-tab'))).toEqual(['create'])
    expect(view.host.querySelector('[data-page-tab="create"]')?.getAttribute('aria-current')).toBe('true')
    expect(view.host.querySelector('[data-page="create"]')).toBeTruthy()
  })

  it('switches config and create without changing the selected work', async () => {
    const work = newWork('xhs', 'work1', '先量水槽')
    work.status = '创作中'
    work.blocks = [createBlock('block1', 'title', '先量水槽')]
    const api = memoryApi([work])
    const view = mount(<Studio t={translate('zh')} api={api} width={COMPACT_MIN_PX} entries={allEntries} />)
    roots.push(view.root)
    await flush()
    await expandMedia(view.host)
    await click(buttonNamed(view.host, '小红书'))
    const row = view.host.querySelector('[data-work-id="work1"]') as HTMLButtonElement
    await click(row)
    expect(draftTitle(view.host)).toBe('先量水槽')
    await click(channelPage(view.host, 'xhs', '配置'))
    expect(view.host.querySelector('[data-page="config"]')?.textContent).toContain('不会写进作品状态')
    await flush()
    expect(view.host.querySelector('[data-page="config"]')?.textContent).toContain('没有发起外部请求')
    await click(channelPage(view.host, 'xhs', '创作'))
    expect(view.host.querySelector('[data-page="create"]')?.textContent).toContain('创作中')
    expect(api.created).toEqual([])
  })

  it('returns from an open canvas to the work table and keeps the selection', async () => {
    const work = newWork('xhs', 'work1', '先量水槽')
    work.blocks = [createBlock('block1', 'title', '先量水槽')]
    const api = memoryApi([work])
    const view = mount(<Studio t={translate('zh')} api={api} width={COMPACT_MIN_PX} entries={allEntries} />)
    roots.push(view.root)
    await flush()
    await expandMedia(view.host)
    await click(buttonNamed(view.host, '小红书'))
    await click(view.host.querySelector('[data-work-id="work1"]') as HTMLButtonElement)
    expect(draftTitle(view.host)).toBe('先量水槽')
    expect(view.host.querySelector('[data-work-id="work1"]')).toBeNull()
    await click(buttonNamed(view.host, '← 作品'))
    const row = view.host.querySelector('[data-work-id="work1"]')
    expect(row).toBeTruthy()
    expect(row?.getAttribute('aria-current')).toBe('true')
    expect(view.host.querySelector('[data-page="create"] .dsh-matrix-studio-sheet')).toBeNull()
  })

  it('filters the board by status and clears the filter on a second click', async () => {
    const pending = newWork('xhs', 'work1', '通勤包一周')
    pending.status = '待确认'
    const drafting = newWork('xhs', 'work2', '先量水槽')
    drafting.status = '创作中'
    const api = memoryApi([pending, drafting])
    const view = mount(<Studio t={translate('zh')} api={api} width={COMPACT_MIN_PX} entries={allEntries} />)
    roots.push(view.root)
    await flush()
    await expandMedia(view.host)
    await click(buttonNamed(view.host, '小红书'))
    const card = view.host.querySelector('[data-status-card="待确认"]') as HTMLButtonElement
    expect(card.textContent).toContain('1')
    await click(card)
    expect([...view.host.querySelectorAll('[data-work-id]')].map(node => node.getAttribute('data-work-id'))).toEqual(['work1'])
    expect(card.getAttribute('aria-pressed')).toBe('true')
    await click(card)
    expect([...view.host.querySelectorAll('[data-work-id]')].map(node => node.getAttribute('data-work-id'))).toEqual(['work1', 'work2'])
    expect(card.getAttribute('aria-pressed')).toBe('false')
  })

  it('stacks the catalog above the workspace and keeps the path', async () => {
    const api = memoryApi()
    const view = mount(<Studio t={translate('zh')} api={api} width={COMPACT_MIN_PX - 1} />)
    roots.push(view.root)
    await flush()
    const shell = view.host.querySelector('[data-studio="shell"]')
    expect(shell?.getAttribute('data-layout')).toBe('stack')
    const catalog = view.host.querySelector('.dsh-matrix-studio-catalog')
    const desk = view.host.querySelector('.dsh-matrix-studio-desk')
    expect(catalog).toBeTruthy()
    expect(desk).toBeTruthy()
    expect(catalog!.compareDocumentPosition(desk!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(view.host.querySelector('[data-path]')?.getAttribute('data-path')).toBe('工作台 / 创作')
    expect(buttonNamed(view.host, '创作')).toBeTruthy()
    expect(buttonNamed(view.host, '新建文档')).toBeTruthy()
  })

  it('shows the registered stage names under closed domains without a page or new work', async () => {
    const api = memoryApi()
    const view = mount(<Studio t={translate('zh')} api={api} width={900} entries={allEntries} />)
    roots.push(view.root)
    await flush()
    for (const [name, stage, node] of [['电商', '候选池', 'commerce']] as const) {
      const before = view.host.querySelector('[data-path]')?.getAttribute('data-path')
      const newWorkBefore = buttonNamed(view.host, '新作品') !== undefined
      await click(buttonNamed(view.host, name))
      expect(buttonNamed(view.host, stage)).toBeTruthy()
      expect(view.host.querySelector(`[data-node="${node}"] [data-page-tab]`)).toBeNull()
      expect(view.host.querySelector('[data-path]')?.getAttribute('data-path')).toBe(before)
      expect(buttonNamed(view.host, '新作品') !== undefined).toBe(newWorkBefore)
      await click(buttonNamed(view.host, stage))
      expect(view.host.querySelector('[data-path]')?.getAttribute('data-path')).toBe(`${name} / ${stage}`)
      expect(view.host.querySelector('[data-domain-state="soon"]')?.textContent?.trim()).toBe('稍后开放')
      // The workspace offers no channel pages or new work. Other branches of the
      // catalog keep their own pages open.
      const desk = view.host.querySelector('.dsh-matrix-studio-desk') as HTMLElement
      expect(buttonNamed(desk, '配置')).toBeUndefined()
      expect(buttonNamed(desk, '创作')).toBeUndefined()
      expect(buttonNamed(desk, '新作品')).toBeUndefined()
    }
    expect(api.created).toEqual([])
  })

  it('shows 股票 without a second level and keeps it closed', async () => {
    const api = memoryApi()
    const view = mount(<Studio t={translate('zh')} api={api} width={900} entries={allEntries} />)
    roots.push(view.root)
    await flush()
    await click(buttonNamed(view.host, '股票'))
    expect(view.host.querySelector('[data-domain="stock"]')).toBeTruthy()
    expect(view.host.querySelector('[data-node="stock"]')?.getAttribute('aria-expanded')).toBeNull()
    expect(view.host.querySelector('[data-domain-state="soon"]')?.textContent?.trim()).toBe('稍后开放')
    expect(view.host.querySelector('[data-path]')?.getAttribute('data-path')).toBe('股票')
    const desk = view.host.querySelector('.dsh-matrix-studio-desk') as HTMLElement
    expect(buttonNamed(desk, '新作品')).toBeUndefined()
    expect(buttonNamed(desk, '配置')).toBeUndefined()
    expect(api.created).toEqual([])
  })

  it('expands channels independently and opens the page last used on that channel', async () => {
    const api = memoryApi()
    const view = mount(<Studio t={translate('zh')} api={api} width={900} entries={allEntries} />)
    roots.push(view.root)
    await flush()
    await openWechat(view.host)
    expect(view.host.querySelector('[data-node="wx"]')?.getAttribute('aria-expanded')).toBe('true')
    expect(view.host.querySelector('[data-node="xhs"]')?.getAttribute('aria-expanded')).toBe('false')
    await click(buttonNamed(view.host, '小红书'))
    expect(view.host.querySelector('[data-node="xhs"]')?.getAttribute('aria-expanded')).toBe('true')
    const wxPages = [...(view.host.querySelector('[data-node="wx"]')?.querySelectorAll('[data-page-tab]') ?? [])]
    expect(wxPages.map(leaf => leaf.getAttribute('data-page-tab'))).toEqual(['config', 'create', 'sources', 'board'])
    const xhsPages = [...(view.host.querySelector('[data-node="xhs"]')?.querySelectorAll('[data-page-tab]') ?? [])]
    expect(xhsPages.map(leaf => leaf.getAttribute('data-page-tab'))).toEqual(['config', 'create'])
    // Opening 小红书 leaves 公众号 open: the catalog is not an accordion.
    expect(view.host.querySelector('[data-node="wx"]')?.getAttribute('aria-expanded')).toBe('true')
    expect(view.host.querySelector('[data-path]')?.getAttribute('data-path')).toBe('自媒体 / 小红书 / 创作')
    await click(channelPage(view.host, 'xhs', '配置'))
    expect(view.host.querySelector('[data-path]')?.getAttribute('data-path')).toBe('自媒体 / 小红书 / 配置')
    await click(buttonNamed(view.host, '公众号'))
    expect(view.host.querySelector('[data-path]')?.getAttribute('data-path')).toBe('自媒体 / 公众号 / 创作')
    await click(buttonNamed(view.host, '小红书'))
    expect(view.host.querySelector('[data-path]')?.getAttribute('data-path')).toBe('自媒体 / 小红书 / 配置')
    await click(toggleNamed(view.host, '自媒体'))
    expect(view.host.querySelector('[data-node="media"]')?.getAttribute('aria-expanded')).toBe('false')
    expect(view.host.querySelector('[data-path]')?.getAttribute('data-path')).toBe('自媒体 / 小红书 / 配置')
  })

  it('indents a channel under its domain and a page under that channel', async () => {
    const api = memoryApi()
    const view = mount(<Studio t={translate('zh')} api={api} width={900} entries={allEntries} />)
    roots.push(view.root)
    await flush()
    const pad = (selector: string) => {
      const row = view.host.querySelector(selector) as HTMLElement
      const value = getComputedStyle(row).paddingLeft
      const parts = (value.match(/[\d.]+px/g) ?? []).map(part => parseFloat(part))
      const sum = parts.reduce((total, part) => total + part, 0)
      return /2\s*\*/.test(value) ? sum * 2 : sum
    }
    await openWechat(view.host)
    await click(buttonNamed(view.host, '电商'))
    const domain = pad('[data-node="media"] > [data-level="1"]')
    const channel = pad('[data-node="wx"] > [data-level="2"]')
    const page = pad('[data-node="wx"] > ul [data-level="3"]')
    const office = pad('[data-node="office"] > [data-level="1"]')
    const docChannel = pad('[data-node="doc"] > [data-level="2"]')
    const commerceStage = pad('[data-node="stageCommercePool"] > [data-level="2"]')
    expect(domain).toBe(office)
    expect(channel).toBeGreaterThan(domain + 12)
    expect(page).toBeGreaterThan(channel + 12)
    expect(commerceStage).toBeGreaterThan(channel + 12)
    expect(docChannel).toBe(channel)
  })

  it('keeps every level-1 domain at one indent and toggles each on its own', async () => {
    const api = memoryApi()
    const view = mount(<Studio t={translate('zh')} api={api} width={900} entries={allEntries} />)
    roots.push(view.root)
    await flush()
    const topLevel = [...view.host.querySelectorAll('.dsh-matrix-studio-tree > li')]
    expect(topLevel.map(node => node.getAttribute('data-node'))).toEqual(['office', 'media', 'stock', 'commerce'])
    // 股票, 工作台, and 电商 are peers of 自媒体, not children of it.
    for (const node of ['stock', 'office', 'commerce']) {
      expect(view.host.querySelector(`[data-node="${node}"]`)?.parentElement?.classList.contains('dsh-matrix-studio-tree')).toBe(true)
    }
    expect(view.host.querySelector('[data-node="media"] > ul [data-node="stock"]')).toBeNull()
    expect(view.host.querySelector('[data-node="media"] > ul [data-node="office"]')).toBeNull()
    expect(view.host.querySelector('[data-node="media"] > ul [data-node="commerce"]')).toBeNull()
  })

  it('collapses a domain on a second click of its own triangle', async () => {
    const api = memoryApi()
    const view = mount(<Studio t={translate('zh')} api={api} width={900} entries={allEntries} />)
    roots.push(view.root)
    await flush()
    await openWechat(view.host)
    expect(view.host.querySelector('[data-node="media"]')?.getAttribute('aria-expanded')).toBe('true')
    await click(toggleNamed(view.host, '自媒体'))
    expect(view.host.querySelector('[data-node="media"]')?.getAttribute('aria-expanded')).toBe('false')
    expect(view.host.querySelector('[data-node="wx"]')).toBeNull()
    await click(toggleNamed(view.host, '自媒体'))
    expect(view.host.querySelector('[data-node="media"]')?.getAttribute('aria-expanded')).toBe('true')
    expect(view.host.querySelector('[data-node="wx"]')).toBeTruthy()
    // The workspace never moved while the catalog was collapsed.
    expect(view.host.querySelector('[data-path]')?.getAttribute('data-path')).toBe('自媒体 / 公众号 / 创作')
  })

  it('collapses a channel on a second click of its own triangle', async () => {
    const api = memoryApi()
    const view = mount(<Studio t={translate('zh')} api={api} width={900} entries={allEntries} />)
    roots.push(view.root)
    await flush()
    await openWechat(view.host)
    expect(view.host.querySelector('[data-node="wx"]')?.getAttribute('aria-expanded')).toBe('true')
    await click(toggleNamed(view.host, '公众号'))
    expect(view.host.querySelector('[data-node="wx"]')?.getAttribute('aria-expanded')).toBe('false')
    expect(view.host.querySelector('[data-node="wx"] [data-page-tab="create"]')).toBeNull()
    await click(toggleNamed(view.host, '公众号'))
    expect(view.host.querySelector('[data-node="wx"]')?.getAttribute('aria-expanded')).toBe('true')
    expect(view.host.querySelector('[data-node="wx"] [data-page-tab="create"]')?.getAttribute('aria-current')).toBe('true')
  })

  it('collapses the current channel when its name is clicked again', async () => {
    const api = memoryApi()
    const view = mount(<Studio t={translate('zh')} api={api} width={900} entries={allEntries} />)
    roots.push(view.root)
    await flush()
    await openWechat(view.host)
    expect(view.host.querySelector('[data-node="wx"]')?.getAttribute('aria-expanded')).toBe('true')
    await click(buttonNamed(view.host, '公众号'))
    expect(view.host.querySelector('[data-node="wx"]')?.getAttribute('aria-expanded')).toBe('false')
    expect(view.host.querySelector('[data-node="wx"] [data-page-tab]')).toBeNull()
    expect(view.host.querySelector('[data-path]')?.getAttribute('data-path')).toBe('自媒体 / 公众号 / 创作')
    await click(buttonNamed(view.host, '公众号'))
    expect(view.host.querySelector('[data-node="wx"]')?.getAttribute('aria-expanded')).toBe('true')

    await click(buttonNamed(view.host, '小红书'))
    expect(view.host.querySelector('[data-node="xhs"]')?.getAttribute('aria-expanded')).toBe('true')
    expect(view.host.querySelector('[data-path]')?.getAttribute('data-path')).toBe('自媒体 / 小红书 / 创作')
    expect(view.host.querySelector('[data-node="wx"]')?.getAttribute('aria-expanded')).toBe('true')
    await click(buttonNamed(view.host, '小红书'))
    expect(view.host.querySelector('[data-node="xhs"]')?.getAttribute('aria-expanded')).toBe('false')
    expect(view.host.querySelector('[data-node="xhs"] [data-page-tab]')).toBeNull()
    expect(view.host.querySelector('[data-path]')?.getAttribute('data-path')).toBe('自媒体 / 小红书 / 创作')
    expect(view.host.querySelector('[data-node="wx"]')?.getAttribute('aria-expanded')).toBe('true')
  })

  it('opens several domains at once without closing the others', async () => {
    const api = memoryApi()
    const view = mount(<Studio t={translate('zh')} api={api} width={900} entries={allEntries} />)
    roots.push(view.root)
    await flush()
    expect(view.host.querySelector('[data-node="office"]')?.getAttribute('aria-expanded')).toBe('true')
    await click(toggleNamed(view.host, '自媒体'))
    expect(view.host.querySelector('[data-node="media"]')?.getAttribute('aria-expanded')).toBe('true')
    // 工作台 stays expanded, including 创作.
    expect(view.host.querySelector('[data-node="office"]')?.getAttribute('aria-expanded')).toBe('true')
    expect(view.host.querySelector('[data-node="office"] [data-page-tab="create"]')).toBeTruthy()
    await click(toggleNamed(view.host, '电商'))
    expect(view.host.querySelector('[data-node="office"]')?.getAttribute('aria-expanded')).toBe('true')
    expect(view.host.querySelector('[data-node="media"]')?.getAttribute('aria-expanded')).toBe('true')
    expect(view.host.querySelector('[data-node="commerce"]')?.getAttribute('aria-expanded')).toBe('true')
    expect(buttonNamed(view.host, '写文档')).toBeUndefined()
    expect(buttonNamed(view.host, '候选池')).toBeTruthy()
    // Expanding another domain leaves the workspace where it was.
    expect(view.host.querySelector('[data-path]')?.getAttribute('data-path')).toBe('工作台 / 创作')
  })

  it('clears the selection and the canvas when the work is not on the new channel', async () => {
    const work = newWork('xhs', 'work1', '先量水槽')
    work.blocks = [createBlock('block1', 'paragraph', '原文')]
    const api = memoryApi([work])
    const view = mount(<Studio t={translate('zh')} api={api} width={900} entries={allEntries} />)
    roots.push(view.root)
    await flush()
    await expandMedia(view.host)
    await click(buttonNamed(view.host, '小红书'))
    await click(view.host.querySelector('[data-work-id="work1"]') as HTMLButtonElement)
    await click(buttonNamed(view.host, '公众号'))
    expect(view.host.querySelector('[data-page="create"]')).toBeTruthy()
    expect(view.host.querySelector('[data-empty="works"]')?.textContent).toBe('还没有作品')
    await click(buttonNamed(view.host, '小红书'))
    expect(view.host.querySelector('[data-work-id="work1"]')).toBeTruthy()
    expect(view.host.querySelector('[data-work-id="work1"]')?.getAttribute('aria-current')).toBeNull()
  })

  it('keeps a work selected when its own channel is opened again', async () => {
    const work = newWork('wx', 'wx1', '给家里挑洗碗机')
    work.blocks = [
      createBlock('block1', 'title', '给家里挑洗碗机'),
      createBlock('block2', 'paragraph', '原文'),
    ]
    const api = memoryApi([work])
    const view = mount(<Studio t={translate('zh')} api={api} width={900} entries={allEntries} />)
    roots.push(view.root)
    await flush()
    await expandMedia(view.host)
    await click(buttonNamed(view.host, '公众号'))
    await click(view.host.querySelector('[data-work-id="wx1"]') as HTMLButtonElement)
    expect(view.host.querySelector('[data-page="create"] .dsh-matrix-studio-sheet')?.textContent).toContain('给家里挑洗碗机')
    await click(buttonNamed(view.host, '公众号'))
    expect(view.host.querySelector('[data-page="create"] .dsh-matrix-studio-sheet')?.textContent).toContain('给家里挑洗碗机')
    await click(view.host.querySelector('[data-action="back-to-works"]') as HTMLButtonElement)
    expect(view.host.querySelector('[data-work-id="wx1"]')?.getAttribute('aria-current')).toBe('true')
  })

  it('creates a work on the enabled channel and reports a corrupt file', async () => {
    const fetchSpy = vi.fn(() => { throw new Error('external request') })
    vi.stubGlobal('fetch', fetchSpy)
    const api = memoryApi([], [{ id: 'broken', message: 'invalid' }])
    const view = mount(<Studio t={translate('en')} api={api} width={900} entries={allEntries} />)
    roots.push(view.root)
    await flush()
    await openWechat(view.host)
    expect(view.host.textContent).toContain('Matrix Studio')
    expect(view.host.textContent).toContain('Cannot read work broken')
    await click(buttonNamed(view.host, 'New work'))
    expect(api.created).toEqual(['wx'])
    expect(view.host.textContent).toContain('Drafting')
    expect(view.host.textContent).toContain('WeChat Official Account')
    expect(fetchSpy).not.toHaveBeenCalled()
  })

  it('opens the creation page with the session the panel minted for the work', async () => {
    const base = memoryApi()
    const seen: (string | undefined)[] = []
    const api = {
      ...base,
      async createSession() { return 'session-client-7' },
      async createWork(channel: ChannelId, _accountId?: string, sessionId?: string) {
        seen.push(sessionId)
        return base.createWork(channel)
      },
    }
    const view = mount(<Studio t={translate('zh')} api={api} width={900} entries={allEntries} />)
    roots.push(view.root)
    await flush()
    await openWechat(view.host)
    await click(buttonNamed(view.host, '新作品'))
    // The work's conversation comes from the Client Session service; the host
    // stores that id instead of minting one it can no longer mint.
    expect(seen).toEqual(['session-client-7'])
    expect(view.host.querySelector('[data-page="create"] [data-brief]')).toBeTruthy()
    expect(view.host.textContent).not.toContain('这篇作品没有保存')
  })

  it('passes the mint and the late mirror through the slot face', async () => {
    // The centre panel is mounted with the slot's `inject()` answer spread as
    // props, so anything the face forgets to pass never reaches the panel. The
    // session mint and the mirror both arrive from client services, not from
    // the remote namespace, and both are easy to drop here.
    const base = memoryApi()
    const seen: (string | undefined)[] = []
    const minted = vi.fn(async () => 'session-slot-1')
    const face = {
      t: translate('zh'),
      ...base,
      entries: allEntries,
      createSession: minted,
      async createWork(channel: ChannelId, _accountId?: string, sessionId?: string) {
        seen.push(sessionId)
        return base.createWork(channel)
      },
    }
    const view = mount(<StudioMain {...face} />)
    roots.push(view.root)
    await flush()
    await openWechat(view.host)
    await click(buttonNamed(view.host, '新作品'))
    expect(minted).toHaveBeenCalledTimes(1)
    expect(seen).toEqual(['session-slot-1'])
    expect(view.host.querySelector('[data-page="create"] [data-brief]')).toBeTruthy()
  })

  it('keeps the new work when the host cannot mint a session at all', async () => {
    const base = memoryApi()
    const api = { ...base, createSession: async () => undefined }
    const view = mount(<Studio t={translate('zh')} api={api} width={900} entries={allEntries} />)
    roots.push(view.root)
    await flush()
    await openWechat(view.host)
    await click(buttonNamed(view.host, '新作品'))
    expect(base.works.map(work => work.id)).toEqual(['made-1'])
    expect(view.host.querySelector('[data-page="create"] [data-brief]')).toBeTruthy()
    expect(view.host.textContent).not.toContain('这篇作品没有保存')
  })

  it('leaves the work table off the config page', async () => {
    const work = newWork('xhs', 'work1', '先量水槽')
    work.blocks = [createBlock('block1', 'paragraph', '原文')]
    const api = memoryApi([work])
    const view = mount(<Studio t={translate('zh')} api={api} width={900} entries={allEntries} />)
    roots.push(view.root)
    await flush()
    await openWechat(view.host)
    await click(buttonNamed(view.host, '配置'))
    expect(view.host.querySelector('[data-page="config"]')).toBeTruthy()
    expect(view.host.querySelector('[data-page="create"]')).toBeNull()
    expect(view.host.querySelector('[data-status-card]')).toBeNull()
  })

  it('shows the English later notice for closed domains', async () => {
    const api = memoryApi()
    const view = mount(<Studio t={translate('en')} api={api} width={900} entries={allEntries} />)
    roots.push(view.root)
    await flush()
    await click(buttonNamed(view.host, 'Commerce'))
    expect(buttonNamed(view.host, 'Candidate pool')).toBeTruthy()
    await click(buttonNamed(view.host, 'Candidate pool'))
    expect(view.host.textContent).toContain('Opens later')
    expect(buttonNamed(view.host, 'New work')).toBeUndefined()
    await click(buttonNamed(view.host, 'Stocks'))
    expect(view.host.querySelector('[data-domain="stock"]')).toBeTruthy()
    expect(view.host.querySelector('[data-domain-state="soon"]')?.textContent).toContain('Opens later')
    expect(buttonNamed(view.host, 'New work')).toBeUndefined()
  })

  it('renames a work without touching its blocks and deletes it after confirmation', async () => {
    const work = newWork('xhs', 'work1', '先量水槽')
    work.blocks = [createBlock('block1', 'paragraph', '原文')]
    work.evidence = [{
      id: 'evidence1',
      source: 'xhs',
      capturedAt: '2026-11-27T00:00:00.000Z',
      excerpt: '水槽宽度',
    }]
    const api = memoryApi([work])
    const view = mount(<Studio t={translate('zh')} api={api} width={900} entries={allEntries} />)
    roots.push(view.root)
    await flush()
    await expandMedia(view.host)
    await click(buttonNamed(view.host, '小红书'))
    await click(view.host.querySelector('[data-work-id="work1"]') as HTMLButtonElement)
    await click(view.host.querySelector('[data-page="create"] [data-action="edit"]') as HTMLButtonElement)
    const input = view.host.querySelector('input')
    expect(input?.getAttribute('aria-label')).toBe('作品名称')
    expect(input?.value).toBe('先量水槽')
    await typeInto(input, '  改过的标题  ')
    expect((view.host.querySelector('input') as HTMLInputElement).value).toBe('  改过的标题  ')
    await click(buttonNamed(view.host, '取消'))
    expect(view.host.querySelector('input[aria-label="作品名称"]')).toBeNull()
    expect(view.host.querySelector('[data-page="create"]')?.textContent).toContain('原文')
    expect(api.works[0].title).toBe('先量水槽')
    await click(view.host.querySelector('[data-action="back-to-works"]') as HTMLButtonElement)
    expect(view.host.querySelector('[data-work-id="work1"]')?.textContent).toContain('先量水槽')
    await click(view.host.querySelector('[data-action="edit"]') as HTMLButtonElement)
    await typeInto(view.host.querySelector('input'), '改过的标题')
    await click(buttonNamed(view.host, '保存'))
    expect(view.host.querySelector('[data-work-id="work1"]')?.textContent).toContain('改过的标题')
    expect(api.works[0].title).toBe('改过的标题')
    expect(api.works[0].status).toBe('创作中')
    expect(api.works[0].blocks).toEqual([{ id: 'block1', kind: 'paragraph', revision: 1, text: '原文' }])
    expect(api.works[0].evidence.map(item => item.excerpt)).toEqual(['水槽宽度'])
    await click(view.host.querySelector('[data-action="delete"]') as HTMLButtonElement)
    expect(buttonNamed(view.host, '确认删除')).toBeTruthy()
    expect(api.works).toHaveLength(1)
    await click(buttonNamed(view.host, '取消'))
    expect(view.host.querySelector('[data-work-id="work1"]')).toBeTruthy()
    await click(view.host.querySelector('[data-action="delete"]') as HTMLButtonElement)
    await click(buttonNamed(view.host, '确认删除'))
    expect(view.host.querySelector('[data-work-id="work1"]')).toBeNull()
    expect(view.host.textContent).toContain('还没有作品')
    expect(api.works).toEqual([])
  })

  it('restores the open catalog, page, filter, and canvas after a remount', async () => {
    const drafting = newWork('xhs', 'xhs1', '先量水槽')
    drafting.blocks = [createBlock('b1', 'paragraph', '原文')]
    const other = newWork('xhs', 'xhs2', '另一篇')
    other.status = '待确认'
    const api = memoryApi([drafting, other])
    const first = mount(<Studio t={translate('zh')} api={api} width={900} entries={allEntries} />)
    roots.push(first.root)
    await flush()
    await openWechat(first.host)
    await click(buttonNamed(first.host, '小红书'))
    await click(first.host.querySelector('[data-status-card="创作中"]') as HTMLButtonElement)
    await click(toggleNamed(first.host, '电商'))
    await click(first.host.querySelector('[data-work-id="xhs1"]') as HTMLButtonElement)
    expect(first.host.querySelector('[data-page="create"] .dsh-matrix-studio-block')?.textContent).toBe('原文')
    await act(async () => { first.root.unmount() })
    roots.pop()

    const again = mount(<Studio t={translate('zh')} api={api} width={900} entries={allEntries} />)
    roots.push(again.root)
    await flush()
    expect(again.host.querySelector('[data-path]')?.getAttribute('data-path')).toBe('自媒体 / 小红书 / 创作')
    expect(again.host.querySelector('[data-node="media"]')?.getAttribute('aria-expanded')).toBe('true')
    expect(again.host.querySelector('[data-node="wx"]')?.getAttribute('aria-expanded')).toBe('true')
    expect(again.host.querySelector('[data-node="xhs"]')?.getAttribute('aria-expanded')).toBe('true')
    expect(again.host.querySelector('[data-node="office"]')?.getAttribute('aria-expanded')).toBe('true')
    expect(again.host.querySelector('[data-node="commerce"]')?.getAttribute('aria-expanded')).toBe('true')
    expect(again.host.querySelector('[data-page="create"] .dsh-matrix-studio-block')?.textContent).toBe('原文')
    await click(again.host.querySelector('[data-action="back-to-works"]') as HTMLButtonElement)
    expect([...again.host.querySelectorAll('[data-work-id]')].map(node => node.getAttribute('data-work-id'))).toEqual(['xhs1'])
    expect(again.host.querySelector('[data-status-card="创作中"]')?.getAttribute('aria-pressed')).toBe('true')
    expect(again.host.querySelector('[data-work-id="xhs1"]')?.getAttribute('aria-current')).toBe('true')
  })

  it('returns to the first level-1 entry when the saved view cannot be read', async () => {
    studioStorage().setItem(STUDIO_VIEW_KEY, '{')
    const broken = mount(<Studio t={translate('zh')} api={memoryApi()} width={900} />)
    roots.push(broken.root)
    await flush()
    expect(broken.host.querySelector('[data-path]')?.getAttribute('data-path')).toBe('工作台 / 创作')
    expect(broken.host.querySelector('[data-node="office"]')?.getAttribute('aria-expanded')).toBe('true')
    expect(broken.host.querySelector('[data-page-tab="create"]')?.getAttribute('aria-current')).toBe('true')
    await act(async () => { broken.root.unmount() })
    roots.pop()

    studioStorage().setItem(STUDIO_VIEW_KEY, JSON.stringify({
      version: 1,
      space: { domain: 'media', channel: 'xhs', page: 'board' },
      openDomains: ['media'],
      openChannels: ['xhs'],
      lastPage: {},
      canvasOpen: false,
    }))
    const invalid = mount(<Studio t={translate('zh')} api={memoryApi()} width={900} />)
    roots.push(invalid.root)
    await flush()
    expect(invalid.host.querySelector('[data-path]')?.getAttribute('data-path')).toBe('工作台 / 创作')
    expect(invalid.host.querySelector('[data-node="office"]')?.getAttribute('aria-expanded')).toBe('true')
    expect(invalid.host.querySelector('[data-node="wx"]')).toBeNull()
    expect(invalid.host.querySelector('[data-node="xhs"]')).toBeNull()
  })

  it('opens the official account when the saved domain is hidden', async () => {
    studioStorage().setItem(STUDIO_VIEW_KEY, JSON.stringify({
      version: 1,
      space: { domain: 'stock' },
      openDomains: ['stock'],
      openChannels: [],
      lastPage: {},
      canvasOpen: false,
    }))
    // The saved domain is only "hidden" relative to a table that turns it off.
    const view = mount(<Studio t={translate('zh')} api={memoryApi()} width={900} entries={{
      media: true,
      stock: false,
      office: false,
      commerce: false,
    }} />)
    roots.push(view.root)
    await flush()
    expect(view.host.querySelector('[data-path]')?.getAttribute('data-path')).toBe('自媒体 / 公众号 / 创作')
    expect(view.host.querySelector('[data-node="stock"]')).toBeNull()
    expect(view.host.querySelector('[data-node="wx"]')?.getAttribute('aria-expanded')).toBe('true')
    expect(view.host.querySelector('[data-page-tab="create"]')?.getAttribute('aria-current')).toBe('true')
  })

  it('opens the document list when media is hidden and office is on', async () => {
    studioStorage().setItem(STUDIO_VIEW_KEY, JSON.stringify({
      version: 1,
      space: { domain: 'media', channel: 'wx', page: 'create' },
      openDomains: ['media'],
      openChannels: ['wx'],
      lastPage: {},
      canvasOpen: false,
    }))
    const view = mount(<Studio t={translate('zh')} api={memoryApi()} width={900} entries={{
      media: false,
      stock: false,
      office: true,
      commerce: false,
    }} />)
    roots.push(view.root)
    await flush()
    expect([...view.host.querySelectorAll('.dsh-matrix-studio-tree > li')].map(node => node.getAttribute('data-node'))).toEqual(['office'])
    expect(view.host.querySelector('[data-path]')?.getAttribute('data-path')).toBe('工作台 / 创作')
    expect(view.host.querySelector('[data-domain-state="soon"]')).toBeNull()
    expect(view.host.querySelector('[data-node="office"]')?.getAttribute('aria-expanded')).toBe('true')
    expect(view.host.querySelector('[data-node="office"] [data-page-tab="create"]')).toBeTruthy()
    expect(buttonNamed(view.host, '写文档')).toBeUndefined()
    expect(buttonNamed(view.host, '新建文档')).toBeTruthy()
    expect(view.host.querySelector('[data-page]')?.textContent).toContain('写下第一篇文档')
    expect(view.host.querySelector('[data-channel]')?.getAttribute('data-channel')).toBe('doc')
    const desk = view.host.querySelector('.dsh-matrix-studio-desk') as HTMLElement
    expect(buttonNamed(desk, '新作品')).toBeUndefined()
    expect(buttonNamed(desk, '配置')).toBeUndefined()
  })

  it('opens the stock later notice without a second level when stock is the first entry', async () => {
    studioStorage().setItem(STUDIO_VIEW_KEY, JSON.stringify({
      version: 1,
      space: { domain: 'media', channel: 'wx', page: 'create' },
      openDomains: ['media'],
      openChannels: ['wx'],
      lastPage: {},
      canvasOpen: false,
    }))
    const view = mount(<Studio t={translate('zh')} api={memoryApi()} width={900} entries={{
      media: false,
      stock: true,
      office: false,
      commerce: false,
    }} />)
    roots.push(view.root)
    await flush()
    expect(view.host.querySelector('[data-path]')?.getAttribute('data-path')).toBe('股票')
    expect(view.host.querySelector('[data-domain="stock"]')).toBeTruthy()
    expect(view.host.querySelector('[data-node="stock"]')?.getAttribute('aria-expanded')).toBeNull()
    expect(view.host.querySelector('[data-domain-state="soon"]')?.textContent?.trim()).toBe('稍后开放')
    expect(view.host.querySelector('[data-node="media"]')).toBeNull()
    expect(view.host.querySelector('[data-page]')).toBeNull()
    const desk = view.host.querySelector('.dsh-matrix-studio-desk') as HTMLElement
    expect(buttonNamed(desk, '新作品')).toBeUndefined()
    expect(buttonNamed(desk, '配置')).toBeUndefined()
  })

  it('draws the brand and an empty catalog when every entry is off', async () => {
    studioStorage().setItem(STUDIO_VIEW_KEY, JSON.stringify({
      version: 1,
      space: { domain: 'stock' },
      openDomains: ['stock'],
      openChannels: [],
      lastPage: {},
      canvasOpen: false,
    }))
    const view = mount(<Studio t={translate('zh')} api={memoryApi()} width={900} entries={{
      media: false,
      stock: false,
      office: false,
      commerce: false,
    }} />)
    roots.push(view.root)
    await flush()
    expect(view.host.querySelector('[data-studio="shell"]')).toBeTruthy()
    expect(view.host.textContent).toContain('矩阵工坊')
    expect([...view.host.querySelectorAll('.dsh-matrix-studio-tree > li')]).toEqual([])
    expect(view.host.querySelector('[data-path]')).toBeNull()
    expect(view.host.querySelector('[data-domain-state]')).toBeNull()
    expect(view.host.querySelector('[data-page]')).toBeNull()
  })
})
