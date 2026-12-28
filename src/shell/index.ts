/**
 * Web client for the browser host and the Desktop shell.
 * One left-sidebar row opens the studio in the centre column. The panel is not
 * bound to a chat session, so it still mounts when no session is selected.
 */
import type { Context } from '@deepseek-ai/cordis'
import type {} from '@deepseek-ai/dsh-api-gateway/client'
import type {} from '@deepseek-ai/dsh-client-locale/client'
import type {} from '@deepseek-ai/dsh-client-ui-renderer/client'
import type { RemoteResult } from '@deepseek-ai/dsh-typert-protocol'
import type { AdapterOutcome } from '../shared/adapter.js'
import type { ChannelId } from '../shared/domain.js'
import type { CommitResult } from '../shared/doc.js'
import type { AcceptOutcome, Selection, TurnResult } from '../shared/patch.js'
import type { AdoptOutcome, VersionSummary, VersionView } from '../shared/version.js'
import type { MaterialOutcome, MaterialRequest, MaterialSnapshot } from '../shared/material.js'
import type { ToolStatusReport } from '../shared/tool-status.js'
import type { OfficeEngine, OfficeSettings, TencentParserInput, WpsAuthView } from '../shared/office.js'
import type { Evidence, BriefInput, Patch, Work, WorkList } from '../shared/work.js'
import type { StyleCertificate, StyleProbeResult } from '../shared/style-certificate.js'
import type { StudioApi } from './api.js'
import { DocChatBody, DocChatSeat } from './doc-chat.js'
import { StudioIcon } from './Icon.js'
import { en, NS, zh } from './locales.js'
import { createMirrorPort, type MirrorPort, type SessionsLike } from './mirror-port.js'
import { studioRemote } from './remote.js'
import type { SessionReference } from './session-source.js'
import { StudioMain } from './Studio.js'
import { installSidebarFileFallback } from './sidebar-file-fallback.js'
import { createSwitchableStatusSource, type SessionStatusSource } from './session-activity.js'
import './slots.js'

export const PANEL_ID = 'dsh-matrix-studio'

/**
 * Cordis services this plugin waits for before `apply`.
 * `remote.studio` is not in this list: `apply` mounts it, then a child context injects it.
 */
export const inject = ['slots', 'locale', 'remote'] as const

/**
 * Services the mirror would use when the host provides them. They are optional:
 * a host without a Session service still gets the studio, just without the
 * live conversation mirror. Registering them in `inject` would make the whole
 * panel disappear on such a host, which is worse than losing the mirror.
 */
const MIRROR_SERVICES = ['sessions'] as const

/**
 * The host's plugin page, when it publishes one. Probed structurally because
 * the plugin-manager package is not a dependency here. Undefined means the
 * Sources page shows a sentence instead of a button that goes nowhere.
 */
function pluginOpener(ctx: Context): (() => void) | undefined {
  for (const name of ['pluginManager', 'pluginsUi', 'plugins']) {
    const service = ctx.get(name, false) as
      | { open?: () => void; show?: () => void; openPage?: () => void }
      | undefined
    if (service === undefined) continue
    for (const method of ['open', 'show', 'openPage'] as const) {
      const call = service[method]
      if (typeof call === 'function') return () => { call.call(service) }
    }
  }
  return undefined
}

async function unwrap<T>(pending: Promise<RemoteResult<T>>): Promise<T> {
  const result = await pending
  // Keep the host's reason in the message: a generic "remote failed" hides
  // gateway faults (for example a signature the gateway cannot bind) that the
  // panel can only surface as a failed action.
  if (result.ok !== true) throw new Error(`dsh-matrix-studio remote failed: ${result.error.message}`)
  return result.value
}

/**
 * The slice of the Client Session service that mints a conversation.
 * Described structurally because this plugin does not depend on the session
 * controller package; a host without it leaves works unbound.
 */
interface ConversationsLike {
  create(opts?: {
    workspaceId?: string
    cwd?: string
    sessionId?: string
    agentPreset?: string
  }): Promise<string>
}

