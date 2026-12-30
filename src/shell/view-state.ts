/**
 * Catalog and workspace the studio last showed.
 * The first visit opens the first level-1 entry this build still shows.
 * 工作台 lands on 创作. When that entry is 自媒体, the page is 公众号 / 创作.
 * A later visit, including a refresh, reads this record back. A record that
 * cannot be read, or one whose domain is hidden in this build, uses that same landing.
 */
import { pagesFor, type ChannelId, type DomainId, type PageId } from '../shared/domain.js'
import { domains } from '../modules/index.js'
import { WORK_STATUSES, type WorkStatus } from '../shared/work.js'
import { DOMAIN_ORDER, moduleEntries, visibleDomainIds, type ModuleEntries } from './entries.js'

export const STUDIO_VIEW_KEY = 'dsh-matrix-studio:view'
const DOC_VIEW_KEY = `${STUDIO_VIEW_KEY}:doc`

/** Keep layout independent of navigation writes. No document data or editor mode here. */
export interface DocView { split: number; zoom: number }

function docView(value: unknown): DocView {
  const { split, zoom } = isRecord(value) ? value : {}
  return {
    split: typeof split === 'number' && split >= 28 && split <= 46 ? split : 36,
    zoom: typeof zoom === 'number' && zoom >= 80 && zoom <= 150 ? zoom : 100,
  }
}

export function readDocView(): DocView {
  try { return docView(JSON.parse(studioStorage().getItem(DOC_VIEW_KEY) ?? '{}')) }
  catch { return docView({}) }
}

export function writeDocView(view: DocView): void {
  try { studioStorage().setItem(DOC_VIEW_KEY, JSON.stringify(docView(view))) }
  catch { /* Layout still works without storage. */ }
}

const VIEW_VERSION = 1

/** Where the workspace is. A channel node carries a page; a stage node does not. */
export interface StudioSpace {
  domain: DomainId
  channel?: ChannelId
  stage?: string
  page?: PageId
}

export interface StudioView {
  space: StudioSpace
  openDomains: readonly DomainId[]
  openChannels: readonly ChannelId[]
  lastPage: Partial<Record<ChannelId, PageId>>
  canvasOpen: boolean
  selectedId?: string
  statusFilter?: WorkStatus
  /** Official account selected in the header. Shared by config, create, and the board. */
  wxAccountId?: string
  /** Whether the left Matrix Studio catalog panel is collapsed into a slim rail. */
  catalogCollapsed?: boolean
  /** Custom width (px) of the expanded left Matrix Studio catalog panel. */
  catalogWidth?: number
}

const WORK_ID = /^[A-Za-z0-9][A-Za-z0-9_-]{0,80}$/

/** First visit, and any record that cannot be used: the first level-1 entry still shown. */
export function defaultStudioView(entries: ModuleEntries = moduleEntries): StudioView {
  const first = visibleDomainIds(DOMAIN_ORDER, entries)[0]
  if (first === undefined || first === 'media') return mediaLanding()
  return closedLanding(first)
}

function mediaLanding(): StudioView {
  return {
    space: { domain: 'media', channel: 'wx', page: 'wx-article' },
    openDomains: ['media'],
    openChannels: ['wx'],
    lastPage: { wx: 'wx-article' },
    canvasOpen: false,
  }
}

export function readStudioView(entries: ModuleEntries = moduleEntries): StudioView {
  try {
    const text = studioStorage().getItem(STUDIO_VIEW_KEY)
    if (text === null || text.length === 0) return withVisibleDomain(defaultStudioView(entries), entries)
    return withVisibleDomain(parseStudioView(JSON.parse(text)) ?? defaultStudioView(entries), entries)
  } catch {
    return withVisibleDomain(defaultStudioView(entries), entries)
  }
}

/**
 * A hidden domain cannot stay on screen. The workspace moves to the first
 * entry still shown, in catalog order. When none remain, the record is left
 * as it is and the shell draws an empty catalog instead of a domain page.
 */
