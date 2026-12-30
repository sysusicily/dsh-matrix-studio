/**
 * Centre-column shell. It does not read a chat session: the left-sidebar row
 * opens this panel on its own. The catalog on the left is a tree of at most three
 * levels; the workspace on the right shows one page of the selected node.
 * Config is page state, not work state.
 */
import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from 'react'
import type { AdapterFailure, AdapterOutcome, WxAccountSummary } from '../shared/adapter.js'
import { isPlaceholderChannel, pagesFor, type ChannelId, type MediaChannelId, type Domain, type DomainId, type PageId } from '../shared/domain.js'
import { domains } from '../modules/index.js'
import type { AcceptOutcome } from '../shared/patch.js'
import { WORK_TITLE_MAX, type BriefInput, type Patch, type Work, type WorkStatus } from '../shared/work.js'
import { DEFAULT_ARTICLE_THEME } from '../shared/article.js'
import { themeForCertificate } from '../shared/style-certificate.js'
import { diffBlocks } from '../shared/markdown-blocks.js'
import type { VersionSummary, VersionView } from '../shared/version.js'
import { budgetMaterials, estimatePromptChars, type MaterialExcerpt, type MaterialFailure, type MaterialRequest } from '../shared/material.js'
import type { ToolStatusReport } from '../shared/tool-status.js'
import type { StudioApi } from './api.js'
import { BoardPage } from './board.js'
import { DocCanvas } from './doc-canvas.js'
import { DocList, NewDocDialog, OpenDocDialog } from './doc-list.js'
import { BriefCard, turnPrompt } from './brief.js'
import { SourcesPage } from './sources.js'
import { CreationCanvas, type CoverUpload, type PublishControls } from './canvas.js'
import { Glyph, type GlyphName } from './glyphs.js'
import { StudioIcon } from './Icon.js'
import { layoutForWidth, type StudioLayout } from './layout.js'
import type { StudioKey } from './locales.js'
import { ensureStyles } from './styles.js'
import { DOMAIN_ORDER, moduleEntries, visibleDomainIds, type ModuleEntries } from './entries.js'
import { readStudioView, writeStudioView, type StudioSpace as Space, type StudioView } from './view-state.js'
import { readWxConfigView, writeWxConfigView } from './wx-config-state.js'
import { WxSettingsDrawer, type WxSettingsTab } from './wx-settings-drawer.js'
import { WxWorkList } from './wx-work-list.js'
import { WxArticleStudio } from './wx-article-studio.js'
import { WxTietuStudio } from './wx-tietu-studio.js'
import { WxPushModal } from './wx-push-modal.js'
import { applyObjectiveReplacements, scanWxCompliance } from '../shared/wx-compliance.js'
import { sanitizeWechatHtml, workToWechatHtml } from '../shared/article.js'
import { sanitizeTietuPlainText, extractHashtags } from '../shared/tietu.js'
import { DEFAULT_WX_SKILL_STATE, type WxBuiltinSkillState } from '../shared/wx-skill.js'
import { wxTypeOf, type TietuSkinId, type WxContentType } from '../shared/work.js'

type Translate = (key: StudioKey, params?: Record<string, unknown>) => string

const DOMAIN_LABEL: Record<DomainId, StudioKey> = {
  media: 'domainMedia',
  commerce: 'domainCommerce',
  office: 'domainOffice',
  stock: 'domainStock',
}

const CHANNEL_LABEL: Record<ChannelId, StudioKey> = {
  xhs: 'channelXhs',
  wx: 'channelWx',
  doc: 'channelDoc',
}

const PAGE_LABEL: Record<PageId, StudioKey> = {
  config: 'pageConfig',
  create: 'pageCreate',
  sources: 'pageSources',
  board: 'pageBoard',
  'wx-article': 'pageWxArticle',
  'wx-tietu': 'pageWxTietu',
}

const DOMAIN_GLYPH: Record<DomainId, GlyphName> = {
  media: 'media',
  commerce: 'commerce',
  office: 'office',
  stock: 'stock',
}

const CHANNEL_GLYPH: Record<ChannelId, GlyphName> = {
  xhs: 'xhs',
  wx: 'wx',
  doc: 'file',
}

const PAGE_GLYPH: Record<PageId, GlyphName> = {
  config: 'config',
  create: 'create',
  sources: 'plug',
  board: 'board',
  'wx-article': 'wx-article',
  'wx-tietu': 'wx-tietu',
}

const STATUS_LABEL: Record<WorkStatus, StudioKey> = {
  创作中: 'statusDrafting',
  待确认: 'statusPending',
  已交付: 'statusDelivered',
  待复核: 'statusReview',
}

/** Counting and filtering order for the work board. */
const STATUS_ORDER: readonly WorkStatus[] = ['创作中', '待确认', '已交付', '待复核']

function domainInOrder(id: DomainId): Domain | undefined {
  return domains.find(item => item.id === id)
}

/** The domain a channel belongs to. The catalog only shows channels under their own domain. */
function domainOfChannel(channel: ChannelId): DomainId | undefined {
  return domains.find(item => item.channels.includes(channel))?.id
}

/**
 * 工作台 has one workspace. Its pages sit on the domain, so the catalog
 * does not draw the channel name between 工作台 and 创作.
 */
function pagesSitOnDomain(domain: Domain): boolean {
  return domain.id === 'office'
}

/** Expanding a node leaves its siblings alone. */
function toggled<T>(list: readonly T[], item: T): readonly T[] {
  return list.includes(item) ? list.filter(entry => entry !== item) : [...list, item]
}

function withItem<T>(list: readonly T[], item: T): readonly T[] {
  return list.includes(item) ? list : [...list, item]
}

export interface StudioProps {
  t: Translate
  api: StudioApi
  /** Centre column opened from the left sidebar. */
  host?: 'main'
  /** Measured width override. Tests pass this so the layout does not wait on the viewport. */
  width?: number
  /** Level-1 entries to draw. Tests pass another table; the build reads `modules.config`. */
  entries?: ModuleEntries
  /**
   * The document canvas' chat column: the host's own Conversation, mounted for
   * one work by the studio's registered seat. Absent on a host without one.
   */
  renderChat?: (owner: { workId: string; sessionId: string; zh: boolean }) => ReactNode
}

type StudioInjected = { t: Translate } & StudioApi & {
  /** Declared child seat for the document chat column. */
  renderSlot?: (key: 'dsh-matrix-studio.doc-chat', owner: { workId: string; sessionId: string; zh: boolean }) => ReactNode
  /** Level-1 entries to draw. Tests pass another table; the build reads `modules.config`. */
  entries?: ModuleEntries
}

/** Centre page. The slot passes locale `t` and the remote methods; a session id is not required. */
export function StudioMain(injected: StudioInjected): ReactNode {
  const {
    t, listWorks, createWork, createSession, ensureSession, addEvidence, saveBrief, adoptVersion, listVersions, getVersion, copyWork,
    cachedToolStatus, restoreVersion,
    addMaterial, removeMaterial, listMaterials, resolveLink, toolStatus, renameWork, deleteWork, acceptPatch, completeTurn, callAdapter,
    renderSlot, entries,
  } = injected
  const latest = useRef(injected)
  latest.current = injected
  const api = useMemo<StudioApi>(
    () => ({
      ...injected,
      // The mirror and the plugin opener are read through the latest injected
      // object: both are optional and settle after the panel mounts, so a
      // snapshot taken here would freeze them at their first, empty answer.
      get mirror() { return latest.current.mirror },
      get openPlugins() { return latest.current.openPlugins },
    }),
    [
      injected.rebindDocSession, injected.listDocFormats, injected.createDocWork, injected.fetchDocHtml, injected.importDocWork, injected.importMarkdownWork, injected.readDoc, injected.saveDocBlocks, injected.saveDocStructure,
      injected.prepareDocTurn, injected.cancelDocTurn, injected.importDocImage, injected.getDocAsset, injected.getDocThumbnail, injected.prepareDocImages,
      injected.applyDocPatch, injected.adoptDoc, injected.listDocVersions, injected.getDocVersion, injected.restoreDocVersion, injected.exportDoc,
      injected.createWxWork, injected.saveWxArticle, injected.saveWxCover, injected.saveWxTietu, injected.renderTietuCards, injected.importTietuImage, injected.readWxAsset, injected.convertWxWork,
      listWorks, createWork, createSession, ensureSession, addEvidence, saveBrief, adoptVersion, listVersions, getVersion, copyWork,
      cachedToolStatus, restoreVersion,
      addMaterial, removeMaterial, listMaterials, resolveLink, toolStatus, renameWork, deleteWork, acceptPatch, completeTurn, callAdapter,
    ],
  )
  return <Studio t={t} api={api} host="main" {...(entries === undefined ? {} : { entries })} {...(renderSlot === undefined ? {} : {
    renderChat: (owner: { workId: string; sessionId: string; zh: boolean }) =>
      renderSlot('dsh-matrix-studio.doc-chat', owner),
  })} />
}