/**
 * The slice of the Client Session service this panel needs beyond the mirror:
 * allocating its own reference and reading one binding's composer state.
 * Described structurally for the same reason as {@link SessionsLike}.
 */
interface RetainableSessions {
  retain(sessionId: string, options: {
    source: 'matrixStudioDoc'
    facets: { conversation: true }
  }): SessionReference
  binding?(sessionId: string): {
    readonly session: { getSnapshot?(): { subagent: unknown } }
  } | undefined
}

/** The composer's draft factory: the same call the chat composer makes on a paste. */
interface StagingConversation {
  createDrafts(sessionId: string, files: readonly File[], uploadImages: boolean): readonly { id: string }[]
}

/**
 * Register the sidebar row and the centre panel.
 * @param ctx - browser plugin context.
 */
export async function apply(ctx: Context): Promise<void> {
  await ctx.remote.$mount(studioRemote)
  ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'dsh-matrix-studio: dictionaries')
  installSidebarFileFallback(ctx, PANEL_ID)
  const t = ctx.locale.bind(NS)
  // DSH 0.4+ uses `:` for Cordis associated service keys (`remote:studio`,
  // `uiSession:sessionStatus`); older 0.2/0.3 hosts register them with `.`.
  const usesColonKeys = ctx.get('remote:studio', false) !== undefined
  const remoteKey = usesColonKeys ? 'remote:studio' : 'remote.studio'
  const sessionStatusKey = usesColonKeys ? 'uiSession:sessionStatus' : 'uiSession.sessionStatus'
  ctx.inject([remoteKey] as ['remote.studio'], (studioCtx) => {
    /**
     * Filled in by a later child context when the host has a Session service.
     * A getter keeps `api` reading the current value, because the optional
     * injection may settle after this object is built.
     */
    let mirror: MirrorPort | undefined
    /**
     * The Client Session service, which is how a work's conversation is minted:
     * the store-side shortcut this plugin used before is gone. Absent on a host
     * without sessions, where the work is saved unbound instead.
     */
    let conversations: ConversationsLike | undefined
    const sessionStatus = createSwitchableStatusSource()
    // Optional: the host's per-Session status table (ui-session-status). Reading
    // `uiSession.sessionStatus` requires injecting it, so a host without the
    // package simply never runs this scope.
    studioCtx.inject(['uiSession', sessionStatusKey], (statusCtx) => {
      let table: SessionStatusSource | undefined
      try {
        table = (statusCtx as unknown as { uiSession?: { sessionStatus?: SessionStatusSource } }).uiSession?.sessionStatus
      } catch {
        table = undefined
      }
      if (table === undefined || typeof table.getSnapshot !== 'function' || typeof table.subscribe !== 'function') return
      statusCtx.effect(() => {
        sessionStatus.set(table)
        return () => { sessionStatus.set(undefined) }
      }, 'dsh-matrix-studio: session status table')
    })
    studioCtx.inject(MIRROR_SERVICES, (mirrorCtx) => {
      const sessions = mirrorCtx.get('sessions', false) as (SessionsLike & ConversationsLike) | undefined
      mirror = createMirrorPort(sessions)
      conversations = sessions
    })
    const api: StudioApi = {
      get mirror() { return mirror },
      sessionStatus,
      get openPlugins() { return pluginOpener(studioCtx) },
      rebindDocSession: (workId, oldId, newId) => unwrap(studioCtx.remote.studio.rebindDocSession(workId, oldId, newId)),
      getDocAsset: (workId, assetId) => unwrap(studioCtx.remote.studio.getDocAsset(workId, assetId)),
      listDocFormats: () => unwrap(studioCtx.remote.studio.listDocFormats()),
      createDocWork: (opId, format, title, sessionId) => unwrap(studioCtx.remote.studio.createDocWork(opId, format, title, sessionId ?? '')),
      fetchDocHtml: url => unwrap(studioCtx.remote.studio.fetchDocHtml(url)),
      importDocWork: (opId, title, html, sessionId) => unwrap(studioCtx.remote.studio.importDocWork(opId, title, html, sessionId ?? '')),
      importMarkdownWork: (opId, title, markdown, sessionId) => unwrap(studioCtx.remote.studio.importMarkdownWork(opId, title, markdown, sessionId ?? '')),
      importDocxWork: async (opId, title, base64, ext, sessionId) => {
        const size = 256 * 1024
        let handle = ''
        for (let i = 0; i < base64.length; i += size) {
          handle = await unwrap(studioCtx.remote.studio.uploadDocFileChunk(handle, base64.slice(i, i + size)))
        }
        return unwrap(studioCtx.remote.studio.importDocxWork(opId, title, handle, ext, sessionId ?? ''))
      },
      renderDocxPdf: (workId, revision) => unwrap(studioCtx.remote.studio.renderDocxPdf(workId, revision)),
      importPptxWork: async (opId, title, base64, ext, sessionId) => {
        const size = 256 * 1024
        let handle = ''
        for (let i = 0; i < base64.length; i += size) {
          handle = await unwrap(studioCtx.remote.studio.uploadDocFileChunk(handle, base64.slice(i, i + size)))
        }
        return unwrap(studioCtx.remote.studio.importPptxWork(opId, title, handle, ext, sessionId ?? ''))
      },
      renderPptxPreview: (workId, revision) => unwrap(studioCtx.remote.studio.renderPptxPreview(workId, revision)),
      readDoc: ((workId: string, knownRevision?: number) => unwrap(
        studioCtx.remote.studio.readDoc(workId, knownRevision ?? 0),
      )) as StudioApi['readDoc'],
      saveDocBlocks: (workId, edit) => unwrap(studioCtx.remote.studio.saveDocBlocks(workId, edit)),
      saveDocStructure: (workId, opId, epoch, baseDocRevision, blocks) => unwrap(studioCtx.remote.studio.saveDocStructure(workId, opId, epoch, baseDocRevision, blocks)),
      prepareDocTurn: (turn) => unwrap(studioCtx.remote.studio.prepareDocTurn(turn)),
      cancelDocTurn: (workId, requestId) => unwrap(studioCtx.remote.studio.cancelDocTurn(workId, requestId)),
      importDocImage: async (workId, dataUrl) => {
        const size = 256 * 1024
        let handle = ''
        for (let i = 0; i < dataUrl.length; i += size) {
          handle = await unwrap(studioCtx.remote.studio.uploadDocChunk(workId, handle, dataUrl.slice(i, i + size)))
        }
        return unwrap(studioCtx.remote.studio.importDocImage(workId, handle))
      },
      getDocThumbnail: (workId, assetId) => unwrap(studioCtx.remote.studio.getDocThumbnail(workId, assetId)),
      prepareDocImages: async (workId, requestId) => {
        const images = await unwrap(studioCtx.remote.studio.prepareDocImages(workId, requestId))
        return Promise.all(images.map(async image => ({
          ...image, handle: await unwrap(studioCtx.remote.studio.takeDocImage(workId, requestId, image.handle)),
        })))
      },
      applyDocPatch: (workId, opId, requestId, proposal) => unwrap(studioCtx.remote.studio.applyDocPatch(workId, opId, requestId, proposal)),
      adoptDoc: (workId, opId, requestId, proposal) => unwrap(studioCtx.remote.studio.adoptDoc(workId, opId, requestId, proposal)),
      writeDocBodies: (workId, opId, expectedRevision, bodies, replace) => (
        unwrap<CommitResult>(studioCtx.remote.studio.writeDocBodies(workId, opId, expectedRevision, bodies, replace))
      ),
      listDocVersions: (workId, cursor) => unwrap(studioCtx.remote.studio.listDocVersions(workId, cursor ?? Number.MAX_SAFE_INTEGER)),
      getDocVersion: (workId, n) => unwrap(studioCtx.remote.studio.getDocVersion(workId, n)),
      restoreDocVersion: (workId, n, baseDocRevision, opId) => unwrap(studioCtx.remote.studio.restoreDocVersion(workId, n, baseDocRevision, opId)),
      exportDoc: (workId, revision) => unwrap(studioCtx.remote.studio.exportDoc(workId, revision)),
      listWorks: () => unwrap(studioCtx.remote.studio.listWorks()),
      createWork: (channel: ChannelId, accountId?: string, sessionId?: string) => (
        unwrap<Work>(studioCtx.remote.studio.createWork(channel, accountId ?? '', sessionId ?? ''))
      ),
      createSession: async () => {
        const sessions = conversations
        if (sessions?.create === undefined) return undefined
        try {
          return await sessions.create()
        } catch {
          return undefined
        }
      },
      ensureSession: (workId: string, sessionId?: string) => (
        unwrap<Work>(studioCtx.remote.studio.ensureSession(workId, sessionId ?? ''))
      ),
      addEvidence: (workId: string, evidence: Evidence) => (
        unwrap<Work>(studioCtx.remote.studio.addEvidence(workId, evidence))
      ),
      saveBrief: (workId: string, brief: BriefInput) => (
        unwrap<Work>(studioCtx.remote.studio.saveBrief(workId, brief))
      ),
      adoptVersion: (workId: string, markdown: string, label = '') => (
        unwrap<AdoptOutcome>(studioCtx.remote.studio.adoptVersion(workId, markdown, label))
      ),
      listVersions: (workId: string) => unwrap<VersionSummary[]>(studioCtx.remote.studio.listVersions(workId)),
      getVersion: (workId: string, n: number) => (
        unwrap<VersionView>(studioCtx.remote.studio.getVersion(workId, n))
      ),
      copyWork: (workId: string, sessionId?: string) => (
        unwrap<Work>(studioCtx.remote.studio.copyWork(workId, sessionId ?? ''))
      ),
      cachedToolStatus: () => unwrap<ToolStatusReport | undefined>(studioCtx.remote.studio.cachedToolStatus()),
      restoreVersion: (workId: string, n: number) => (
        unwrap<AdoptOutcome>(studioCtx.remote.studio.restoreVersion(workId, n))
      ),
      addMaterial: (workId: string, request: MaterialRequest) => (
        unwrap<MaterialOutcome>(studioCtx.remote.studio.addMaterial(workId, request))
      ),
      removeMaterial: (workId: string, materialId: string) => (
        unwrap<Work>(studioCtx.remote.studio.removeMaterial(workId, materialId))
      ),
      listMaterials: (workId: string) => unwrap<MaterialSnapshot[]>(studioCtx.remote.studio.listMaterials(workId)),
      resolveLink: (url: string) => unwrap(studioCtx.remote.studio.resolveLink(url)),
      toolStatus: () => unwrap<ToolStatusReport>(studioCtx.remote.studio.toolStatus()),
      styleCertificate: (accountId: string) => (
        unwrap<StyleCertificate | undefined>(studioCtx.remote.studio.styleCertificate(accountId))
      ),
      verifyStyle: (accountId: string) => unwrap<StyleProbeResult>(studioCtx.remote.studio.verifyStyle(accountId)),
      officeSettings: () => unwrap<OfficeSettings>(studioCtx.remote.studio.officeSettings()),
      setOfficeEngine: (engine: OfficeEngine) => unwrap<OfficeSettings>(studioCtx.remote.studio.setOfficeEngine(engine)),
      saveTencentParser: (input: TencentParserInput) => (
        unwrap<OfficeSettings>(studioCtx.remote.studio.saveTencentParser(input))
      ),
      beginWpsAuth: (action: 'bind' | 'login') => unwrap<WpsAuthView>(studioCtx.remote.studio.beginWpsAuth(action)),
      wpsAuthState: () => unwrap<WpsAuthView>(studioCtx.remote.studio.wpsAuthState()),
      renameWork: (workId: string, title: string) => (
        unwrap<Work>(studioCtx.remote.studio.renameWork(workId, title))
      ),
      deleteWork: async (workId: string) => {
        await unwrap(studioCtx.remote.studio.deleteWork(workId))
      },
      acceptPatch: (workId: string, patch: Patch) => (
        unwrap<AcceptOutcome>(studioCtx.remote.studio.acceptPatch(workId, patch))
      ),
      completeTurn: (workId: string, text: string, selection: Selection | undefined) => (
        unwrap<TurnResult>(studioCtx.remote.studio.completeTurn(workId, text, selection ?? null))
      ),
      callAdapter: (channel, method, input = '') => (
        unwrap<AdapterOutcome>(studioCtx.remote.studio.callAdapter(channel, method, input))
      ),
      createWxWork: (wxType, title, accountId, sessionId, options) => (
        unwrap<Work>(studioCtx.remote.studio.createWxWork(
          wxType,
          title,
          accountId ?? '',
          sessionId ?? '',
          JSON.stringify(options ?? {}),
        ))
      ),
      saveWxArticle: (workId, patch) => (
        unwrap<Work>(studioCtx.remote.studio.saveWxArticle(workId, JSON.stringify(patch)))
      ),
      saveWxCover: (workId, filename, mime, base64) => (
        unwrap<Work>(studioCtx.remote.studio.saveWxCover(workId, filename, mime, base64))
      ),
      saveWxTietu: (workId, tietu) => (
        unwrap<Work>(studioCtx.remote.studio.saveWxTietu(workId, JSON.stringify(tietu)))
      ),
      renderTietuCards: (workId, cardIds) => (
        unwrap<Work>(studioCtx.remote.studio.renderTietuCards(workId, JSON.stringify(cardIds ?? [])))
      ),
      importTietuImage: (workId, filename, mime, base64) => (
        unwrap<Work>(studioCtx.remote.studio.importTietuImage(workId, filename, mime, base64))
      ),
      readWxAsset: (workId, assetPath) => (
        unwrap<string>(studioCtx.remote.studio.readWxAsset(workId, assetPath))
      ),
      convertWxWork: (workId, targetType, sessionId) => (
        unwrap<Work>(studioCtx.remote.studio.convertWxWork(workId, targetType, sessionId ?? ''))
      ),
    }
    studioCtx.slots.inject('sidebar.panellist', () => studioCtx.slots.register({
      name: 'sidebar.panellist',
      id: PANEL_ID,
      order: 40,
      locale: NS,
      label: () => t('panel'),
    }, StudioIcon))
    studioCtx.slots.inject('main', () => studioCtx.slots.register({
      name: 'main',
      key: PANEL_ID,
      locale: NS,
      children: { 'dsh-matrix-studio.doc-chat': { kind: 'single', scope: 'root' } },
      inject: (): StudioApi => api,
    }, StudioMain))
    studioCtx.slots.inject('dsh-matrix-studio.doc-chat', () => studioCtx.slots.register({
      name: 'dsh-matrix-studio.doc-chat',
      children: { 'dsh-matrix-studio.doc-chat.body': { kind: 'single', scope: 'session' } },
      inject: (): { retain: (sessionId: string) => SessionReference | undefined } => ({
        retain: sessionId => {
          const sessions = studioCtx.get('sessions', false) as RetainableSessions | undefined
          if (sessions === undefined || typeof sessions.retain !== 'function') return undefined
          try {
            return sessions.retain(sessionId, { source: 'matrixStudioDoc', facets: { conversation: true } })
          } catch {
            return undefined
          }
        },
      }),
    }, DocChatSeat))
    studioCtx.slots.inject('dsh-matrix-studio.doc-chat.body', () => studioCtx.slots.register({
      name: 'dsh-matrix-studio.doc-chat.body',
      inject: (): { stage: (sessionId: string, files: readonly File[]) => readonly string[] } => ({
        stage: (sessionId, files) => {
          const conversation = studioCtx.get('conversation', false) as StagingConversation | undefined
          if (conversation === undefined) return []
          try {
            const binding = (studioCtx.get('sessions', false) as RetainableSessions | undefined)?.binding?.(sessionId)
            const ordinary = binding?.session.getSnapshot?.().subagent == null
            return conversation.createDrafts(sessionId, files, ordinary).map(draft => draft.id)
          } catch {
            // No upload service, or a type that session refuses: the selection
            // text still reached the composer, so the turn is not lost.
            return []
          }
        },
      }),
    }, DocChatBody))
  })
}

export type { WorkList }