function withVisibleDomain(view: StudioView, entries: ModuleEntries): StudioView {
  const visible = visibleDomainIds(DOMAIN_ORDER, entries)
  if (visible.includes(view.space.domain)) return view
  if (visible[0] === undefined) return view
  return defaultStudioView(entries)
}

/** Later notice for a domain other than 自媒体. A domain with children starts open. */
function closedLanding(domain: DomainId): StudioView {
  if (domain === 'office') return {
    space: { domain, channel: 'doc', page: 'create' },
    openDomains: [domain], openChannels: ['doc'], lastPage: { doc: 'create' }, canvasOpen: false,
  }
  const registered = domains.find(item => item.id === domain)
  const hasChildren = registered !== undefined && (registered.channels.length > 0 || registered.stages.length > 0)
  return {
    space: { domain },
    openDomains: hasChildren ? [domain] : [],
    openChannels: [],
    lastPage: {},
    canvasOpen: false,
  }
}

export function writeStudioView(view: StudioView): void {
  const body = {
    version: VIEW_VERSION,
    space: { ...view.space },
    openDomains: [...view.openDomains],
    openChannels: [...view.openChannels],
    lastPage: { ...view.lastPage },
    canvasOpen: view.canvasOpen,
    ...(view.selectedId !== undefined ? { selectedId: view.selectedId } : {}),
    ...(view.statusFilter !== undefined ? { statusFilter: view.statusFilter } : {}),
    ...(view.wxAccountId !== undefined ? { wxAccountId: view.wxAccountId } : {}),
    ...(view.catalogCollapsed === true ? { catalogCollapsed: true } : {}),
    ...(typeof view.catalogWidth === 'number' && view.catalogWidth >= 176 && view.catalogWidth <= 360
      ? { catalogWidth: Math.round(view.catalogWidth) } : {}),
  }
  try {
    studioStorage().setItem(STUDIO_VIEW_KEY, JSON.stringify(body))
  } catch {
    // A private window can refuse the write. The open studio still works.
  }
}

/**
 * Browser localStorage when it can be written. A runtime without one, including
 * this repo's test window, keeps the same record in memory for the page.
 */
export function studioStorage(): Storage {
  if (resolved !== undefined) return resolved
  resolved = nativeStorage() ?? new MemoryStorage()
  return resolved
}

function nativeStorage(): Storage | undefined {
  try {
    const storage = globalThis.window?.localStorage
    if (storage == null || typeof storage.getItem !== 'function' || typeof storage.setItem !== 'function') {
      return undefined
    }
    const probe = `${STUDIO_VIEW_KEY}:probe`
    storage.setItem(probe, '1')
    storage.removeItem(probe)
    return storage
  } catch {
    return undefined
  }
}

class MemoryStorage implements Storage {
  private readonly items = new Map<string, string>()

  get length(): number {
    return this.items.size
  }

  clear(): void {
    this.items.clear()
  }

  getItem(key: string): string | null {
    return this.items.get(key) ?? null
  }

  key(index: number): string | null {
    return [...this.items.keys()][index] ?? null
  }

  removeItem(key: string): void {
    this.items.delete(key)
  }

  setItem(key: string, value: string): void {
    this.items.set(key, value)
  }
}

let resolved: Storage | undefined

function parseStudioView(value: unknown): StudioView | undefined {
  if (!isRecord(value) || value.version !== VIEW_VERSION) return undefined
  const space = parseSpace(value.space)
  if (space === undefined) return undefined
  if (space.domain === 'office' && space.channel === undefined) return closedLanding('office')
  const openDomains = idList(value.openDomains, isDomainId) ?? [space.domain]
  const openChannels = idList(value.openChannels, isChannelId) ?? (space.channel !== undefined ? [space.channel] : [])
  const lastPage = withCurrentPage(parseLastPage(value.lastPage), space)
  const selectedId = typeof value.selectedId === 'string' && WORK_ID.test(value.selectedId) ? value.selectedId : undefined
  const statusFilter = isWorkStatus(value.statusFilter) ? value.statusFilter : undefined
  const wxAccountId = typeof value.wxAccountId === 'string' && WORK_ID.test(value.wxAccountId) ? value.wxAccountId : undefined
  return {
    space,
    openDomains,
    openChannels,
    lastPage,
    canvasOpen: value.canvasOpen === true && selectedId !== undefined,
    ...(selectedId !== undefined ? { selectedId } : {}),
    ...(statusFilter !== undefined ? { statusFilter } : {}),
    ...(wxAccountId !== undefined ? { wxAccountId } : {}),
    ...(value.catalogCollapsed === true ? { catalogCollapsed: true } : {}),
    ...(typeof value.catalogWidth === 'number' && Number.isFinite(value.catalogWidth) && value.catalogWidth >= 176 && value.catalogWidth <= 360
      ? { catalogWidth: Math.round(value.catalogWidth) } : {}),
  }
}