export function Studio({ t, api, host, width, entries, renderChat }: StudioProps): ReactNode {
  ensureStyles()
  const shown = entries ?? moduleEntries
  const rootRef = useRef<HTMLDivElement>(null)
  const beforeLeaveDoc = useRef<(() => Promise<boolean>) | undefined>()
  const measured = useWidth(rootRef, width)
  const layout: StudioLayout = layoutForWidth(width ?? measured)
  const rootClass = host === 'main' ? 'dsh-matrix-studio dsh-matrix-studio-main' : 'dsh-matrix-studio'
  /**
   * Opens the first level-1 entry this build still shows. 工作台 lands on
   * 创作; 自媒体 lands on 公众号 / 创作, with that branch expanded. A later
   * visit resumes the catalog, page, filter, and open work when that domain
   * is still shown.
   */
  const [restored] = useState<StudioView>(() => readStudioView(shown))
  const [space, setSpace] = useState<Space>(restored.space)
  /** Expanded nodes. Domains and channels open independently; opening one leaves the others alone. */
  const [openDomains, setOpenDomains] = useState<readonly DomainId[]>(restored.openDomains)
  const [openChannels, setOpenChannels] = useState<readonly ChannelId[]>(restored.openChannels)
  /** The page each channel was last left on. A channel not opened yet starts on 创作. */
  const [lastPage, setLastPage] = useState<Partial<Record<ChannelId, PageId>>>(restored.lastPage)
  /** Whether the creation canvas replaces the work table. Never written onto a work. */
  const [canvasOpen, setCanvasOpen] = useState(restored.canvasOpen)
  /** Whether the left Matrix Studio catalog panel is collapsed into an icon rail. */
  const [catalogCollapsed, setCatalogCollapsed] = useState(restored.catalogCollapsed === true)
  const [catalogWidth, setCatalogWidth] = useState<number>(restored.catalogWidth ?? 220)
  const [catalogResizing, setCatalogResizing] = useState(false)
  const [statusFilter, setStatusFilter] = useState<WorkStatus | undefined>(restored.statusFilter)
  const [works, setWorks] = useState<Work[]>([])
  const [errors, setErrors] = useState<{ id: string; message: string }[]>([])
  const [loading, setLoading] = useState(true)
  const [loadFailed, setLoadFailed] = useState(false)
  const [reload, setReload] = useState(0)
  const [newDoc, setNewDoc] = useState(false)
  const [openDoc, setOpenDoc] = useState(false)
  const [freshDocId, setFreshDocId] = useState<string>()
  const [selectedId, setSelectedId] = useState<string | undefined>(restored.selectedId)
  const [notice, setNotice] = useState<string | undefined>(undefined)
  const [editingId, setEditingId] = useState<string | undefined>(undefined)
  const [draftTitle, setDraftTitle] = useState('')
  const [confirmId, setConfirmId] = useState<string | undefined>(undefined)
  const [wxAccountId, setWxAccountId] = useState<string | undefined>(restored.wxAccountId)
  const [wxAccounts, setWxAccounts] = useState<readonly WxAccountSummary[] | undefined>(undefined)
  const [wxAccountOutcome, setWxAccountOutcome] = useState<AdapterOutcome | undefined>(undefined)
  const [wxSettingsOpen, setWxSettingsOpen] = useState(false)
  const [wxSettingsTab, setWxSettingsTab] = useState<WxSettingsTab>('accounts')
  const [wxPushOpen, setWxPushOpen] = useState(false)
  const [wxSkill, setWxSkill] = useState<WxBuiltinSkillState>(DEFAULT_WX_SKILL_STATE)
  const [accountMenu, setAccountMenu] = useState(false)
  const [addingAccount, setAddingAccount] = useState(false)
  /** Versions of the work currently open in the canvas. Keyed by work id in memory only. */
  const [versions, setVersions] = useState<readonly VersionSummary[]>([])
  const [versionsLoading, setVersionsLoading] = useState(false)
  const [versionsError, setVersionsError] = useState<string | undefined>(undefined)
  const [materialError, setMaterialError] = useState<string | undefined>(undefined)
  const [addingMaterial, setAddingMaterial] = useState(false)
  /** Material bodies trimmed to the prompt budget, refreshed when the set changes. */
  const [materials, setMaterials] = useState<readonly MaterialExcerpt[]>([])
  /** The last tool report, read once so the Sources page paints before it rechecks. */
  const [toolCache, setToolCache] = useState<ToolStatusReport | undefined>(undefined)
  const busy = useRef(false)
  /** The primary create action is waiting on the roster or the host. */
  const [creating, setCreating] = useState(false)
  /**
   * One roster read per account id, shared by the header effect and the create
   * action. Reading it costs a WeChat probe, so a click must not start a second
   * one while the first is still pending.
   */
  const rosterQuery = useRef<{ key: string; pending: Promise<AdapterOutcome> } | undefined>(undefined)
  const domainsInOrder = visibleDomainIds(DOMAIN_ORDER, shown)
    .map(domainInOrder)
    .filter((item): item is Domain => item !== undefined)
  const domain = domainsInOrder.find(item => item.id === space.domain)
  const channel = space.channel
  const page = channel === undefined ? undefined : space.page
  const rosterReady = wxAccounts !== undefined
  const visible = channel === undefined ? [] : works.filter(work => {
    if (work.channel !== channel) return false
    if (channel === 'wx' && rosterReady && wxAccountId !== undefined) {
      return work.accountId === wxAccountId || work.accountId === undefined
    }
    return true
  })
  const selected = visible.find(work => work.id === selectedId)
  const listed = statusFilter === undefined ? visible : visible.filter(work => work.status === statusFilter)
  const isCreationPage = page === 'create' || page === 'wx-article' || page === 'wx-tietu'
  const restoringCanvas = canvasOpen && isCreationPage && selected === undefined && selectedId !== undefined && loading
  const canvas = canvasOpen && isCreationPage && selected !== undefined
  // Document creation attempts binding once; DocTalk offers explicit binding or recovery afterwards.
  const unboundId = canvas && selected !== undefined && selected.channel !== 'doc' && selected.sessionId === undefined
    ? selected.id
    : undefined

  useEffect(() => {
    if (unboundId === undefined) return
    let cancel = false
    void (async () => {
      // The Client Session service mints the conversation; a host without one
      // answers nothing and the page shows the missing-session notice instead.
      const created = api.createSession === undefined
        ? undefined
        : await api.createSession().catch(() => undefined)
      if (cancel) return
      try {
        const next = await api.ensureSession(unboundId, created)
        if (cancel || next.sessionId === undefined) return
        const bound = next.sessionId
        setWorks(current => current.map(item => (
          item.id === next.id && item.sessionId === undefined ? { ...item, sessionId: bound } : item
        )))
      } catch {
        if (!cancel) setNotice(t('sessionMissing'))
      }
    })()
    return () => { cancel = true }
  }, [api, unboundId, t])

  useEffect(() => {
    let cancel = false
    void api.listWorks().then(list => {
      if (cancel) return
      setLoadFailed(false)
      setWorks(list.works)
      setErrors(list.errors)
      setLoading(false)
    }, () => {
      if (cancel) return
      setLoadFailed(true)
      setLoading(false)
      setNotice(t('noProfile'))
    })
    return () => { cancel = true }
  }, [api, t, reload])

  useEffect(() => {
    writeStudioView({
      space,
      openDomains,
      openChannels,
      lastPage,
      canvasOpen,
      ...(selectedId !== undefined ? { selectedId } : {}),
      ...(statusFilter !== undefined ? { statusFilter } : {}),
      ...(wxAccountId !== undefined ? { wxAccountId } : {}),
      ...(catalogCollapsed ? { catalogCollapsed: true } : {}),
      ...(catalogWidth !== 220 ? { catalogWidth } : {}),
    })
  }, [space, openDomains, openChannels, lastPage, canvasOpen, selectedId, statusFilter, wxAccountId, catalogCollapsed, catalogWidth])

  /**
   * Read the official-account roster for one account id. The header effect and
   * the create action share the pending read, so clicking 新作品 while the
   * roster is still loading does not start a second probe or invent an account.
   */
  function rosterFor(accountId: string | undefined): Promise<AdapterOutcome> {
    const key = accountId ?? ''
    const cached = rosterQuery.current
    if (cached !== undefined && cached.key === key) return cached.pending
    const pending = api.callAdapter('wx', 'loginStatus', key.length > 0 ? JSON.stringify({ accountId }) : '')
    rosterQuery.current = { key, pending }
    pending.catch(() => {
      if (rosterQuery.current?.pending === pending) rosterQuery.current = undefined
    })
    return pending
  }

  useEffect(() => {
    if (channel !== 'wx' || !api.wxSkillState) return undefined
    let cancel = false
    void api.wxSkillState().then(state => {
      if (!cancel) setWxSkill(state)
    }).catch(() => undefined)
    return () => { cancel = true }
  }, [api, channel])

  function toggleWxSkill(enabled: boolean): void {
    setWxSkill(prev => ({ ...prev, enabled }))
    if (api.setWxSkillEnabled) {
      void api.setWxSkillEnabled(enabled).then(setWxSkill).catch(() => undefined)
    }
  }

  useEffect(() => {
    if (channel !== 'wx') return undefined
    let cancel = false
    void rosterFor(wxAccountId).then(result => {
      if (cancel) return
      setWxAccountOutcome(result)
      if (result.accounts === undefined) return
      setWxAccounts(result.accounts)
      const known = result.accountId !== undefined && result.accounts.some(item => item.id === result.accountId)
        ? result.accountId
        : result.accounts[0]?.id
      setWxAccountId(current => {
        if (current !== undefined && result.accounts?.some(item => item.id === current)) return current
        return known
      })
    }, () => undefined)
    return () => { cancel = true }
  }, [api, channel, wxAccountId])

  useEffect(() => {
    if (loading || selectedId === undefined) return
    if (works.some(work => work.id === selectedId)) return
    setSelectedId(undefined)
    setCanvasOpen(false)
  }, [loading, works, selectedId])

  if (domainsInOrder.length === 0) {
    return (
      <div
        ref={rootRef}
        className={rootClass}
        data-studio="shell"
        data-layout={layout}
        data-session="none"
      >
        <div className="dsh-matrix-studio-shell">
          <Catalog
            t={t}
            space={space}
            openDomains={openDomains}
            openChannels={openChannels}
            domainsInOrder={domainsInOrder}
            collapsed={catalogCollapsed}
            onToggleCollapse={() => setCatalogCollapsed(v => !v)}
            onDomain={() => undefined}
            onToggleDomain={() => undefined}
            onChannel={() => undefined}
            onToggleChannel={() => undefined}
            onStage={() => undefined}
            onPage={() => undefined}
          />
          <div className="dsh-matrix-studio-desk" />
        </div>
      </div>
    )
  }

  if (domain === undefined) return null
  const activeDomain = domain

  function applyRoster(result: AdapterOutcome): void {
    setWxAccountOutcome(result)
    if (result.accounts === undefined) return
    const accounts = result.accounts
    setWxAccounts(accounts)
    setWxAccountId(current => {
      if (accounts.length === 0) return undefined
      if (result.accountId !== undefined && accounts.some(item => item.id === result.accountId)) return result.accountId
      if (current !== undefined && accounts.some(item => item.id === current)) return current
      return accounts[0]?.id
    })
  }

  function chooseAccount(id: string): void {
    setAccountMenu(false)
    setWxAccountId(id)
    const open = works.find(work => work.id === selectedId)
    if (open !== undefined && open.accountId !== undefined && open.accountId !== id) setCanvasOpen(false)
  }

  async function create(): Promise<void> {
    if (!activeDomain.enabled || channel === undefined || busy.current) return
    if (channel === 'doc') {
      setNotice(undefined)
      setNewDoc(true)
      return
    }
    busy.current = true
    setCreating(true)
    setNotice(undefined)
    try {
      let accountId = wxAccountId
      if (channel === 'wx') {
        let accounts = wxAccounts
        const known = accountId !== undefined && accounts?.some(item => item.id === accountId) === true
        if (!rosterReady || !known) {
          // The header may still be probing, or the stored id may be gone. Read
          // the roster before writing, so a new work is never saved without the
          // account the roster requires.
          const result = await rosterFor(accountId)
          if (result.accounts !== undefined) {
            accounts = result.accounts
            applyRoster(result)
            accountId = result.accountId !== undefined && accounts.some(item => item.id === result.accountId)
              ? result.accountId
              : accounts.some(item => item.id === wxAccountId)
                ? wxAccountId
                : accounts[0]?.id
          }
        }
        if (accounts !== undefined && accounts.length === 0) {
          setAddingAccount(true)
          return
        }
      }
      // Mint the conversation before the work is written, so the creation page
      // opens with a session to talk to. A host that cannot mint one still gets
      // the work; the page then offers to bind a conversation on its own.
      const sessionId = api.createSession === undefined
        ? undefined
        : await api.createSession().catch(() => undefined)
      const work = await api.createWork(channel, channel === 'wx' ? accountId : undefined, sessionId)
      setWorks(current => [...current, work])
      setSelectedId(work.id)
      setEditingId(undefined)
      setConfirmId(undefined)
      setCanvasOpen(true)
    } catch {
      setNotice(t('createFailed'))
    } finally {
      busy.current = false
      setCreating(false)
    }
  }

  /**
   * Move to a channel. A work stays selected only when it belongs to that channel.
   * The channel already on screen collapses instead, and the workspace stays.
   */
  function openChannelOf(next: ChannelId): void {
    if (isPlaceholderChannel(next)) {
      const nextDomain = domainOfChannel(next)
      setSpace(current => ({
        domain: nextDomain ?? current.domain,
        channel: next,
      }))
      setCanvasOpen(false)
      setSelectedId(undefined)
      setNotice(undefined)
      return
    }
    if (next === channel && openChannels.includes(next)) {
      setOpenChannels(current => toggled(current, next))
      return
    }
    const nextDomain = domainOfChannel(next)
    const allowed = pagesFor(next)
    const fallbackPage: PageId = allowed[0] ?? 'create'
    const remembered = lastPage[next]
    setSpace(current => ({
      domain: nextDomain ?? current.domain,
      channel: next,
      page: remembered !== undefined && allowed.includes(remembered) ? remembered : fallbackPage,
    }))
    setOpenChannels(current => withItem(current, next))
    if (next !== channel) setNotice(undefined)
    setEditingId(undefined)
    setConfirmId(undefined)
    setStatusFilter(undefined)
    const kept = works.find(item => item.id === selectedId)
    if (kept?.channel !== next) {
      setSelectedId(undefined)
      setCanvasOpen(false)
    }
  }

  /** A node with children only expands or collapses. The workspace stays put. */
  function toggleDomain(id: DomainId): void {
    setOpenDomains(current => toggled(current, id))
  }

  /** The pages of one channel expand on their own; other channels keep their state. */
  function toggleChannel(id: ChannelId): void {
    setOpenChannels(current => toggled(current, id))
  }

  /**
   * Level-1 row: a node with children toggles. A node without children has
   * nothing to expand, so it moves the workspace to its later notice.
   */
  function chooseDomain(next: Domain | undefined, id: DomainId): void {
    const hasChildren = next !== undefined && (next.channels.length > 0 || next.stages.length > 0)
    if (hasChildren) {
      toggleDomain(id)
      return
    }
    setSpace({ domain: id })
    setEditingId(undefined)
    setConfirmId(undefined)
    setCanvasOpen(false)
  }

  function openStage(next: DomainId, stage: string): void {
    setSpace({ domain: next, stage })
    setEditingId(undefined)
    setConfirmId(undefined)
    setCanvasOpen(false)
  }

  function openPage(nextChannel: ChannelId, next: PageId): void {
    if (nextChannel !== channel || (nextChannel === 'wx' && next !== page)) {
      setStatusFilter(undefined)
      setSelectedId(undefined)
      setCanvasOpen(false)
      setNotice(undefined)
    }
    const nextDomain = domainOfChannel(nextChannel)
    setSpace(current => ({
      domain: nextDomain ?? current.domain,
      channel: nextChannel,
      page: next,
    }))
    setLastPage(current => ({ ...current, [nextChannel]: next }))
    setEditingId(undefined)
    setConfirmId(undefined)
  }

  /** Create a WeChat Article or Tietu work (allowed offline even before binding AppID/AppSecret). */
  async function createWxTypedWork(
    mode: WxContentType,
    input: { title: string; topic: string; themeId?: string; skinId?: TietuSkinId; confirmOutline: boolean },
  ): Promise<void> {
    setNotice(undefined)
    const sessionId = api.createSession === undefined
      ? undefined
      : await api.createSession().catch(() => undefined)
    const cleanTopic = input.topic.trim()
    let created: Work
    if (api.createWxWork) {
      created = await api.createWxWork(mode, input.title, wxAccountId, sessionId, {
        ...(input.themeId ? { themeId: input.themeId } : {}),
        ...(input.skinId ? { skinId: input.skinId } : {}),
        ...(cleanTopic.length > 0 ? { brief: { topic: cleanTopic } } : {}),
      })
    } else {
      created = await api.createWork('wx', wxAccountId, sessionId)
    }
    if (!created.sessionId && api.ensureSession) {
      created = await api.ensureSession(created.id).catch(() => created)
    }
    setWorks(current => [created, ...current])
    setSelectedId(created.id)
    setCanvasOpen(true)
  }

  /** One-click Article <-> Tietu cross-format conversion, keeping original untouched. */
  async function convertWxWork(workId: string, target: WxContentType): Promise<void> {
    setNotice(undefined)
    const sessionId = api.createSession === undefined
      ? undefined
      : await api.createSession().catch(() => undefined)
    let converted: Work
    if (api.convertWxWork) {
      converted = await api.convertWxWork(workId, target, sessionId)
    } else {
      converted = await api.copyWork(workId, sessionId)
    }
    const targetPage: PageId = target === 'tietu' ? 'wx-tietu' : 'wx-article'
    setWorks(current => [converted, ...current])
    setSpace({ domain: 'media', channel: 'wx', page: targetPage })
    setLastPage(current => ({ ...current, wx: targetPage }))
    setSelectedId(converted.id)
    setCanvasOpen(true)
  }

  async function quickFixSelectedCompliance(): Promise<void> {
    if (!selected) return
    if (wxTypeOf(selected) === 'tietu' && selected.tietu && api.saveWxTietu) {
      const report = scanWxCompliance({
        mode: 'tietu',
        title: selected.tietu.shortTitle,
        plainText: selected.tietu.description,
        ...(wxAccountOutcome?.customForbiddenWords ? { customForbiddenWords: wxAccountOutcome.customForbiddenWords } : {}),
      })
      const fixedTitle = applyObjectiveReplacements(selected.tietu.shortTitle, report.issues)
      const fixedDesc = sanitizeTietuPlainText(applyObjectiveReplacements(selected.tietu.description, report.issues))
      const updated = await api.saveWxTietu(selected.id, {
        ...selected.tietu,
        shortTitle: fixedTitle,
        description: fixedDesc,
        tags: extractHashtags(fixedDesc),
      })
      replaceWork(updated)
    } else if (api.saveWxArticle) {
      const html = workToWechatHtml(selected, selected.articleThemeId)
      const report = scanWxCompliance({
        mode: 'article',
        title: selected.title,
        html,
        ...(wxAccountOutcome?.customForbiddenWords ? { customForbiddenWords: wxAccountOutcome.customForbiddenWords } : {}),
      })
      const fixedTitle = applyObjectiveReplacements(selected.title, report.issues)
      const fixedHtml = sanitizeWechatHtml(applyObjectiveReplacements(html, report.issues), selected.articleThemeId)
      const updated = await api.saveWxArticle(selected.id, { title: fixedTitle, articleHtml: fixedHtml })
      replaceWork(updated)
    }
  }

  function selectWork(id: string): void {
    if (editingId !== undefined && editingId !== id) setEditingId(undefined)
    if (confirmId !== undefined && confirmId !== id) setConfirmId(undefined)
    setSelectedId(id)
  }

  /** Opening a work replaces the table with its canvas; the catalog stays where it is. */
  function openCanvas(id: string): void {
    setFreshDocId(undefined)
    selectWork(id)
    setCanvasOpen(true)
  }

  function closeCanvas(): void {
    if (selected?.channel === 'doc') {
      // The editor commits body changes independently of title and session changes.
      void api.listDocVersions(selected.id).then(([latest]) => {
        if (!latest) return
        setWorks(current => current.map(item => item.id === selected.id && (!item.updatedAt || item.updatedAt < latest.updatedAt)
          ? { ...item, updatedAt: latest.updatedAt } : item))
      }, () => { /* Keep the last known timestamp while offline. */ })
    }
    setFreshDocId(undefined)
    setCanvasOpen(false)
  }

  function chooseStatus(status: WorkStatus): void {
    setStatusFilter(current => current === status ? undefined : status)
  }

  function beginEdit(work: Work): void {
    setNotice(undefined)
    setConfirmId(undefined)
    setSelectedId(work.id)
    if (editingId === work.id) return
    setDraftTitle(work.title)
    setEditingId(work.id)
  }

  function cancelEdit(): void {
    setEditingId(undefined)
    setDraftTitle('')
  }

  async function saveTitle(): Promise<void> {
    if (editingId === undefined || busy.current) return
    busy.current = true
    setNotice(undefined)
    try {
      const title = channel === 'doc' ? draftTitle.trim() || t('docUntitled') : draftTitle
      const work = await api.renameWork(editingId, title)
      setWorks(current => current.map(item => item.id === work.id ? work : item))
      setEditingId(undefined)
      setDraftTitle('')
    } catch {
      setNotice(t('renameFailed'))
    } finally {
      busy.current = false
    }
  }

  function askDelete(work: Work): void {
    setNotice(undefined)
    setEditingId(undefined)
    setSelectedId(work.id)
    setConfirmId(work.id)
  }

  function cancelDelete(): void {
    setConfirmId(undefined)
  }

  async function confirmDelete(id: string): Promise<void> {
    if (busy.current) return
    busy.current = true
    setNotice(undefined)
    try {
      await api.deleteWork(id)
      setWorks(current => current.filter(item => item.id !== id))
      setSelectedId(current => current === id ? undefined : current)
      setConfirmId(undefined)
      setEditingId(current => current === id ? undefined : current)
    } catch {
      setNotice(t('deleteFailed'))
    } finally {
      busy.current = false
    }
  }

  function replaceWork(work: Work): void {
    setWorks(current => current.map(item => item.id === work.id ? work : item))
  }

  /** Read the version list for the work now on screen. Failures stay local to the strip. */
  async function loadVersions(workId: string): Promise<void> {
    setVersionsLoading(true)
    setVersionsError(undefined)
    try {
      setVersions(await api.listVersions(workId))
    } catch {
      setVersions([])
      setVersionsError(t('versionListFailed'))
    } finally {
      setVersionsLoading(false)
    }
  }

  /** Adopt one answer, then refresh the body and the strip together. */
  async function adoptVersion(workId: string, markdown: string): Promise<void> {
    setNotice(undefined)
    try {
      const outcome = await api.adoptVersion(workId, markdown)
      replaceWork(outcome.work)
      await loadVersions(workId)
    } catch {
      setNotice(t('adoptFailed'))
    }
  }

  /** Restore an older version as a new one; history is not rewritten. */
  async function restoreVersion(workId: string, n: number): Promise<void> {
    setNotice(undefined)
    try {
      const outcome = await api.restoreVersion(workId, n)
      replaceWork(outcome.work)
      await loadVersions(workId)
    } catch {
      setNotice(t('versionRestoreFailed'))
    }
  }

  /** Read one stored version for the read-only view. It never touches the body. */
  async function readVersion(workId: string, n: number): Promise<VersionView | undefined> {
    try {
      return await api.getVersion(workId, n)
    } catch {
      setNotice(t('versionListFailed'))
      return undefined
    }
  }

  /** The cached tool report, read the first time the Sources page is reached. */
  const toolCacheRead = useRef(false)
  useEffect(() => {
    if (page !== 'sources' || toolCacheRead.current || api.cachedToolStatus === undefined) return
    toolCacheRead.current = true
    let cancel = false
    void api.cachedToolStatus().then(cached => {
      if (!cancel && cached !== undefined) setToolCache(cached)
    }).catch(() => undefined)
    return () => { cancel = true }
  }, [page, api])

  /** Copy a delivered work into a fresh 创作中 work and open it. */
  async function copyWork(workId: string): Promise<void> {
    setNotice(undefined)
    try {
      const sessionId = api.createSession === undefined
        ? undefined
        : await api.createSession().catch(() => undefined)
      const copy = await api.copyWork(workId, sessionId)
      setWorks(current => [copy, ...current])
      setSelectedId(copy.id)
      setCanvasOpen(true)
    } catch {
      setNotice(t('copyFailed'))
    }
  }

  /** Give a work whose session vanished a new one, without pretending it is the old one. */
  async function rebuildSession(workId: string): Promise<void> {
    setNotice(undefined)
    try {
      const sessionId = api.createSession === undefined
        ? undefined
        : await api.createSession().catch(() => undefined)
      const next = await api.ensureSession(workId, sessionId)
      replaceWork(next)
    } catch {
      setNotice(t('turnFailed'))
    }
  }

  /** Fetch and attach one material. The card shows the failure; nothing is written on error. */
  async function addMaterial(workId: string, request: MaterialRequest): Promise<void> {
    setMaterialError(undefined)
    setAddingMaterial(true)
    try {
      const outcome = await api.addMaterial(workId, request)
      if (!outcome.ok) {
        setMaterialError(materialFailureCopy(t, outcome.failure))
        return
      }
      if (outcome.updated === true) setMaterialError(t('mirrorSourceUpdated'))
      const refreshed = await api.listWorks()
      const found = refreshed.works.find(work => work.id === workId)
      if (found !== undefined) replaceWork(found)
      // Refresh the excerpt set so the next turn carries the new material.
      await loadMaterials(workId)
    } catch {
      setMaterialError(t('materialAddFailed'))
    } finally {
      setAddingMaterial(false)
    }
  }

  /** Drop one material reference. The body stays in its snapshot until removed. */
  async function removeMaterial(workId: string, materialId: string): Promise<void> {
    setMaterialError(undefined)
    try {
      const work = await api.removeMaterial(workId, materialId)
      replaceWork(work)
      await loadMaterials(workId)
    } catch {
      setMaterialError(t('materialRemoveFailed'))
    }
  }

  /**
   * Read the snapshot bodies and trim them to the prompt budget. The browser
   * never sees a snapshot until the user is about to send, so this runs when a
   * material changes rather than on every render.
   */
  async function loadMaterials(workId: string): Promise<void> {
    try {
      const snapshots = await api.listMaterials(workId)
      // The budget keeps the newest material first, so hand it the list reversed:
      // `sources` is append-ordered and the last one added is the newest.
      const newestFirst = [...snapshots].reverse()
      setMaterials(budgetMaterials(
        newestFirst.map(snapshot => ({
          id: snapshot.id,
          title: snapshot.title,
          markdown: snapshot.markdown,
          outline: snapshot.outline,
          kind: snapshot.kind,
        })),
      ).excerpts)
    } catch {
      setMaterials([])
    }
  }

  async function acceptBlock(workId: string, patch: Patch): Promise<AcceptOutcome> {
    const outcome = await api.acceptPatch(workId, patch)
    if (outcome.status === 'accepted') {
      setWorks(current => current.map(item => item.id === outcome.work.id ? outcome.work : item))
    }
    return outcome
  }

  const workControls: WorkControls = {
    editingId,
    draftTitle,
    confirmId,
    onDraftTitle: setDraftTitle,
    onEdit: beginEdit,
    onSaveTitle: () => { void saveTitle() },
    onCancelEdit: cancelEdit,
    onAskDelete: askDelete,
    onConfirmDelete: id => { void confirmDelete(id) },
    onCancelDelete: cancelDelete,
  }

  function navigate(change: () => void) {
    const guard = beforeLeaveDoc.current
    if (!guard) change()
    else void guard().then(ok => { if (ok && guard === beforeLeaveDoc.current) change() })
  }

  const path = spacePath(t, space, activeDomain)
  return (
    <div
      ref={rootRef}
      className={rootClass}
      data-studio="shell"
      data-layout={layout}
      data-domain={activeDomain.id}
      data-space-channel={channel ?? 'none'}
      data-space-page={page ?? 'none'}
      data-session="none"
    >
      <div className="dsh-matrix-studio-shell">
        <Catalog
          t={t}
          space={space}
          openDomains={openDomains}
          openChannels={openChannels}
          domainsInOrder={domainsInOrder}
          collapsed={catalogCollapsed}
          width={layout === 'split' ? catalogWidth : undefined}
          resizing={catalogResizing}
          onToggleCollapse={() => setCatalogCollapsed(v => !v)}
          onDomain={(domain, id) => navigate(() => chooseDomain(domain, id))}
          onToggleDomain={toggleDomain}
          onChannel={next => navigate(() => openChannelOf(next))}
          onToggleChannel={toggleChannel}
          onStage={(next, stage) => navigate(() => openStage(next, stage))}
          onPage={(next, page) => navigate(() => openPage(next, page))}
        />
        {layout === 'split' && !catalogCollapsed ? (
          <div
            className="dsh-matrix-studio-catalog-resizer"
            role="separator"
            tabIndex={0}
            aria-orientation="vertical"
            aria-label={t('catalog')}
            aria-valuenow={catalogWidth}
            aria-valuemin={176}
            aria-valuemax={360}
            data-action="resize-catalog"
            data-resizing={catalogResizing ? 'true' : undefined}
            title="拖动调整导航栏宽度（双击恢复默认）"
            onDoubleClick={() => setCatalogWidth(220)}
            onKeyDown={event => {
              if (event.key === 'ArrowLeft') {
                event.preventDefault()
                setCatalogWidth(w => Math.max(176, w - 12))
              } else if (event.key === 'ArrowRight') {
                event.preventDefault()
                setCatalogWidth(w => Math.min(360, w + 12))
              }
            }}
            onPointerDown={event => {
              event.preventDefault()
              const startX = event.clientX
              const startW = catalogWidth
              setCatalogResizing(true)
              const onMove = (moveEvent: PointerEvent) => {
                const next = Math.max(176, Math.min(360, Math.round(startW + (moveEvent.clientX - startX))))
                setCatalogWidth(next)
              }
              const onUp = () => {
                setCatalogResizing(false)
                window.removeEventListener('pointermove', onMove)
                window.removeEventListener('pointerup', onUp)
                window.removeEventListener('pointercancel', onUp)
              }
              window.addEventListener('pointermove', onMove)
              window.addEventListener('pointerup', onUp)
              window.addEventListener('pointercancel', onUp)
            }}
          />
        ) : null}
        <div className="dsh-matrix-studio-desk">
          {(channel === 'doc' && canvas) || channel === 'wx' || channel === 'xhs' ? null : <WorkspaceHeader
            t={t}
            path={path}
            page={page}
            canvas={canvas || restoringCanvas}
            enabled={activeDomain.enabled && channel !== undefined && !(channel === 'doc' && (loading || loadFailed))}
            onBack={closeCanvas}
            onCreate={() => { void create() }}
            createLabel={channel === 'doc' ? t('docNew') : undefined}
            onOpen={channel === 'doc' ? () => { setNotice(undefined); setOpenDoc(true) } : undefined}
            openLabel={channel === 'doc' ? t('docOpen') : undefined}
            createBusy={creating}
            accounts={undefined}
            accountId={undefined}
            menuOpen={accountMenu}
            onToggleMenu={() => { setAccountMenu(open => !open) }}
            onAccount={chooseAccount}
            onAddAccount={() => { setAccountMenu(false); setAddingAccount(true) }}
            offerAdd={false}
          />}
          {channel === 'wx' ? (
            <header className="dsh-wx-header-bar" data-head="wx-workspace">
              <div className="dsh-wx-header-left">
                {canvas ? (
                  <button type="button" className="dsh-wx-btn" data-action="back-to-works" onClick={closeCanvas}>
                    ← 作品库
                  </button>
                ) : null}
                <p className="dsh-wx-crumb" data-path={path.join(' / ')}>
                  {path.slice(0, -1).join(' / ')} {path.length > 1 ? '/' : ''} <strong>{path[path.length - 1] ?? ''}</strong>
                </p>

                {/* In-workspace Account Switcher Pill */}
                <div className="dsh-wx-acct-wrap" data-account-switch="">
                  <button
                    type="button"
                    className="dsh-wx-acct-pill"
                    aria-expanded={accountMenu}
                    aria-haspopup="menu"
                    data-action="account-menu"
                    onClick={() => setAccountMenu(open => !open)}
                  >
                    <span className="dsh-wx-acct-avatar">
                      {(wxAccounts?.find(a => a.id === wxAccountId)?.label ?? '未').slice(0, 1)}
                    </span>
                    <span>{wxAccounts?.find(a => a.id === wxAccountId)?.label ?? '未绑定公众号'}</span>
                    <span
                      className="dsh-wx-dot"
                      data-state={wxAccountOutcome?.loggedIn ? 'ok' : 'warn'}
                      title={wxAccountOutcome?.loggedIn
                        ? '已连通微信草稿箱'
                        : wxAccountOutcome?.reason === 'whitelist'
                          ? `已绑定凭据，当前 IP${wxAccountOutcome.detail ? `（${wxAccountOutcome.detail}）` : ''}未加入公众号白名单`
                          : wxAccountOutcome?.appIdMask || wxAccounts?.find(a => a.id === wxAccountId)?.appIdMask
                            ? '已绑定凭据，暂未连通微信草稿箱（点击公众号设置查看原因）'
                            : '未绑定公众号凭据'}
                    />
                    <span style={{ fontSize: 10, color: '#586d68' }}>▾</span>
                  </button>
                  {accountMenu ? (
                    <div className="dsh-wx-acct-menu" role="menu">
                      {(wxAccounts ?? []).map(item => (
                        <button
                          key={item.id}
                          type="button"
                          role="menuitem"
                          className="dsh-wx-acct-item"
                          data-account-id={item.id}
                          aria-current={item.id === wxAccountId ? 'true' : undefined}
                          onClick={() => chooseAccount(item.id)}
                        >
                          <div>
                            <strong>{item.label}</strong>
                            <small>{item.appIdMask} · {item.workCount} 篇作品</small>
                          </div>
                          <span className="dsh-wx-dot" data-state="ok" />
                        </button>
                      ))}
                      {(wxAccounts?.length ?? 0) > 0 ? <div className="dsh-wx-acct-divider" /> : null}
                      <button
                        type="button"
                        className="dsh-wx-acct-add"
                        data-action="add-account"
                        onClick={() => {
                          setAccountMenu(false)
                          setWxSettingsTab('accounts')
                          setWxSettingsOpen(true)
                        }}
                      >
                        ＋ 添加新公众号账号
                      </button>
                    </div>
                  ) : null}
                </div>
              </div>

              <div className="dsh-wx-header-right">
                <button
                  type="button"
                  className="dsh-wx-btn"
                  data-action="open-wx-settings"
                  onClick={() => {
                    setWxSettingsTab('accounts')
                    setWxSettingsOpen(true)
                  }}
                >
                  ⚙️ {t('wxSettings')}
                </button>
              </div>
            </header>
          ) : null}
          {channel === 'doc' && newDoc ? (
            <NewDocDialog t={t} api={api} works={visible} onCancel={() => setNewDoc(false)}
              onCreated={work => {
                setNewDoc(false)
                setWorks(current => [work, ...current.filter(item => item.id !== work.id)])
                openCanvas(work.id)
                setFreshDocId(work.id)
              }} />
          ) : null}
          {channel === 'doc' && openDoc ? (
            <OpenDocDialog t={t} api={api} works={visible} onCancel={() => setOpenDoc(false)}
              onOpened={work => {
                setOpenDoc(false)
                setWorks(current => [work, ...current.filter(item => item.id !== work.id)])
                openCanvas(work.id)
                setFreshDocId(work.id)
              }} />
          ) : null}
          {addingAccount ? (
            <AddAccountDialog
              t={t}
              api={api}
              onClose={() => { setAddingAccount(false) }}
              onCreated={id => { setAddingAccount(false); chooseAccount(id) }}
            />
          ) : null}
          {restoringCanvas ? (
            <section className="dsh-matrix-studio-page" data-page="create" data-restoring="canvas">
              <p className="dsh-matrix-studio-muted">{t('loading')}</p>
            </section>
          ) : channel === 'doc' ? (
            <>
              <DocList t={t} works={visible} controls={workControls} canvas={canvas} selectedId={selectedId}
                loading={loading} failed={loadFailed || errors.length > 0} notice={loadFailed ? undefined : notice}
                onReload={() => { setNotice(undefined); setLoading(true); setReload(n => n + 1) }}
                onOpen={openCanvas} onCopy={copyWork}
                statusSource={api.sessionStatus} mirror={api.mirror} />
              {canvas && selected ? (
                <DocCanvas key={selected.id} api={api} work={selected} zh={t('channelDoc') === '写文档'}
                  {...(renderChat === undefined ? {} : { renderChat })}
                  onBack={closeCanvas} beforeLeave={beforeLeaveDoc} autoFocus={selected.id === freshDocId} onWork={replaceWork} />
              ) : null}
            </>
          ) : channel === 'xhs' ? (
            <section className="dsh-wx-xhs-placeholder" data-xhs-placeholder="true">
              <div>
                <div className="dsh-wx-xhs-badge">{t('channelXhs')}</div>
                <h3 style={{ margin: '0 0 8px' }}>{t('xhsPlaceholderTitle')}</h3>
                <p style={{ maxWidth: '44ch', margin: '0 auto 16px', fontSize: 13.5, color: '#586d68' }}>
                  {t('xhsPlaceholderDesc')}
                </p>
                <button
                  type="button"
                  className="dsh-wx-btn primary"
                  onClick={() => openPage('wx', 'wx-article')}
                >
                  {t('xhsBackToWx')}
                </button>
              </div>
            </section>
          ) : channel === 'wx' ? (
            <>
              {!canvas ? (
                <WxWorkList
                  mode={page === 'wx-tietu' ? 'tietu' : 'article'}
                  works={visible}
                  account={wxAccounts?.find(a => a.id === wxAccountId)}
                  {...(wxAccountOutcome?.defaultArticleTheme ? { defaultArticleTheme: wxAccountOutcome.defaultArticleTheme } : {})}
                  {...(wxAccountOutcome?.defaultTietuSkin ? { defaultTietuSkin: wxAccountOutcome.defaultTietuSkin } : {})}
                  loading={loading}
                  {...(notice !== undefined ? { notice } : {})}
                  onOpen={openCanvas}
                  onCreate={input => createWxTypedWork(page === 'wx-tietu' ? 'tietu' : 'article', input)}
                  onConvert={(id, target) => convertWxWork(id, target)}
                  onCopy={copyWork}
                  onRename={async (id, title) => {
                    const renamed = await api.renameWork(id, title)
                    replaceWork(renamed)
                  }}
                  onDelete={confirmDelete}
                />
              ) : selected && (page === 'wx-tietu' || wxTypeOf(selected) === 'tietu') ? (
                <WxTietuStudio
                  api={api}
                  work={selected}
                  zh={t('channelDoc') === '写文档'}
                  account={wxAccounts?.find(a => a.id === wxAccountId)}
                  accountOutcome={wxAccountOutcome}
                  skillState={wxSkill}
                  onToggleSkill={toggleWxSkill}
                  beforeLeave={beforeLeaveDoc}
                  {...(renderChat === undefined ? {} : { renderChat })}
                  onWorkChange={replaceWork}
                  onConvertToArticle={() => { void convertWxWork(selected.id, 'article') }}
                  onOpenPush={() => setWxPushOpen(true)}
                />
              ) : selected ? (
                <WxArticleStudio
                  api={api}
                  work={selected}
                  zh={t('channelDoc') === '写文档'}
                  account={wxAccounts?.find(a => a.id === wxAccountId)}
                  accountOutcome={wxAccountOutcome}
                  skillState={wxSkill}
                  onToggleSkill={toggleWxSkill}
                  beforeLeave={beforeLeaveDoc}
                  {...(renderChat === undefined ? {} : { renderChat })}
                  onWorkChange={replaceWork}
                  onConvertToTietu={() => { void convertWxWork(selected.id, 'tietu') }}
                  onOpenPush={() => setWxPushOpen(true)}
                />
              ) : null}

              <WxSettingsDrawer
                t={t}
                api={api}
                open={wxSettingsOpen}
                initialTab={wxSettingsTab}
                account={wxAccounts?.find(a => a.id === wxAccountId)}
                accounts={wxAccounts}
                accountOutcome={wxAccountOutcome}
                skillState={wxSkill}
                onToggleSkill={toggleWxSkill}
                toolCache={toolCache}
                onClose={() => setWxSettingsOpen(false)}
                onRoster={applyRoster}
                onSelectAccount={chooseAccount}
              />

              {selected ? (
                <WxPushModal
                  key={selected.id}
                  api={api}
                  work={selected}
                  open={wxPushOpen}
                  account={wxAccounts?.find(a => a.id === wxAccountId)}
                  accountOutcome={wxAccountOutcome}
                  onClose={() => setWxPushOpen(false)}
                  onUpdatedWork={replaceWork}
                  onOpenSettings={() => {
                    setWxSettingsTab('accounts')
                    setWxSettingsOpen(true)
                  }}
                  onRoster={applyRoster}
                  onQuickFixCompliance={() => { void quickFixSelectedCompliance() }}
                />
              ) : null}
            </>
          ) : activeDomain.enabled ? (
            <EnabledDomain
              t={t}
              api={api}
              channel={channel}
              page={page}
              canvas={canvas}
              listed={listed}
              counts={statusCounts(visible)}
              statusFilter={statusFilter}
              selected={selected}
              selectedId={selectedId}
              loading={loading}
              errors={errors}
              notice={notice}
              onPage={next => { if (channel !== undefined) openPage(channel, next) }}
              onOpen={openCanvas}
              onStatus={chooseStatus}
              onAccept={acceptBlock}
              onReplace={replaceWork}
              controls={workControls}
              account={channel === 'wx' ? wxAccounts?.find(item => item.id === wxAccountId) : undefined}
              accounts={channel === 'wx' ? wxAccounts : undefined}
              onRoster={applyRoster}
              wxAccountId={channel === 'wx' ? wxAccountId : undefined}
              rosterReady={channel === 'wx' && rosterReady}
              onAddAccount={() => { setAccountMenu(false); setAddingAccount(true) }}
              emptyAccount={channel === 'wx' && rosterReady ? (wxAccounts.length === 0 ? 'roster' : 'account') : undefined}
              onSaveBrief={async (workId, brief) => {
                replaceWork(await api.saveBrief(workId, brief))
              }}
              onAdoptVersion={adoptVersion}
              onRestoreVersion={restoreVersion}
              versions={versions}
              versionsLoading={versionsLoading}
              versionsError={versionsError}
              onLoadVersions={workId => { void loadVersions(workId) }}
              onAddMaterial={addMaterial}
              onRemoveMaterial={removeMaterial}
              onLoadMaterials={workId => { void loadMaterials(workId) }}
              materials={materials}
              materialError={materialError}
              addingMaterial={addingMaterial}
              onReadVersion={readVersion}
              onCopyWork={copyWork}
              onRebuildSession={rebuildSession}
              toolCache={toolCache}
            />
          ) : (
            <section className="dsh-matrix-studio-soon" data-domain-state="soon">
              <div className="dsh-matrix-studio-soon-hero">
                <span className="dsh-matrix-studio-soon-mark" data-tone={activeDomain.id} aria-hidden="true">
                  <Glyph name={DOMAIN_GLYPH[activeDomain.id]} size={22} />
                </span>
                <p className="dsh-matrix-studio-soon-title">{t('comingSoon')}</p>
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  )
}

/** The header path, e.g. 自媒体 / 小红书 / 创作. 工作台 skips the channel name. */
function spacePath(t: Translate, space: Space, domain: Domain): string[] {
  const parts: string[] = [t(DOMAIN_LABEL[domain.id])]
  if (space.channel !== undefined && !pagesSitOnDomain(domain)) parts.push(t(CHANNEL_LABEL[space.channel]))
  if (space.stage !== undefined) parts.push(t(space.stage as StudioKey))
  if (space.page !== undefined) parts.push(t(PAGE_LABEL[space.page]))
  return parts
}

function statusCounts(works: readonly Work[]): Record<WorkStatus, number> {
  const counts: Record<WorkStatus, number> = { 创作中: 0, 待确认: 0, 已交付: 0, 待复核: 0 }
  for (const work of works) counts[work.status] += 1
  return counts
}

function CatalogToggleIcon({ collapsed }: { collapsed: boolean }): ReactNode {
  return (
    <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <rect x="1.75" y="2.25" width="12.5" height="11.5" rx="2.5" stroke="currentColor" strokeWidth="1.3" />
      <line x1="6" y1="2.5" x2="6" y2="13.5" stroke="currentColor" strokeWidth="1.3" />
      {collapsed ? (
        <path d="M8.75 6.25L10.75 8L8.75 9.75" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
      ) : (
        <path d="M10.75 6.25L8.75 8L10.75 9.75" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
      )}
    </svg>
  )
}

function Catalog({
  t, space, openDomains, openChannels, domainsInOrder, collapsed, width, resizing, onToggleCollapse, onDomain, onToggleDomain, onChannel, onToggleChannel, onStage, onPage,
}: {
  t: Translate
  space: Space
  openDomains: readonly DomainId[]
  openChannels: readonly ChannelId[]
  domainsInOrder: readonly Domain[]
  collapsed: boolean
  width?: number | undefined
  resizing?: boolean | undefined
  onToggleCollapse: () => void
  onDomain: (next: Domain | undefined, id: DomainId) => void
  onToggleDomain: (id: DomainId) => void
  onChannel: (channel: ChannelId) => void
  onToggleChannel: (channel: ChannelId) => void
  onStage: (domain: DomainId, stage: string) => void
  onPage: (channel: ChannelId, page: PageId) => void
}): ReactNode {
  const [railTip, setRailTip] = useState<{ text: string; top: number; left: number } | undefined>(undefined)
  useEffect(() => {
    if (!collapsed) setRailTip(undefined)
  }, [collapsed])

  const showTip = (el: HTMLElement, text: string) => {
    const rect = el.getBoundingClientRect()
    setRailTip({
      text,
      top: Math.round(rect.top + rect.height / 2),
      left: Math.round(rect.right + 10),
    })
  }
  const hideTip = () => setRailTip(undefined)

  const toggleLabel = collapsed ? `${t('expand')}${t('catalog')}` : `${t('collapse')}${t('catalog')}`
  const railEntries = collapsed
    ? domainsInOrder.flatMap(item => {
      if (!item.enabled) {
        return [{
          key: `d:${item.id}`,
          domainId: item.id,
          label: t(DOMAIN_LABEL[item.id]),
          glyph: DOMAIN_GLYPH[item.id],
          active: space.domain === item.id,
          onClick: () => { onDomain(item, item.id) },
        }]
      }
      return item.channels.flatMap(ch => {
        if (isPlaceholderChannel(ch)) {
          return [{
            key: `c:${ch}`,
            domainId: item.id,
            label: t(CHANNEL_LABEL[ch]),
            glyph: CHANNEL_GLYPH[ch],
            active: space.channel === ch,
            onClick: () => { onChannel(ch) },
          }]
        }
        return pagesFor(ch).map(pg => ({
          key: `p:${ch}:${pg}`,
          domainId: item.id,
          label: pagesSitOnDomain(item)
            ? `${t(DOMAIN_LABEL[item.id])} · ${t(PAGE_LABEL[pg])}`
            : `${t(CHANNEL_LABEL[ch])} · ${t(PAGE_LABEL[pg])}`,
          glyph: ch === 'doc' && pg === 'create' ? 'file' : PAGE_GLYPH[pg],
          active: space.channel === ch && space.page === pg,
          onClick: () => { onPage(ch, pg) },
        }))
      })
    })
    : []

  return (
    <nav
      className="dsh-matrix-studio-catalog"
      aria-label={t('catalog')}
      data-catalog="tree"
      data-catalog-collapsed={collapsed ? 'true' : 'false'}
      data-resizing={resizing ? 'true' : undefined}
      style={!collapsed && width !== undefined ? { flexBasis: `${width}px`, width: `${width}px` } : undefined}
    >
      <div className="dsh-matrix-studio-brand">
        {!collapsed ? (
          <span className="dsh-matrix-studio-brand-title">
            <span className="dsh-matrix-studio-logo" aria-hidden="true"><StudioIcon size={15} /></span>
            <span>{t('panel')}</span>
          </span>
        ) : null}
        <button
          type="button"
          className="dsh-matrix-studio-catalog-toggle"
          data-action="toggle-catalog"
          aria-expanded={!collapsed}
          aria-label={toggleLabel}
          title={collapsed ? undefined : toggleLabel}
          onMouseEnter={e => { if (collapsed) showTip(e.currentTarget, toggleLabel) }}
          onMouseLeave={hideTip}
          onFocus={e => { if (collapsed) showTip(e.currentTarget, toggleLabel) }}
          onBlur={hideTip}
          onClick={() => { hideTip(); onToggleCollapse() }}
        >
          <CatalogToggleIcon collapsed={collapsed} />
        </button>
      </div>
      {collapsed ? (
        <div className="dsh-matrix-studio-rail" role="navigation" aria-label={t('catalog')}>
          {railEntries.map((entry, idx) => {
            const prev = idx > 0 ? railEntries[idx - 1] : undefined
            const showDivider = prev !== undefined && prev.domainId !== entry.domainId
            return (
              <div key={entry.key} className="dsh-matrix-studio-rail-item">
                {showDivider ? <span className="dsh-matrix-studio-rail-sep" aria-hidden="true" /> : null}
                <button
                  type="button"
                  className="dsh-matrix-studio-rail-btn"
                  data-rail-glyph={entry.glyph}
                  aria-current={entry.active ? 'true' : undefined}
                  aria-label={entry.label}
                  onMouseEnter={e => showTip(e.currentTarget, entry.label)}
                  onMouseLeave={hideTip}
                  onFocus={e => showTip(e.currentTarget, entry.label)}
                  onBlur={hideTip}
                  onClick={() => { hideTip(); entry.onClick() }}
                >
                  <Glyph name={entry.glyph} size={18} />
                </button>
              </div>
            )
          })}
          {railTip ? (
            <div
              className="dsh-matrix-studio-rail-tip"
              role="tooltip"
              data-rail-tooltip=""
              style={{ top: railTip.top, left: railTip.left }}
            >
              {railTip.text}
            </div>
          ) : null}
        </div>
      ) : (
      <ul className="dsh-matrix-studio-tree" role="tree" aria-label={t('catalog')}>
        {domainsInOrder.map(item => {
          const open = openDomains.includes(item.id)
          const current = space.domain === item.id && space.channel === undefined && space.stage === undefined
          const hasChildren = item.channels.length > 0 || item.stages.length > 0
          return (
            <li key={item.id} role="treeitem" aria-expanded={hasChildren ? open : undefined} data-node={item.id} data-enabled={item.enabled ? 'true' : 'false'}>
              <div className="dsh-matrix-studio-row" data-level="1">
                {hasChildren ? (
                  <Caret
                    open={open}
                    label={`${open ? t('collapse') : t('expand')}${t(DOMAIN_LABEL[item.id])}`}
                    onToggle={() => { onToggleDomain(item.id) }}
                    dataToggle={item.id}
                  />
                ) : <span className="dsh-matrix-studio-caret-space" aria-hidden="true" />}
                <button
                  type="button"
                  className="dsh-matrix-studio-node"
                  data-level="1"
                  data-domain-node={item.id}
                  data-enabled={item.enabled ? 'true' : 'false'}
                  aria-current={current ? 'true' : undefined}
                  onClick={() => { onDomain(item, item.id) }}
                >
                  <Glyph name={DOMAIN_GLYPH[item.id]} />
                  {t(DOMAIN_LABEL[item.id])}
                </button>
              </div>
              {open ? (
                <ul role="group">
                  {item.enabled
                    ? pagesSitOnDomain(item)
                      ? item.channels.flatMap(id => pagesFor(id).map(next => (
                        <li key={`${id}:${next}`} role="treeitem" data-node={id}>
                          <div className="dsh-matrix-studio-row" data-level="2" data-kind="page">
                            <span className="dsh-matrix-studio-caret-space" aria-hidden="true" />
                            <button
                              type="button"
                              className="dsh-matrix-studio-node dsh-matrix-studio-leaf"
                              data-level="2"
                              data-channel={id}
                              data-page-tab={next}
                              aria-current={space.channel === id && space.page === next ? 'true' : undefined}
                              onClick={() => { onPage(id, next) }}
                            >
                              <Glyph name={PAGE_GLYPH[next]} />
                              {t(PAGE_LABEL[next])}
                            </button>
                          </div>
                        </li>
                      )))
                      : item.channels.map(id => {
                      const channelPages = pagesFor(id)
                      const isPlaceholder = isPlaceholderChannel(id) || channelPages.length === 0
                      const channelOpen = !isPlaceholder && openChannels.includes(id)
                      const active = space.channel === id && (isPlaceholder || space.page !== undefined)
                      return (
                        <li key={id} role="treeitem" aria-expanded={isPlaceholder ? undefined : channelOpen} data-node={id} data-placeholder={isPlaceholder ? 'true' : undefined}>
                          <div className="dsh-matrix-studio-row" data-level="2">
                            {isPlaceholder ? (
                              <span className="dsh-matrix-studio-caret-space" aria-hidden="true" />
                            ) : (
                              <Caret
                                open={channelOpen}
                                label={`${channelOpen ? t('collapse') : t('expand')}${t(CHANNEL_LABEL[id])}`}
                                onToggle={() => { onToggleChannel(id) }}
                                dataToggle={id}
                              />
                            )}
                            <button
                              type="button"
                              className={`dsh-matrix-studio-node${isPlaceholder ? ' dsh-matrix-studio-leaf' : ''}`}
                              data-level="2"
                              data-channel={id}
                              aria-current={active ? 'true' : undefined}
                              onClick={() => { onChannel(id) }}
                            >
                              <Glyph name={CHANNEL_GLYPH[id]} />
                              {t(CHANNEL_LABEL[id])}
                            </button>
                          </div>
                          {channelOpen ? (
                            <ul role="group">
                              {channelPages.map(next => (
                                <li key={next} role="treeitem" data-node={next}>
                                  <div className="dsh-matrix-studio-row" data-level="3">
                                    <span className="dsh-matrix-studio-caret-space" aria-hidden="true" />
                                    <button
                                      type="button"
                                      className="dsh-matrix-studio-node dsh-matrix-studio-leaf"
                                      data-level="3"
                                      data-page-tab={next}
                                      aria-current={space.channel === id && space.page === next ? 'true' : undefined}
                                      onClick={() => { onPage(id, next) }}
                                    >
                                      <Glyph name={PAGE_GLYPH[next]} />
                                      {t(PAGE_LABEL[next])}
                                    </button>
                                  </div>
                                </li>
                              ))}
                            </ul>
                          ) : null}
                        </li>
                      )
                    })
                    : item.stages.map(stage => (
                      <li key={stage} role="treeitem" data-node={stage}>
                        <div className="dsh-matrix-studio-row" data-level="2" data-kind="stage">
                          <span className="dsh-matrix-studio-caret-space" aria-hidden="true" />
                          <button
                            type="button"
                            className="dsh-matrix-studio-node dsh-matrix-studio-leaf"
                            data-level="2"
                            data-stage={stage}
                            data-enabled="false"
                            aria-current={space.domain === item.id && space.stage === stage ? 'true' : undefined}
                            onClick={() => { onStage(item.id, stage) }}
                          >
                            {t(stage as StudioKey)}
                          </button>
                        </div>
                      </li>
                    ))}
                </ul>
              ) : null}
            </li>
          )
        })}
      </ul>
      )}
    </nav>
  )
}

/** The disclosure triangle. It toggles its own node only and never moves the workspace. */
function Caret({
  open, label, onToggle, dataToggle,
}: {
  open: boolean
  label: string
  onToggle: () => void
  dataToggle: string
}): ReactNode {
  return (
    <button
      type="button"
      className="dsh-matrix-studio-caret"
      data-open={open ? 'true' : 'false'}
      data-toggle={dataToggle}
      aria-expanded={open}
      aria-label={label}
      onClick={onToggle}
    />
  )
}

function WorkspaceHeader({
  t, path, page, canvas, enabled, onBack, onCreate, createLabel, createBusy, onOpen, openLabel, accounts, accountId, menuOpen, onToggleMenu, onAccount, onAddAccount, offerAdd,
}: {
  t: Translate
  path: string[]
  page: PageId | undefined
  canvas: boolean
  enabled: boolean
  onBack: () => void
  onCreate: () => void
  createLabel?: string
  createBusy?: boolean
  onOpen?: () => void
  openLabel?: string
  accounts?: readonly WxAccountSummary[]
  accountId?: string
  menuOpen: boolean
  onToggleMenu: () => void
  onAccount: (id: string) => void
  onAddAccount: () => void
  offerAdd: boolean
}): ReactNode {
  const title = path[path.length - 1] ?? ''
  const crumbs = path.slice(0, -1)
  return (
    <header className="dsh-matrix-studio-head" data-head="workspace">
      <div className="dsh-matrix-studio-heading">
        {canvas ? (
          <button type="button" className="dsh-matrix-studio-back" data-action="back-to-works" onClick={onBack}>
            ← {t('backToWorks')}
          </button>
        ) : null}
        <p className="dsh-matrix-studio-path" data-path={path.join(' / ')}>
          <span className="dsh-matrix-studio-title">{title}</span>
          {crumbs.length > 0 ? (
            <span className="dsh-matrix-studio-crumb">
              {crumbs.flatMap((part, index) => {
                const item = (
                  <span key={`${part}-${index}`} className={index === crumbs.length - 1 ? 'dsh-matrix-studio-crumb-here' : undefined}>
                    {part}
                  </span>
                )
                if (index === 0) return [item]
                return [
                  <span key={`sep-${part}-${index}`} className="dsh-matrix-studio-slash" aria-hidden="true">›</span>,
                  item,
                ]
              })}
            </span>
          ) : null}
        </p>
      </div>
      {accounts !== undefined && accounts.length > 0 ? (
        <div className="dsh-matrix-studio-account-bar">
          <AccountSwitcher
            t={t}
            accounts={accounts}
            accountId={accountId}
            open={menuOpen}
            onToggle={onToggleMenu}
            onAccount={onAccount}
          />
          <button type="button" className="dsh-matrix-studio-account-add" data-action="add-account" onClick={onAddAccount}>
            <Glyph name="plus" size={13} />
            {t('addAccount')}
          </button>
        </div>
      ) : null}
      {offerAdd ? (
        <button type="button" className="dsh-matrix-studio-primary" data-action="add-account" onClick={onAddAccount}>
          {t('addAccount')}
        </button>
      ) : null}
      {enabled && page === 'create' && !canvas ? (
        <div className="dsh-matrix-studio-head-actions">
          {onOpen !== undefined && openLabel !== undefined ? (
            <button type="button" className="dsh-matrix-studio-head-open" data-action="open-work" onClick={onOpen}>
              <Glyph name="file" size={14} />
              {openLabel}
            </button>
          ) : null}
          <button
            type="button"
            className="dsh-matrix-studio-primary dsh-matrix-studio-head-new"
            data-action="new-work"
            disabled={createBusy === true}
            aria-busy={createBusy === true}
            onClick={onCreate}
          >
            <Glyph name="plus" />
            {createBusy === true ? t('workCreating') : createLabel ?? t('newWork')}
          </button>
        </div>
      ) : null}
    </header>
  )
}

function AccountSwitcher({
  t, accounts, accountId, open, onToggle, onAccount,
}: {
  t: Translate
  accounts: readonly WxAccountSummary[]
  accountId: string | undefined
  open: boolean
  onToggle: () => void
  onAccount: (id: string) => void
}): ReactNode {
  const current = accounts.find(item => item.id === accountId) ?? accounts[0]
  const currentName = [current?.label, current?.appIdMask].filter(Boolean).join(' ')
  return (
    <div className="dsh-matrix-studio-accounts" data-account-switch="">
      <button
        type="button"
        className="dsh-matrix-studio-account-trigger"
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={currentName.length > 0 ? `${t('switchAccount')}: ${currentName}` : t('switchAccount')}
        data-action="account-menu"
        onClick={onToggle}
      >
        <span className="dsh-matrix-studio-account-current">
          <span className="dsh-matrix-studio-account-label">{current?.label}</span>
          <span className="dsh-matrix-studio-account-mask">{current?.appIdMask}</span>
        </span>
        <span className="dsh-matrix-studio-account-cue">
          {t('switchAccount')}
          <Glyph name="chevron" size={12} />
        </span>
      </button>
      {open ? (
        <div className="dsh-matrix-studio-account-menu" role="menu">
          {accounts.map(item => (
            <button
              key={item.id}
              type="button"
              role="menuitem"
              data-account-id={item.id}
              aria-current={item.id === current?.id ? 'true' : undefined}
              onClick={() => { onAccount(item.id) }}
            >
              {item.label} {item.appIdMask}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  )
}

function AddAccountDialog({
  t, api, onClose, onCreated,
}: {
  t: Translate
  api: StudioApi
  onClose: () => void
  onCreated: (id: string) => void
}): ReactNode {
  const [label, setLabel] = useState('')
  const [appId, setAppId] = useState('')
  const [appSecret, setAppSecret] = useState('')
  const [reason, setReason] = useState<string | undefined>(undefined)
  const [busy, setBusy] = useState(false)
  async function submit(event: FormEvent): Promise<void> {
    event.preventDefault()
    if (busy) return
    setBusy(true)
    try {
      const result = await api.callAdapter('wx', 'startLogin', JSON.stringify({
        op: 'create',
        label,
        appId,
        appSecret,
      }))
      if (result.reason === 'duplicate' || result.reason === 'unconfigured' || result.accountId === undefined) {
        setReason(result.reason ?? 'unconfigured')
        return
      }
      onCreated(result.accountId)
    } finally {
      setBusy(false)
    }
  }
  return (
    <form className="dsh-matrix-studio-dialog" data-dialog="add-account" onSubmit={event => { void submit(event) }}>
      <p className="dsh-matrix-studio-dialog-title">{t('addAccount')}</p>
      <p className="dsh-matrix-studio-hint">{t('addAccountHint')}</p>
      {reason === 'duplicate' ? <p data-probe="duplicate">{t('duplicateAppId')}</p> : null}
      {reason !== undefined && reason !== 'duplicate' ? <p data-probe={reason}>{probeCopy(t, { status: 'denied', reason })}</p> : null}
      <label>
        <span>{t('accountName')}</span>
        <input aria-label={t('accountName')} autoComplete="off" value={label} onChange={event => { setLabel(event.target.value) }} />
      </label>
      <label>
        <span>{t('appId')}</span>
        <input aria-label={t('appId')} autoComplete="off" spellCheck={false} value={appId} onChange={event => { setAppId(event.target.value) }} />
      </label>
      <label>
        <span>{t('appSecret')}</span>
        <input aria-label={t('appSecret')} type="password" autoComplete="off" value={appSecret} onChange={event => { setAppSecret(event.target.value) }} />
      </label>
      <div className="dsh-matrix-studio-field-actions">
        <button type="button" onClick={onClose}>{t('cancelEdit')}</button>
        <button type="submit" className="dsh-matrix-studio-primary" disabled={busy}>{t('addAccount')}</button>
      </div>
    </form>
  )
}

export interface WorkControls {
  editingId: string | undefined
  draftTitle: string
  confirmId: string | undefined
  onDraftTitle: (value: string) => void
  onEdit: (work: Work) => void
  onSaveTitle: () => void
  onCancelEdit: () => void
  onAskDelete: (work: Work) => void
  onConfirmDelete: (id: string) => void
  onCancelDelete: () => void
}

interface EnabledProps {
  t: Translate
  api: StudioApi
  channel: MediaChannelId | undefined
  page: PageId | undefined
  canvas: boolean
  listed: Work[]
  counts: Record<WorkStatus, number>
  statusFilter: WorkStatus | undefined
  selected: Work | undefined
  selectedId: string | undefined
  loading: boolean
  errors: { id: string; message: string }[]
  notice: string | undefined
  onPage: (page: PageId) => void
  onOpen: (id: string) => void
  onStatus: (status: WorkStatus) => void
  onAccept: (workId: string, patch: Patch) => Promise<AcceptOutcome>
  onReplace: (work: Work) => void
  controls: WorkControls
  account: WxAccountSummary | undefined
  accounts: readonly WxAccountSummary[] | undefined
  onRoster: (result: AdapterOutcome) => void
  wxAccountId: string | undefined
  rosterReady: boolean
  onAddAccount: () => void
  emptyAccount: 'roster' | 'account' | undefined
  onSaveBrief: (workId: string, brief: BriefInput) => Promise<void>
  onAdoptVersion: (workId: string, markdown: string) => Promise<void>
  onRestoreVersion: (workId: string, n: number) => Promise<void>
  versions: readonly VersionSummary[]
  versionsLoading: boolean
  versionsError: string | undefined
  onLoadVersions: (workId: string) => void
  onAddMaterial: (workId: string, request: MaterialRequest) => Promise<void>
  onRemoveMaterial: (workId: string, materialId: string) => Promise<void>
  onLoadMaterials: (workId: string) => void
  materials: readonly MaterialExcerpt[]
  materialError: string | undefined
  addingMaterial: boolean
  onReadVersion: (workId: string, n: number) => Promise<VersionView | undefined>
  onCopyWork: (workId: string) => Promise<void>
  onRebuildSession: (workId: string) => Promise<void>
  toolCache: ToolStatusReport | undefined
}

/**
 * The workspace. Creation shows the channel work board until a work is opened,
 * then its canvas. Config uses the whole column and shows no board.
 */
function EnabledDomain(props: EnabledProps): ReactNode {
  const { t, channel, page, canvas, selected, loading, errors, notice } = props
  if (channel === undefined || page === undefined) return null
  if (page === 'create' && !canvas) {
    return (
      <WorkBoard
        t={t}
        works={props.listed}
        counts={props.counts}
        statusFilter={props.statusFilter}
        selectedId={props.selectedId}
        loading={loading}
        errors={errors}
        notice={notice}
        onOpen={props.onOpen}
        onStatus={props.onStatus}
        controls={props.controls}
        emptyAccount={props.emptyAccount}
      />
    )
  }
  return (
    <PageBody
      t={t}
      api={props.api}
      channel={channel}
      page={page}
      selected={selected}
      controls={props.controls}
      onAccept={props.onAccept}
      onPage={props.onPage}
      onReplace={props.onReplace}
      wxAccount={props.account}
      accounts={props.accounts}
      onRoster={props.onRoster}
      wxAccountId={props.wxAccountId}
      rosterReady={props.rosterReady}
      onAddAccount={props.onAddAccount}
      onSaveBrief={props.onSaveBrief}
      onAdoptVersion={props.onAdoptVersion}
      onRestoreVersion={props.onRestoreVersion}
      versions={props.versions}
      versionsLoading={props.versionsLoading}
      versionsError={props.versionsError}
      onLoadVersions={props.onLoadVersions}
      onAddMaterial={props.onAddMaterial}
      onRemoveMaterial={props.onRemoveMaterial}
      onLoadMaterials={props.onLoadMaterials}
      materials={props.materials}
      materialError={props.materialError}
      addingMaterial={props.addingMaterial}
      onReadVersion={props.onReadVersion}
      onCopyWork={props.onCopyWork}
      onRebuildSession={props.onRebuildSession}
      toolCache={props.toolCache}
    />
  )
}

function WorkBoard({
  t, works, counts, statusFilter, selectedId, loading, errors, notice, onOpen, onStatus, controls, emptyAccount,
}: {
  t: Translate
  works: Work[]
  counts: Record<WorkStatus, number>
  statusFilter: WorkStatus | undefined
  selectedId: string | undefined
  loading: boolean
  errors: { id: string; message: string }[]
  notice: string | undefined
  onOpen: (id: string) => void
  onStatus: (status: WorkStatus) => void
  controls: WorkControls
  emptyAccount?: 'roster' | 'account'
}): ReactNode {
  const emptyTitle = statusFilter !== undefined
    ? t('emptyStatus')
    : emptyAccount === 'roster'
      ? t('addAccountFirst')
      : emptyAccount === 'account'
        ? t('thisAccountEmpty')
        : t('emptyWorks')
  return (
    <section className="dsh-matrix-studio-page dsh-matrix-studio-board" data-page="create" data-board="works">
      <div className="dsh-matrix-studio-counts-cards" role="group" aria-label={t('statusFilter')}>
        {STATUS_ORDER.map(status => (
          <button
            key={status}
            type="button"
            className="dsh-matrix-studio-card"
            data-status-card={status}
            aria-pressed={statusFilter === status}
            onClick={() => { onStatus(status) }}
          >
            <span className="dsh-matrix-studio-count">{counts[status]}</span>
            <span className="dsh-matrix-studio-dot" aria-hidden="true" data-status={status} />
            <span>{t(STATUS_LABEL[status])}</span>
          </button>
        ))}
      </div>
      {notice !== undefined ? <Alert>{notice}</Alert> : null}
      {errors.map(error => (
        <Alert key={error.id}>{t('corruptWork', { id: error.id })}</Alert>
      ))}
      {loading ? <p className="dsh-matrix-studio-muted">{t('loading')}</p> : null}
      {loading ? (
        <div className="dsh-matrix-studio-skeletons" aria-hidden="true">
          <span /><span /><span />
        </div>
      ) : null}
      {!loading && works.length === 0 ? (
        <div className="dsh-matrix-studio-empty">
          <span className="dsh-matrix-studio-empty-mark" aria-hidden="true"><Glyph name="file" size={20} /></span>
          <p className="dsh-matrix-studio-muted" data-empty="works">
            {emptyTitle}
          </p>
          <p className="dsh-matrix-studio-hint">{statusFilter === undefined ? t('emptyWorksHint') : t('emptyStatusHint')}</p>
        </div>
      ) : null}
      {works.length > 0 ? (
        <table className="dsh-matrix-studio-table">
          <thead>
            <tr>
              <th scope="col">{t('workTitle')}</th>
              <th scope="col">{t('workStatus')}</th>
            </tr>
          </thead>
          <tbody>
            {works.map(work => (
              <WorkRow
                key={work.id}
                t={t}
                work={work}
                selected={work.id === selectedId}
                controls={controls}
                onOpen={() => { onOpen(work.id) }}
              />
            ))}
          </tbody>
        </table>
      ) : null}
    </section>
  )
}

function PageBody({
  t, api, channel, page, selected, controls, onAccept, onPage, onReplace, wxAccount, accounts, onRoster,
  wxAccountId, rosterReady, onAddAccount, onSaveBrief, onAdoptVersion, onRestoreVersion, versions, versionsLoading,
  versionsError, onLoadVersions, onAddMaterial, onRemoveMaterial, onLoadMaterials, materials, materialError, addingMaterial,
  onReadVersion, onCopyWork, onRebuildSession, toolCache,
}: {
  t: Translate
  api: StudioApi
  channel: MediaChannelId
  page: PageId
  selected: Work | undefined
  controls: WorkControls
  onAccept: (workId: string, patch: Patch) => Promise<AcceptOutcome>
  onPage: (page: PageId) => void
  onReplace: (work: Work) => void
  wxAccount: WxAccountSummary | undefined
  accounts: readonly WxAccountSummary[] | undefined
  onRoster: (result: AdapterOutcome) => void
  wxAccountId: string | undefined
  rosterReady: boolean
  onAddAccount: () => void
  onSaveBrief: (workId: string, brief: BriefInput) => Promise<void>
  onAdoptVersion: (workId: string, markdown: string) => Promise<void>
  onRestoreVersion: (workId: string, n: number) => Promise<void>
  versions: readonly VersionSummary[]
  versionsLoading: boolean
  versionsError: string | undefined
  onLoadVersions: (workId: string) => void
  onAddMaterial: (workId: string, request: MaterialRequest) => Promise<void>
  onRemoveMaterial: (workId: string, materialId: string) => Promise<void>
  onLoadMaterials: (workId: string) => void
  materials: readonly MaterialExcerpt[]
  materialError: string | undefined
  addingMaterial: boolean
  onReadVersion: (workId: string, n: number) => Promise<VersionView | undefined>
  onCopyWork: (workId: string) => Promise<void>
  onRebuildSession: (workId: string) => Promise<void>
  /** The last tool report, read once so the Sources page can paint before rechecking. */
  toolCache: ToolStatusReport | undefined
}): ReactNode {
  const [account, setAccount] = useState<AdapterOutcome | undefined>(undefined)
  const [publishNotice, setPublishNotice] = useState<string | undefined>(undefined)
  const [publishFailure, setPublishFailure] = useState<AdapterFailure | undefined>(undefined)
  useEffect(() => {
    if (page !== 'create') return undefined
    let cancel = false
    setAccount(undefined)
    const payload = wxAccount !== undefined ? JSON.stringify({ accountId: wxAccount.id }) : ''
    void api.callAdapter(channel, 'loginStatus', payload).then(result => {
      if (!cancel) setAccount(result)
    })
    return () => { cancel = true }
  }, [api, channel, page, wxAccount])

  function rememberLogin(result: AdapterOutcome): void {
    setAccount(result)
    onRoster(result)
    if (result.loggedIn === true) setPublishFailure(undefined)
  }

  if (page === 'config') {
    return (
      <ConfigPage
        t={t}
        api={api}
        channel={channel}
        onLogin={rememberLogin}
        activeAccountId={channel === 'wx' ? wxAccountId : wxAccount?.id}
        activeLabel={wxAccount?.label}
        workCount={wxAccount?.workCount}
        rosterReady={rosterReady}
        onAddAccount={onAddAccount}
      />
    )
  }
  if (page === 'sources') {
    return <SourcesPage t={t} api={api} {...(toolCache !== undefined ? { cached: toolCache } : {})} />
  }
  if (page === 'board') {
    return <BoardPage t={t} api={api} accountId={wxAccount?.id} accountLabel={wxAccount?.label} />
  }
  return (
    <CreatePage
      t={t}
      api={api}
      channel={channel}
      selected={selected}
      controls={controls}
      login={account}
      publishNotice={publishNotice}
      publishFailure={publishFailure}
      onAccept={onAccept}
      accountLabel={accounts?.find(item => item.id === selected?.accountId)?.label}
      onOpenConfig={() => { onPage('config') }}
      onDeliver={async (phase) => {
        if (selected === undefined || channel !== 'xhs') return
        setPublishNotice(undefined)
        const outcome = await api.callAdapter('xhs', 'deliver', JSON.stringify({ workId: selected.id, phase }))
        if (outcome.work !== undefined) onReplace(outcome.work)
        if (outcome.nickname !== undefined) {
          setAccount(current => ({ ...current, status: 'logged-in', loggedIn: true, nickname: outcome.nickname }))
        }
        if (outcome.failure === 'captcha' || outcome.failure === 'logged-out' || outcome.failure === 'not-installed') {
          setPublishFailure(outcome.failure)
          return
        }
        setPublishFailure(undefined)
        if (outcome.publish === 'submitted_unconfirmed') setPublishNotice(t('reviewStopped'))
      }}
      onWriteDraft={async (cover, sourceUrl, confirmedVersion, settings) => {
        if (selected === undefined || channel !== 'wx') return
        setPublishNotice(undefined)
        const outcome = await api.callAdapter('wx', 'deliver', JSON.stringify({
          workId: selected.id,
          cover,
          author: settings.author,
          openComment: settings.openComment,
          fansOnlyComment: settings.fansOnlyComment,
          ...(settings.digest !== undefined && settings.digest.trim().length > 0 ? { digest: settings.digest.trim() } : {}),
          ...(sourceUrl.trim().length > 0 ? { contentSourceUrl: sourceUrl.trim() } : {}),
          ...(confirmedVersion !== undefined ? { confirmedVersion } : {}),
        }))
        if (outcome.work !== undefined) onReplace(outcome.work)
        if (outcome.work?.status === '已交付' || outcome.work?.status === '待复核') {
          onLoadVersions(selected.id)
          return
        }
        setPublishNotice(outcome.reason === 'stale-version' ? t('draftStaleVersion') : probeCopy(t, outcome))
      }}
      onSaveBrief={async (workId, brief) => {
        const work = await api.saveBrief(workId, brief)
        onReplace(work)
      }}
      onReplace={onReplace}
      onAdoptVersion={onAdoptVersion}
      onRestoreVersion={onRestoreVersion}
      versions={versions}
      versionsLoading={versionsLoading}
      versionsError={versionsError}
      onLoadVersions={onLoadVersions}
      onAddMaterial={onAddMaterial}
      onRemoveMaterial={onRemoveMaterial}
      onLoadMaterials={onLoadMaterials}
      materials={materials}
      materialError={materialError}
      addingMaterial={addingMaterial}
      onReadVersion={onReadVersion}
      onCopyWork={onCopyWork}
      onRebuildSession={onRebuildSession}
    />
  )
}

function WorkRow({
  t, work, selected, controls, onOpen,
}: {
  t: Translate
  work: Work
  selected: boolean
  controls: WorkControls
  onOpen: () => void
}): ReactNode {
  const editing = controls.editingId === work.id
  const title = work.title.length > 0 ? work.title : t('untitled')
  if (editing) {
    return (
      <tr className="dsh-matrix-studio-rename-row" data-editing={work.id}>
        <td colSpan={2}>
          <form
            className="dsh-matrix-studio-rename"
            onSubmit={event => {
              event.preventDefault()
              controls.onSaveTitle()
            }}
          >
            <input
              aria-label={t('workTitle')}
              placeholder={t('untitled')}
              maxLength={WORK_TITLE_MAX}
              value={controls.draftTitle}
              autoFocus
              onChange={event => { controls.onDraftTitle(event.target.value) }}
              onKeyDown={event => {
                if (event.key === 'Escape') {
                  event.preventDefault()
                  controls.onCancelEdit()
                }
              }}
            />
            <span className="dsh-matrix-studio-rename-actions">
              <button type="submit" className="dsh-matrix-studio-primary" data-action="save-title">{t('saveEdit')}</button>
              <button type="button" data-action="cancel-edit" onClick={controls.onCancelEdit}>{t('cancelEdit')}</button>
            </span>
          </form>
        </td>
      </tr>
    )
  }
  return (
    <tr className="dsh-matrix-studio-work-row" data-current={selected ? 'true' : 'false'}>
      <td>
        <span className="dsh-matrix-studio-work-title">
          <span className="dsh-matrix-studio-dot" aria-hidden="true" data-status={work.status} />
          <button
            type="button"
            className="dsh-matrix-studio-work"
            data-work-id={work.id}
            data-status={work.status}
            aria-current={selected ? 'true' : undefined}
            onClick={onOpen}
          >
            {title}
          </button>
        </span>
        <WorkActions t={t} work={work} controls={controls} />
      </td>
      <td>
        <span className="dsh-matrix-studio-status" data-status={work.status}>{t(STATUS_LABEL[work.status])}</span>
      </td>
    </tr>
  )
}

function WorkActions({ t, work, controls }: { t: Translate; work: Work; controls: WorkControls }): ReactNode {
  if (controls.confirmId === work.id) {
    return (
      <div className="dsh-matrix-studio-work-actions">
        <button type="button" className="dsh-matrix-studio-danger" data-action="confirm-delete" onClick={() => { controls.onConfirmDelete(work.id) }}>
          {t('confirmDelete')}
        </button>
        <button type="button" data-action="cancel-delete" onClick={controls.onCancelDelete}>{t('cancelEdit')}</button>
      </div>
    )
  }
  return (
    <div className="dsh-matrix-studio-work-actions">
      <button type="button" data-action="edit" onClick={() => { controls.onEdit(work) }}>{t('editWork')}</button>
      <button type="button" className="dsh-matrix-studio-danger" data-action="delete" onClick={() => { controls.onAskDelete(work) }}>{t('deleteWork')}</button>
    </div>
  )
}

function ConfigPage({
  t, api, channel, onLogin, activeAccountId, activeLabel, workCount, rosterReady, onAddAccount,
}: {
  t: Translate
  api: StudioApi
  channel: MediaChannelId
  onLogin: (result: AdapterOutcome) => void
  activeAccountId?: string
  activeLabel?: string
  workCount?: number
  rosterReady?: boolean
  onAddAccount?: () => void
}): ReactNode {
  const [install, setInstall] = useState<AdapterOutcome | undefined>(undefined)
  const [login, setLogin] = useState<AdapterOutcome | undefined>(undefined)
  const [qr, setQr] = useState<string | undefined>(undefined)
  const [timedOut, setTimedOut] = useState(false)
  const [notice, setNotice] = useState<string | undefined>(undefined)
  const [busy, setBusy] = useState(false)
  const [waiting, setWaiting] = useState(false)
  const poll = useRef<ReturnType<typeof setInterval> | undefined>(undefined)
  const loginOpen = useRef(false)
  const onLoginRef = useRef(onLogin)
  onLoginRef.current = onLogin

  function stopPoll(): void {
    if (poll.current !== undefined) clearInterval(poll.current)
    poll.current = undefined
  }

  useEffect(() => () => {
    stopPoll()
    if (!loginOpen.current) return
    loginOpen.current = false
    void api.callAdapter(channel, 'startLogin', 'cancel')
  }, [api, channel])

  useEffect(() => {
    if (channel === 'wx') return undefined
    let cancel = false
    setQr(undefined)
    setTimedOut(false)
    setNotice(undefined)
    setWaiting(false)
    stopPoll()
    void api.callAdapter(channel, 'installStatus').then(result => { if (!cancel) setInstall(result) })
    void api.callAdapter(channel, 'loginStatus').then(result => {
      if (cancel) return
      setLogin(result)
      onLoginRef.current(result)
    })
    return () => { cancel = true }
  }, [api, channel])

  if (channel === 'wx') {
    return (
      <WxConfigPage
        t={t}
        api={api}
        onLogin={onLogin}
        activeAccountId={activeAccountId}
        activeLabel={activeLabel}
        workCount={workCount}
        rosterReady={rosterReady === true}
        onAddAccount={onAddAccount ?? (() => undefined)}
      />
    )
  }

  const connected = channel === 'xhs' && install !== undefined && login !== undefined
    && install.status !== 'unavailable' && login.status !== 'unavailable'
  if (!connected) {
    return (
      <section className="dsh-matrix-studio-page dsh-matrix-studio-config" data-page="config">
        <p className="dsh-matrix-studio-lead">{t('configLead')}</p>
        <div className="dsh-matrix-studio-stats">
          <StatusCard t={t} glyph="plug" label={t('install')} outcome={install} />
          <StatusCard t={t} glyph="user" label={t('login')} outcome={login} />
        </div>
      </section>
    )
  }

  const installed = install?.installed === true
  const loggedIn = login?.loggedIn === true

  async function installCli(): Promise<void> {
    if (busy) return
    setBusy(true)
    setNotice(undefined)
    try {
      const result = await api.callAdapter(channel, 'install')
      setInstall(result)
      if (result.failure === 'not-installed') {
        setNotice(t('installNeedsRuntime', { runtime: result.runtime ?? 'xiaohongshu-skill' }))
      }
    } finally {
      setBusy(false)
    }
  }

  async function beginLogin(): Promise<void> {
    if (busy) return
    setBusy(true)
    setTimedOut(false)
    setNotice(undefined)
    stopPoll()
    try {
      const started = await api.callAdapter(channel, 'startLogin')
      if (started.qrImage !== undefined) {
        setQr(started.qrImage)
        loginOpen.current = true
      }
      if (started.loggedIn === true) {
        loginOpen.current = false
        setLogin(started)
        onLogin(started)
        setQr(undefined)
        return
      }
      if (started.status === 'timeout' || started.failure !== undefined) {
        setTimedOut(started.status === 'timeout')
        if (started.failure === 'not-installed') setNotice(t('installNeedsRuntime', { runtime: started.runtime ?? 'xiaohongshu-skill' }))
        if (started.failure === 'captcha') setNotice(t('failureCaptcha'))
        return
      }
      const startedAt = Date.now()
      setWaiting(true)
      poll.current = setInterval(() => {
        void (async () => {
          if (Date.now() - startedAt >= 120_000) {
            stopPoll()
            setWaiting(false)
            loginOpen.current = false
            setQr(undefined)
            setTimedOut(true)
            await api.callAdapter(channel, 'startLogin', 'cancel')
            return
          }
          const next = await api.callAdapter(channel, 'loginStatus')
          if (next.loggedIn === true) {
            stopPoll()
            setWaiting(false)
            loginOpen.current = false
            setQr(undefined)
            setTimedOut(false)
            setLogin(next)
            onLogin(next)
          } else if (next.failure === 'captcha') {
            stopPoll()
            setWaiting(false)
            loginOpen.current = false
            setQr(undefined)
            setNotice(t('failureCaptcha'))
            setLogin(next)
            onLogin(next)
          }
        })()
      }, 2_000)
    } finally {
      setBusy(false)
    }
  }

  async function logout(): Promise<void> {
    stopPoll()
    setWaiting(false)
    loginOpen.current = false
    setQr(undefined)
    const result = await api.callAdapter(channel, 'logout')
    setLogin(result)
    onLogin(result)
  }

  return (
    <section className="dsh-matrix-studio-page dsh-matrix-studio-config" data-page="config" data-installed={installed ? 'true' : 'false'} data-logged-in={loggedIn ? 'true' : 'false'}>
      <p className="dsh-matrix-studio-lead">{t('configLead')}</p>
      <div className="dsh-matrix-studio-stats">
        <article className="dsh-matrix-studio-stat" data-state={installed ? 'installed' : 'missing'}>
          <header>
            <span className="dsh-matrix-studio-stat-icon" aria-hidden="true"><Glyph name="plug" /></span>
            <span>{t('install')}</span>
          </header>
          <p>{installed ? t('installed') : t('notInstalled')}</p>
        </article>
        <article className="dsh-matrix-studio-stat" data-state={loggedIn ? 'logged-in' : 'logged-out'}>
          <header>
            <span className="dsh-matrix-studio-stat-icon" aria-hidden="true"><Glyph name="user" /></span>
            <span>{t('login')}</span>
          </header>
          <p>{loggedIn ? t('loggedIn') : t('loggedOut')}</p>
          {loggedIn && login?.nickname !== undefined ? <p data-nickname={login.nickname}>{t('nickname')} {login.nickname}</p> : null}
        </article>
      </div>
      <div className="dsh-matrix-studio-actions">
        {installed ? null : (
          <button type="button" className="dsh-matrix-studio-primary" data-action="install" disabled={busy} onClick={() => { void installCli() }}>
            {t('installAction')}
          </button>
        )}
        {installed && !loggedIn ? (
          <button type="button" className="dsh-matrix-studio-primary" data-action="login" disabled={busy || waiting} onClick={() => { void beginLogin() }}>
            {timedOut ? t('loginAgain') : t('loginAction')}
          </button>
        ) : null}
        {loggedIn ? (
          <button type="button" data-action="logout" onClick={() => { void logout() }}>{t('logoutAction')}</button>
        ) : null}
      </div>
      {qr !== undefined ? <img className="dsh-matrix-studio-qr" data-qr="shown" alt={t('qrAlt')} src={qr} /> : null}
      {timedOut ? <p className="dsh-matrix-studio-hint" data-login="timeout">{t('loginTimeout')}</p> : null}
      {notice !== undefined ? <Alert>{notice}</Alert> : null}
    </section>
  )
}

function WxConfigPage({
  t, api, onLogin, activeAccountId, activeLabel, workCount, rosterReady, onAddAccount,
}: {
  t: Translate
  api: StudioApi
  onLogin: (result: AdapterOutcome) => void
  activeAccountId?: string
  activeLabel?: string
  /** Undefined until the roster names this account. Zero means the AppID can still change. */
  workCount?: number
  rosterReady: boolean
  onAddAccount: () => void
}): ReactNode {
  /**
   * Paint the last saved account immediately. loginStatus then refreshes it
   * from the profile, including after a refresh or a return to this page.
   */
  const [appId, setAppId] = useState('')
  const [appSecret, setAppSecret] = useState('')
  const [label, setLabel] = useState(activeLabel ?? '')
  const [confirmRemove, setConfirmRemove] = useState(false)
  const [author, setAuthor] = useState(() => readWxConfigView()?.draftAuthor ?? '')
  const [sourceUrl, setSourceUrl] = useState(() => readWxConfigView()?.draftSourceUrl ?? '')
  const [openComment, setOpenComment] = useState(() => readWxConfigView()?.openComment === true)
  const [fansOnly, setFansOnly] = useState(() => readWxConfigView()?.fansOnlyComment === true)
  const [mpAppId, setMpAppId] = useState('')
  const [mpAppSecret, setMpAppSecret] = useState('')
  const [replacingAppId, setReplacingAppId] = useState(false)
  const [replacingSecret, setReplacingSecret] = useState(false)
  const [clearMini, setClearMini] = useState(false)
  const [saved, setSaved] = useState<AdapterOutcome | undefined>(() => readWxConfigView())
  const [busy, setBusy] = useState(false)
  const [styleNote, setStyleNote] = useState<string | undefined>(undefined)
  const onLoginRef = useRef(onLogin)
  const loadTicket = useRef(0)
  onLoginRef.current = onLogin
  function applySettings(result: AdapterOutcome): void {
    if (result.draftAuthor !== undefined) setAuthor(result.draftAuthor)
    if (result.draftSourceUrl !== undefined) setSourceUrl(result.draftSourceUrl)
    if (result.openComment !== undefined) setOpenComment(result.openComment)
    if (result.fansOnlyComment !== undefined) setFansOnly(result.fansOnlyComment)
  }
  function accept(result: AdapterOutcome): void {
    if (result.status === 'unavailable' && readWxConfigView() !== undefined) return
    setSaved(result)
    applySettings(result)
    writeWxConfigView(result)
    onLoginRef.current(result)
  }
  useEffect(() => {
    const cached = readWxConfigView()
    if (cached !== undefined) writeWxConfigView(cached)
    const mine = ++loadTicket.current
    let cancel = false
    const payload = activeAccountId !== undefined ? JSON.stringify({ accountId: activeAccountId }) : ''
    void api.callAdapter('wx', 'loginStatus', payload).then(result => {
      if (cancel || mine !== loadTicket.current) return
      accept(result)
    }, () => undefined)
    return () => { cancel = true }
  }, [api, activeAccountId])
  useEffect(() => { setLabel(activeLabel ?? '') }, [activeLabel])
  useEffect(() => {
    setReplacingAppId(false)
    setReplacingSecret(false)
    setAppId('')
    setAppSecret('')
    setConfirmRemove(false)
    setSaved(current => current?.reason === undefined ? current : { ...current, reason: undefined })
    setStyleNote(undefined)
  }, [activeAccountId])
  async function verifyStyle(): Promise<void> {
    if (activeAccountId === undefined || api.verifyStyle === undefined) return
    setBusy(true)
    setStyleNote(undefined)
    try {
      const result = await api.verifyStyle(activeAccountId)
      setStyleNote(result.ok ? t('styleVerified') : t('styleVerifyFailed'))
    } catch {
      setStyleNote(t('styleVerifyFailed'))
    } finally {
      setBusy(false)
    }
  }
  function reject(reason: string): void {
    setSaved(current => ({ ...(current ?? { status: 'denied' }), status: 'denied', loggedIn: current?.loggedIn, reason }))
  }
  function draftSettings(): Record<string, unknown> {
    const settings: Record<string, unknown> = {}
    const nextAuthor = author.trim().slice(0, 16)
    const nextUrl = sourceUrl.trim()
    const nextOpen = openComment
    const nextFans = openComment && fansOnly
    if (nextAuthor !== (saved?.draftAuthor ?? '')) settings.author = nextAuthor
    if (nextUrl !== (saved?.draftSourceUrl ?? '')) settings.contentSourceUrl = nextUrl
    if (nextOpen !== (saved?.openComment === true)) settings.openComment = nextOpen
    if (nextFans !== (saved?.fansOnlyComment === true)) settings.fansOnlyComment = nextFans
    return settings
  }
  function sourceUrlRejected(): boolean {
    if (sourceUrl.trim().length > 0 && !/^https?:\/\//i.test(sourceUrl.trim())) {
      reject('source-url')
      return true
    }
    return false
  }
  async function send(payload: Record<string, unknown>, clear: { account: boolean; mini: boolean }): Promise<void> {
    setBusy(true)
    const mine = ++loadTicket.current
    try {
      const result = Object.keys(payload).length === 0
        ? await api.callAdapter('wx', 'loginStatus', activeAccountId !== undefined ? JSON.stringify({ accountId: activeAccountId }) : '')
        : await api.callAdapter('wx', 'startLogin', JSON.stringify(payload))
      if (mine !== loadTicket.current) return
      accept(result)
      if (clear.account) {
        setAppId('')
        setAppSecret('')
        setReplacingAppId(false)
        setReplacingSecret(false)
      }
      if (clear.mini) {
        setMpAppId('')
        setMpAppSecret('')
        setClearMini(false)
      }
      setConfirmRemove(false)
    } finally {
      setBusy(false)
    }
  }
  async function saveAccount(event: FormEvent): Promise<void> {
    event.preventDefault()
    if (busy || activeAccountId === undefined || sourceUrlRejected()) return
    const nextAppId = replacingAppId ? appId.trim() : ''
    const nextSecret = replacingSecret ? appSecret.trim() : ''
    if (nextAppId.length > 0 && nextSecret.length === 0) {
      reject('pair')
      return
    }
    const payload: Record<string, unknown> = { op: 'update', accountId: activeAccountId }
    const settings = draftSettings()
    if (Object.keys(settings).length > 0) payload.settings = settings
    const nextLabel = label.trim()
    if (nextLabel.length > 0 && nextLabel !== (activeLabel ?? '')) payload.label = nextLabel
    if (workCount === 0 && nextAppId.length > 0) payload.appId = nextAppId
    if (nextSecret.length > 0) payload.appSecret = nextSecret
    await send(payload, { account: true, mini: false })
  }
  async function saveMini(): Promise<void> {
    if (busy) return
    const miniId = mpAppId.trim()
    const miniSecret = mpAppSecret.trim()
    if ((miniId.length > 0) !== (miniSecret.length > 0)) {
      reject('pair')
      return
    }
    const payload: Record<string, unknown> = { op: 'save-mini' }
    if (activeAccountId !== undefined) payload.accountId = activeAccountId
    if (clearMini && miniId.length === 0 && miniSecret.length === 0) payload.clearMp = true
    else if (miniId.length > 0 && miniSecret.length > 0) {
      payload.mpAppId = miniId
      payload.mpAppSecret = miniSecret
    }
    await send(payload, { account: false, mini: true })
  }
  async function removeAccount(): Promise<void> {
    if (busy || activeAccountId === undefined || workCount !== 0) return
    setBusy(true)
    const mine = ++loadTicket.current
    try {
      const result = await api.callAdapter('wx', 'startLogin', JSON.stringify({ op: 'remove', accountId: activeAccountId }))
      if (mine !== loadTicket.current) return
      accept(result)
      setConfirmRemove(false)
    } finally {
      setBusy(false)
    }
  }
  const hasAccount = activeAccountId !== undefined
  const rosterEmpty = rosterReady && !hasAccount
  const showMini = hasAccount || rosterEmpty
  const bannerReason = saved?.reason
  const showBanner = bannerReason !== undefined && bannerReason !== 'unconfigured' && bannerReason !== 'whitelist' && (hasAccount || bannerReason === 'pair')
  return (
    <section
      className="dsh-matrix-studio-page dsh-matrix-studio-config"
      data-page="config"
      data-roster={rosterEmpty ? 'empty' : hasAccount ? 'account' : 'loading'}
      data-probe={saved?.reason ?? 'pending'}
      data-logged-in={saved?.loggedIn === true ? 'true' : 'false'}
    >
      {rosterEmpty ? (
        <div className="dsh-matrix-studio-config-empty" data-empty="roster">
          <p className="dsh-matrix-studio-lead">{t('wxConfigEmpty')}</p>
          <p className="dsh-matrix-studio-hint">{t('wxConfigEmptyHint')}</p>
          <button type="button" className="dsh-matrix-studio-primary" data-action="add-account" onClick={onAddAccount}>
            {t('addAccount')}
          </button>
        </div>
      ) : hasAccount ? (
        <p className="dsh-matrix-studio-lead">{t('wxConfigLead')}</p>
      ) : null}
      {showBanner && saved !== undefined ? (
        <div className="dsh-matrix-studio-banner" data-tone={probeTone(saved)}>
          <p data-probe={bannerReason}>{probeCopy(t, saved)}</p>
        </div>
      ) : null}
      {hasAccount ? (
        <form className="dsh-matrix-studio-fields" onSubmit={event => { void saveAccount(event) }}>
          <fieldset>
            <legend>{t('accountSection')}</legend>
            <p className="dsh-matrix-studio-hint">{t('accountIdentityHint')}</p>
            <label>
              <span>{t('accountName')}</span>
              <input aria-label={t('accountName')} value={label} onChange={event => { setLabel(event.target.value) }} />
            </label>
            <div className="dsh-matrix-studio-masks">
              {saved?.appIdMask !== undefined ? <p data-app-id-mask={saved.appIdMask}>{t('appIdMasked', { mask: saved.appIdMask })}</p> : null}
              {saved?.secretMask !== undefined ? <p data-secret-mask={saved.secretMask}>{t('secretMasked', { mask: saved.secretMask })}</p> : null}
            </div>
            {workCount === 0 && !replacingAppId ? (
              <div className="dsh-matrix-studio-field-actions">
                <button type="button" data-action="replace-app-id" onClick={() => { setReplacingAppId(true) }}>{t('replaceAppId')}</button>
              </div>
            ) : null}
            {workCount === 0 && replacingAppId ? (
              <label>
                <span>{t('appId')}</span>
                <input aria-label={t('appId')} autoComplete="off" spellCheck={false} placeholder={saved?.appIdMask ?? ''} value={appId} onChange={event => { setAppId(event.target.value) }} />
              </label>
            ) : null}
            {workCount !== undefined && workCount > 0 ? <p className="dsh-matrix-studio-hint" data-app-id="locked">{t('appIdLocked')}</p> : null}
            {replacingSecret ? (
              <>
                <label>
                  <span>{t('appSecret')}</span>
                  <input aria-label={t('appSecret')} type="password" autoComplete="off" placeholder={saved?.secretMask ?? ''} value={appSecret} onChange={event => { setAppSecret(event.target.value) }} />
                </label>
                <p className="dsh-matrix-studio-hint">{t('secretKeep')}</p>
              </>
            ) : (
              <div className="dsh-matrix-studio-field-actions">
                <button type="button" data-action="replace-secret" onClick={() => { setReplacingSecret(true) }}>{t('replaceSecret')}</button>
              </div>
            )}
            <div className="dsh-matrix-studio-field-actions">
              <button type="button" data-action="remove-account" disabled={workCount !== 0 || busy} onClick={() => { setConfirmRemove(true) }}>
                {t('removeAccount')}
              </button>
              {workCount !== undefined && workCount > 0 ? <p data-remove="blocked">{t('removeAccountBlocked', { count: workCount })}</p> : null}
              {confirmRemove && workCount === 0 ? (
                <div data-confirm="remove-account">
                  <p>{t('removeAccountConfirm')}</p>
                  <button type="button" data-action="confirm-remove" disabled={busy} onClick={() => { void removeAccount() }}>
                    {t('removeAccountNow')}
                  </button>
                </div>
              ) : null}
            </div>
          </fieldset>
          <fieldset>
            <legend>{t('draftDefaults')}</legend>
            <p className="dsh-matrix-studio-hint">{t('draftAccountHint')}</p>
            <p className="dsh-matrix-studio-hint">{t('draftStop')}</p>
            {activeAccountId !== undefined && api.verifyStyle !== undefined ? (
              <div className="dsh-matrix-studio-field-actions">
                <button
                  type="button"
                  data-action="verify-style"
                  disabled={busy}
                  onClick={() => { void verifyStyle() }}
                >
                  {t('styleVerify')}
                </button>
                {styleNote !== undefined ? <p data-style-note="">{styleNote}</p> : null}
              </div>
            ) : null}
            <label>
              <span>{t('authorLabel')}</span>
              <input aria-label={t('authorLabel')} autoComplete="off" maxLength={16} value={author} onChange={event => { setAuthor(event.target.value) }} />
            </label>
            <label>
              <span>{t('contentSourceUrl')}</span>
              <input aria-label={t('contentSourceUrl')} autoComplete="off" inputMode="url" spellCheck={false} placeholder="https://" value={sourceUrl} onChange={event => { setSourceUrl(event.target.value) }} />
            </label>
            <div className="dsh-matrix-studio-checks">
              <label className="dsh-matrix-studio-check">
                <span>{t('openComment')}</span>
                <input aria-label={t('openComment')} type="checkbox" checked={openComment} onChange={event => { setOpenComment(event.target.checked) }} />
              </label>
              <label className="dsh-matrix-studio-check" data-locked={openComment ? 'false' : 'true'}>
                <span className="dsh-matrix-studio-check-copy">
                  <span>{t('fansOnlyComment')}</span>
                  {openComment ? null : <span className="dsh-matrix-studio-hint">{t('fansOnlyNeedsComment')}</span>}
                </span>
                <input aria-label={t('fansOnlyComment')} type="checkbox" checked={openComment && fansOnly} disabled={!openComment} onChange={event => { setFansOnly(event.target.checked) }} />
              </label>
            </div>
          </fieldset>
          <div className="dsh-matrix-studio-form-bar">
            <button type="submit" className="dsh-matrix-studio-primary" data-action="save-account" disabled={busy}>{t('saveAccount')}</button>
          </div>
        </form>
      ) : null}
      {showMini ? (
        <form className="dsh-matrix-studio-fields" onSubmit={event => { event.preventDefault(); void saveMini() }}>
          <fieldset>
            <legend>{t('miniProgram')}</legend>
            <p className="dsh-matrix-studio-hint">{t('miniHint')}</p>
            {saved?.mpAppIdMask !== undefined || saved?.mpSecretMask !== undefined ? (
              <div className="dsh-matrix-studio-masks">
                {saved?.mpAppIdMask !== undefined ? <p data-mp-app-id-mask={saved.mpAppIdMask}>{t('mpAppId')} {saved.mpAppIdMask}</p> : null}
                {saved?.mpSecretMask !== undefined ? <p data-mp-secret-mask={saved.mpSecretMask}>{t('mpAppSecret')} {saved.mpSecretMask}</p> : null}
              </div>
            ) : null}
            {saved?.mpReason === undefined && saved?.mpSecretMask !== undefined ? <p data-mp-probe="ok">{t('mpSaved')}</p> : null}
            {saved?.mpReason !== undefined ? <p data-mp-probe={saved.mpReason}>{probeCopy(t, { ...saved, reason: saved.mpReason })}</p> : null}
            <div className="dsh-matrix-studio-field-grid">
              <label>
                <span>{t('mpAppId')}</span>
                <input aria-label={t('mpAppId')} autoComplete="off" spellCheck={false} placeholder={clearMini ? '' : saved?.mpAppIdMask ?? ''} value={mpAppId} onChange={event => { setClearMini(false); setMpAppId(event.target.value) }} />
              </label>
              <label>
                <span>{t('mpAppSecret')}</span>
                <input aria-label={t('mpAppSecret')} type="password" autoComplete="off" placeholder={clearMini ? '' : saved?.mpSecretMask ?? ''} value={mpAppSecret} onChange={event => { setClearMini(false); setMpAppSecret(event.target.value) }} />
              </label>
            </div>
            {saved?.mpAppIdMask !== undefined || saved?.mpSecretMask !== undefined ? (
              <div className="dsh-matrix-studio-field-actions">
                <button
                  type="button"
                  data-action="clear-mini"
                  aria-pressed={clearMini}
                  onClick={() => {
                    setClearMini(current => !current)
                    setMpAppId('')
                    setMpAppSecret('')
                  }}
                >
                  {clearMini ? t('undoClear') : t('clearCredentials')}
                </button>
                {clearMini ? <p className="dsh-matrix-studio-hint" data-clear="mini">{t('clearMiniPending')}</p> : null}
              </div>
            ) : null}
            <div className="dsh-matrix-studio-form-bar">
              <button type="submit" data-action="save-mini" disabled={busy}>{t('saveMini')}</button>
            </div>
          </fieldset>
        </form>
      ) : null}
    </section>
  )
}

function probeTone(outcome: AdapterOutcome): 'ok' | 'warn' | 'idle' {
  if (outcome.reason === 'ok' || (outcome.reason === undefined && outcome.status === 'ready')) return 'ok'
  if (outcome.reason === 'unconfigured' || outcome.reason === undefined) return 'idle'
  return 'warn'
}

/** One sentence per failure, so the page never shows a raw error code. */
function materialFailureCopy(t: Translate, failure: MaterialFailure | undefined): string {
  switch (failure) {
    case 'tool-missing': return t('materialFailToolMissing')
    case 'logged-out': return t('materialFailLoggedOut')
    case 'not-connected': return t('materialFailNotConnected')
    case 'not-authorized': return t('materialFailNotAuthorized')
    case 'denied': return t('materialFailDenied')
    case 'unsupported-format': return t('materialFailUnsupportedFormat')
    case 'unsupported-link': return t('materialFailUnsupportedLink')
    case 'drive-required': return t('materialFailDriveRequired')
    case 'too-large': return t('materialFailTooLarge')
    case 'image-too-large': return t('materialFailImageTooLarge')
    case 'image-unsupported': return t('materialFailImageUnsupported')
    case 'office-unavailable': return t('materialFailOfficeUnavailable')
    case 'unreadable': return t('materialFailUnreadable')
    case 'network': return t('materialFailNetwork')
    default: return t('materialFailFailed')
  }
}

function probeCopy(t: Translate, outcome: AdapterOutcome): string {
  switch (outcome.reason) {
    case 'ok': return t('probeOk')
    case 'credentials': return t('probeCredentials')
    case 'permission': return t('probePermission')
    case 'whitelist': return t('probeWhitelist')
    case 'platform': return t('probePlatform', { detail: outcome.detail ?? '' })
    case 'network': return t('probeNetwork')
    case 'cover': return t('needCover')
    case 'pending': return t('deliverNeedsClean')
    case 'empty': return t('draftEmpty')
    case 'unconfigured': return t('probeUnconfigured')
    case 'source-url': return t('sourceUrlInvalid')
    case 'pair': return t('credentialPair')
    case 'duplicate': return t('duplicateAppId')
    case 'has-works': return t('hasWorks')
    default: return outcome.status === 'ready' ? t('probeOk') : t('draftFailed')
  }
}

function StatusCard({
  t, glyph, label, outcome,
}: {
  t: Translate
  glyph: GlyphName
  label: string
  outcome: AdapterOutcome | undefined
}): ReactNode {
  const state = outcome?.status ?? 'pending'
  const detail = outcome === undefined
    ? t('loading')
    : outcome.status === 'unavailable'
      ? t('unavailable')
      : outcome.reason ?? ''
  return (
    <article className="dsh-matrix-studio-stat" data-state={state}>
      <header>
        <span className="dsh-matrix-studio-stat-icon" aria-hidden="true"><Glyph name={glyph} /></span>
        <span>{label}</span>
        {outcome?.status === 'unavailable' ? (
          <span className="dsh-matrix-studio-badge">{t('unavailableShort')}</span>
        ) : null}
      </header>
      <p>{detail}</p>
    </article>
  )
}

function CreatePage({
  t, api, channel, selected, controls, login, publishNotice, publishFailure, onAccept, onOpenConfig, onDeliver, onWriteDraft, accountLabel, onSaveBrief, onReplace, onAdoptVersion, onRestoreVersion, versions, versionsLoading, versionsError, onLoadVersions, onAddMaterial, onRemoveMaterial, onLoadMaterials, materials, materialError, addingMaterial, onReadVersion, onCopyWork, onRebuildSession,
}: {
  t: Translate
  api: StudioApi
  channel: MediaChannelId
  selected: Work | undefined
  controls: WorkControls
  login: AdapterOutcome | undefined
  publishNotice: string | undefined
  publishFailure: AdapterFailure | undefined
  onAccept: (workId: string, patch: Patch) => Promise<AcceptOutcome>
  onOpenConfig: () => void
  onDeliver: (phase: 'fill' | 'submit') => Promise<void>
  onWriteDraft: (cover: CoverUpload, sourceUrl: string, confirmedVersion: number | undefined, settings: { author: string; openComment: boolean; fansOnlyComment: boolean; digest?: string }) => Promise<void>
  accountLabel?: string
  onSaveBrief: (workId: string, brief: BriefInput) => Promise<void>
  onReplace: (work: Work) => void
  onAdoptVersion: (workId: string, markdown: string) => Promise<void>
  onRestoreVersion: (workId: string, n: number) => Promise<void>
  versions: readonly VersionSummary[]
  versionsLoading: boolean
  versionsError: string | undefined
  onLoadVersions: (workId: string) => void
  onAddMaterial: (workId: string, request: MaterialRequest) => Promise<void>
  onRemoveMaterial: (workId: string, materialId: string) => Promise<void>
  onLoadMaterials: (workId: string) => void
  /** Material bodies trimmed to the prompt budget. */
  materials: readonly MaterialExcerpt[]
  materialError: string | undefined
  addingMaterial: boolean
  onReadVersion: (workId: string, n: number) => Promise<VersionView | undefined>
  onCopyWork: (workId: string) => Promise<void>
  onRebuildSession: (workId: string) => Promise<void>
}): ReactNode {
  const editing = selected !== undefined && controls.editingId === selected.id
  const draft = controls.draftTitle.trim()
  const title = selected === undefined
    ? ''
    : editing
      ? (draft.length > 0 ? draft : t('untitled'))
      : (selected.title.length > 0 ? selected.title : t('untitled'))
  if (selected === undefined) {
    return (
      <section className="dsh-matrix-studio-page" data-page="create">
        <div className="dsh-matrix-studio-empty">
          <span className="dsh-matrix-studio-empty-mark" aria-hidden="true"><Glyph name="create" size={20} /></span>
          <p className="dsh-matrix-studio-muted">{t('noSelection')}</p>
          <p className="dsh-matrix-studio-hint">{t('createLead')}</p>
        </div>
      </section>
    )
  }
  const work = selected
  const [briefError, setBriefError] = useState<string | undefined>(undefined)
  const [savingBrief, setSavingBrief] = useState(false)
  const [briefOpen, setBriefOpen] = useState(false)
  /** Bumped when the topic card hands its brief to the assistant. */
  const [startSignal, setStartSignal] = useState(0)
  const [readingVersion, setReadingVersion] = useState<number | undefined>(undefined)
  const [comparingVersion, setComparingVersion] = useState<number | undefined>(undefined)
  /** Blocks of the version being read, loaded once when it is chosen. */
  const [versionBlocks, setVersionBlocks] = useState<readonly VersionView['blocks'][number][] | undefined>(undefined)
  // A different work starts on its own current body, not the last work's
  // read-only version or its diff.
  const [versionWork, setVersionWork] = useState(work.id)
  const [stylePreview, setStylePreview] = useState<ReturnType<typeof themeForCertificate> | undefined>(undefined)
  useEffect(() => {
    const accountId = work.channel === 'wx' ? work.accountId : undefined
    if (accountId === undefined || api.styleCertificate === undefined) {
      setStylePreview(undefined)
      return
    }
    let cancel = false
    void api.styleCertificate(accountId).then(certificate => {
      if (!cancel) setStylePreview(themeForCertificate(DEFAULT_ARTICLE_THEME, certificate))
    }, () => { if (!cancel) setStylePreview(undefined) })
    return () => { cancel = true }
  }, [api, work.channel, work.accountId])
  if (work.id !== versionWork) {
    setVersionWork(work.id)
    setReadingVersion(undefined)
    setComparingVersion(undefined)
    setVersionBlocks(undefined)
    setStartSignal(0)
  }
  // The card collapses once there is a body; without one it stays open so the
  // topic is the first thing on screen for a new work.
  const bodyKinds = new Set(['paragraph', 'heading', 'quote', 'list', 'image'])
  const hasBody = work.channel === 'wx'
    ? work.blocks.some(block => bodyKinds.has(block.kind) && block.text.trim().length > 0)
    : work.blocks.some(block => block.kind === 'paragraph' && block.text.trim().length > 0)
  const briefCollapsed = hasBody && !briefOpen

  const currentVersion = versions[0]?.n

  // Load once per work. `onLoadVersions` is a fresh closure on every render, so
  // depending on it would re-run forever; the ref keeps the latest one without
  // re-triggering.
  const loadVersionsRef = useRef(onLoadVersions)
  loadVersionsRef.current = onLoadVersions
  useEffect(() => {
    loadVersionsRef.current(work.id)
  }, [work.id])

  // Materials are read once when the work opens; adding or removing one
  // refreshes the set without re-reading on every render.
  const sourceKey = (work.sources ?? []).map(item => item.id).join(',')
  const loadMaterialsRef = useRef(onLoadMaterials)
  loadMaterialsRef.current = onLoadMaterials
  useEffect(() => {
    loadMaterialsRef.current(work.id)
  }, [work.id, sourceKey])

  async function saveBrief(input: BriefInput): Promise<void> {
    setSavingBrief(true)
    setBriefError(undefined)
    try {
      await onSaveBrief(work.id, input)
    } catch {
      setBriefError(t('briefSaveFailed'))
    } finally {
      setSavingBrief(false)
    }
  }

  /**
   * “Start writing”: store the topic card, then hand the brief to the assistant
   * as the first turn. A failed save keeps the card open so nothing is lost.
   */
  async function startWriting(input: BriefInput): Promise<void> {
    setSavingBrief(true)
    setBriefError(undefined)
    try {
      await onSaveBrief(work.id, input)
    } catch {
      setBriefError(t('briefSaveFailed'))
      return
    } finally {
      setSavingBrief(false)
    }
    setBriefOpen(false)
    setStartSignal(n => n + 1)
  }

  /**
   * Reading an old version loads its blocks once and shows them read-only. The
   * comparison is computed here, not by the host, because both sides are bodies
   * the page already has in hand.
   */
  async function chooseVersion(n: number): Promise<void> {
    if (n === currentVersion) {
      setReadingVersion(undefined)
      setVersionBlocks(undefined)
      setComparingVersion(undefined)
      return
    }
    const stored = await onReadVersion(work.id, n)
    if (stored === undefined) return
    setReadingVersion(n)
    setVersionBlocks(stored.blocks)
  }

  const comparing = comparingVersion !== undefined && versionBlocks !== undefined && comparingVersion === readingVersion
  const diff = comparing
    ? diffBlocks(versionBlocks, work.blocks)
    : undefined
  // What this turn actually sends, not the size of every snapshot on disk.
  const sendingChars = estimatePromptChars(materials)
  const sendingKey = materials.map(item => `${item.id}:${item.text.length}`).join('|')
  const wxDraft = channel === 'wx' && work.channel === 'wx' && login !== undefined && login.status !== 'unavailable'
    ? {
        available: login.loggedIn === true,
        ...(publishNotice !== undefined ? { notice: publishNotice } : {}),
        ...(login.draftSourceUrl !== undefined && login.draftSourceUrl.length > 0 ? { defaultSourceUrl: login.draftSourceUrl } : {}),
        onOpenConfig,
        ...(currentVersion !== undefined ? { version: currentVersion } : {}),
        ...(login.draftAuthor !== undefined ? { author: login.draftAuthor } : {}),
        ...(login.openComment !== undefined ? { openComment: login.openComment } : {}),
        ...(login.fansOnlyComment !== undefined ? { fansOnlyComment: login.fansOnlyComment } : {}),
        onWrite: (cover: CoverUpload, sourceUrl: string, confirmedVersion: number | undefined, settings: { author: string; openComment: boolean; fansOnlyComment: boolean; digest: string }) => {
          void onWriteDraft(cover, sourceUrl, confirmedVersion, settings)
        },
        ...(stylePreview !== undefined && stylePreview.verified === false ? { styleUnverified: true } : {}),
        onRecheck: () => {
          void api.callAdapter('wx', 'deliver', JSON.stringify({ workId: work.id, recheck: true })).then(outcome => {
            if (outcome.work !== undefined) onReplace(outcome.work)
          }, () => undefined)
        },
      }
    : undefined
  const publish: PublishControls | undefined = work.channel === 'xhs' && login !== undefined && login.status !== 'unavailable'
    ? {
        ...(login.nickname !== undefined ? { account: login.nickname } : {}),
        ...(publishNotice !== undefined ? { notice: publishNotice } : {}),
        ...(publishFailure === 'captcha' || publishFailure === 'logged-out' || publishFailure === 'not-installed'
          ? { blocked: publishFailure }
          : login.loggedIn === false
            ? { blocked: 'logged-out' as const }
            : {}),
        onFill: () => { void onDeliver('fill') },
        onSubmit: () => { void onDeliver('submit') },
        onOpenConfig,
      }
    : undefined
  const step = work.status === '已交付'
    ? 4
    : work.status === '待确认' || work.status === '待复核'
      ? 2
      : hasBody ? 1 : 0
  const stepLabels = [t('stepBrief'), t('stepDraft'), t('stepPolish'), t('stepDeliver')]
  return (
    <section className="dsh-matrix-studio-page dsh-matrix-studio-create" data-page="create" data-channel={work.channel}>
      <header className="dsh-matrix-studio-create-head">
        <div className="dsh-matrix-studio-create-id">
          <span className="dsh-matrix-studio-channel-badge" data-channel={work.channel} aria-hidden="true">
            <Glyph name={CHANNEL_GLYPH[work.channel]} size={15} />
          </span>
          <div className="dsh-matrix-studio-create-who">
            <span className="dsh-matrix-studio-create-title" data-work-title="">{title}</span>
            <span className="dsh-matrix-studio-create-meta">
              <span className="dsh-matrix-studio-create-kicker">
                {t(CHANNEL_LABEL[work.channel])}
                {accountLabel !== undefined ? <span className="dsh-matrix-studio-create-account"> · {accountLabel}</span> : null}
              </span>
              <span className="dsh-matrix-studio-status" data-status={work.status}>
                {t(STATUS_LABEL[work.status])}
              </span>
            </span>
          </div>
        </div>
        <ol className="dsh-matrix-studio-steps" aria-label={t('stepsLabel')}>
          {stepLabels.map((label, index) => (
            <li
              key={label}
              className="dsh-matrix-studio-step"
              data-step={index}
              data-state={index < step ? 'done' : index === step ? 'now' : 'next'}
            >
              <span className="dsh-matrix-studio-step-dot" aria-hidden="true">
                {index < step ? <Glyph name="check" size={10} /> : index + 1}
              </span>
              <span className="dsh-matrix-studio-step-label">{label}</span>
            </li>
          ))}
        </ol>
      </header>
      {editing ? (
        <form
          className="dsh-matrix-studio-rename"
          data-editing={work.id}
          onSubmit={event => {
            event.preventDefault()
            controls.onSaveTitle()
          }}
        >
          <input
            aria-label={t('workTitle')}
            placeholder={t('untitled')}
            maxLength={WORK_TITLE_MAX}
            value={controls.draftTitle}
            autoFocus
            onChange={event => { controls.onDraftTitle(event.target.value) }}
            onKeyDown={event => {
              if (event.key === 'Escape') {
                event.preventDefault()
                controls.onCancelEdit()
              }
            }}
          />
          <span className="dsh-matrix-studio-rename-actions">
            <button type="submit" className="dsh-matrix-studio-primary" data-action="save-title">{t('saveEdit')}</button>
            <button type="button" data-action="cancel-edit" onClick={controls.onCancelEdit}>{t('cancelEdit')}</button>
          </span>
        </form>
      ) : null}
      <CreationCanvas
        t={t}
        work={work}
        title={title}
        actions={<WorkActions t={t} work={work} controls={controls} />}
        brief={work.channel === 'wx' ? (
          <BriefCard
            t={t}
            brief={work.brief}
            collapsed={briefCollapsed}
            saving={savingBrief}
            error={briefError}
            onSave={input => { void saveBrief(input) }}
            onStart={input => { void startWriting(input) }}
            onExpand={() => { setBriefOpen(true) }}
            {...(work.sources !== undefined ? { sources: work.sources } : {})}
            onAddMaterial={request => { void onAddMaterial(work.id, request) }}
            onRemoveMaterial={materialId => { void onRemoveMaterial(work.id, materialId) }}
            estimateChars={estimatePromptChars(materials) || (work.sources ?? []).reduce((sum, item) => sum + item.chars, 0)}
            addingMaterial={addingMaterial}
            {...(materialError !== undefined ? { materialError } : {})}
          />
        ) : undefined}
        startSignal={startSignal}
        startInstruction={t('startInstruction')}
        completeTurn={api.completeTurn}
        onAccept={patch => onAccept(work.id, patch)}
        {...(publish !== undefined ? { publish } : {})}
        {...(wxDraft !== undefined ? { wxDraft } : {})}
        {...(api.mirror !== undefined ? { mirror: api.mirror } : {})}
        versions={versions}
        versionsLoading={versionsLoading}
        {...(versionsError !== undefined ? { versionsError } : {})}
        {...(currentVersion !== undefined ? { currentVersion } : {})}
        {...(readingVersion !== undefined ? { readingVersion } : {})}
        {...(comparingVersion !== undefined ? { comparingVersion } : {})}
        onReadVersion={n => { void chooseVersion(n) }}
        onRestoreVersion={n => { void onRestoreVersion(work.id, n) }}
        onCompareVersion={n => { setComparingVersion(n) }}
        onAdopt={markdown => { void onAdoptVersion(work.id, markdown) }}
        onRebuildSession={() => { void onRebuildSession(work.id) }}
        {...(readingVersion !== undefined && versionBlocks !== undefined ? { reading: versionBlocks } : {})}
        {...(diff !== undefined ? { diff } : {})}
        materialChars={sendingChars}
        materialKey={sendingKey}
        {...(stylePreview === undefined ? {} : { previewTheme: stylePreview.theme, linksKept: stylePreview.linksKept })}
        buildPrompt={instruction => turnPrompt({ brief: work.brief, materials, instruction })}
      />
      {work.status === '已交付' ? (
        <div className="dsh-matrix-studio-copy">
          <p className="dsh-matrix-studio-hint">{t('deliveredHint')}</p>
          <button type="button" data-action="copy-as-new" onClick={() => { void onCopyWork(work.id) }}>
            {t('copyAsNew')}
          </button>
        </div>
      ) : null}
    </section>
  )
}

function Alert({ children }: { children: ReactNode }): ReactNode {
  return (
    <p role="alert" className="dsh-matrix-studio-alert">
      <Glyph name="alert" size={14} />
      <span>{children}</span>
    </p>
  )
}

function useWidth(ref: { readonly current: HTMLDivElement | null }, override: number | undefined): number {
  const [width, setWidth] = useState(override ?? 0)
  useEffect(() => {
    if (override !== undefined) {
      setWidth(override)
      return undefined
    }
    const element = ref.current
    if (element === null) return undefined
    const apply = () => {
      const next = element.getBoundingClientRect().width
      if (next > 0) setWidth(next)
    }
    apply()
    if (typeof ResizeObserver === 'undefined') return undefined
    const observer = new ResizeObserver(() => { apply() })
    observer.observe(element)
    return () => { observer.disconnect() }
  }, [override, ref])
  return width
}