function parseSpace(value: unknown): StudioSpace | undefined {
  if (!isRecord(value) || !isDomainId(value.domain)) return undefined
  const domain = domains.find(item => item.id === value.domain)
  if (domain === undefined) return undefined
  const channel = value.channel
  const stage = value.stage
  const page = value.page
  if (channel !== undefined && stage !== undefined) return undefined
  if (isChannelId(channel)) {
    if (!domain.channels.includes(channel)) return undefined
    const allowed = pagesFor(channel)
    if (allowed.length === 0) {
      // Placeholder channel (e.g. xhs): migrate any legacy sub-page to the channel root.
      return { domain: domain.id, channel }
    }
    if (isPageId(page) && allowed.includes(page)) {
      return { domain: domain.id, channel, page }
    }
    // Migrate legacy persisted `wx` pages (config/create/sources/board) to `wx-article`.
    if (channel === 'wx' && isPageId(page)) {
      return { domain: domain.id, channel: 'wx', page: 'wx-article' }
    }
    return undefined
  }
  if (channel !== undefined) return undefined
  if (typeof stage === 'string') {
    if (domain.id === 'office' && stage.startsWith('stageOffice') && page === undefined) return { domain: 'office' }
    if (!domain.stages.includes(stage) || page !== undefined) return undefined
    return { domain: domain.id, stage }
  }
  if (stage !== undefined || page !== undefined) return undefined
  return { domain: domain.id }
}

function parseLastPage(value: unknown): Partial<Record<ChannelId, PageId>> {
  if (!isRecord(value)) return {}
  const pages: Partial<Record<ChannelId, PageId>> = {}
  for (const channel of ['wx', 'xhs', 'doc'] as const) {
    const page = value[channel]
    const allowed = pagesFor(channel)
    if (allowed.length === 0 || !isPageId(page)) continue
    if (allowed.includes(page)) {
      pages[channel] = page
    } else if (channel === 'wx') {
      pages.wx = 'wx-article'
    }
  }
  return pages
}

/** The page on screen is the page a later click of that channel returns to. */
function withCurrentPage(
  lastPage: Partial<Record<ChannelId, PageId>>,
  space: StudioSpace,
): Partial<Record<ChannelId, PageId>> {
  if (space.channel === undefined || space.page === undefined) return lastPage
  return { ...lastPage, [space.channel]: space.page }
}

function idList<T extends string>(value: unknown, accept: (item: unknown) => item is T): readonly T[] | undefined {
  if (!Array.isArray(value)) return undefined
  const ids: T[] = []
  for (const item of value) {
    if (!accept(item) || ids.includes(item)) continue
    ids.push(item)
  }
  return ids
}

function isDomainId(value: unknown): value is DomainId {
  return typeof value === 'string' && domains.some(domain => domain.id === value)
}

function isChannelId(value: unknown): value is ChannelId {
  return value === 'xhs' || value === 'wx' || value === 'doc'
}

/**
 * Every page a channel can show. The channel-specific list is `pagesFor`;
 * this only rejects values that name no page at all.
 */
function isPageId(value: unknown): value is PageId {
  return value === 'config'
    || value === 'create'
    || value === 'sources'
    || value === 'board'
    || value === 'wx-article'
    || value === 'wx-tietu'
}

function isWorkStatus(value: unknown): value is WorkStatus {
  return typeof value === 'string' && (WORK_STATUSES as readonly string[]).includes(value)
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}
