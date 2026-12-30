/**
 * Host remote for the studio shell. Works are read from the active profile.
 * A harness session is bound when the host provides `ctx.sessions`. Listing works does not require one.
 */
import type { DocFormat, DocDocument, DocEdit, DocBlock, Body, CommitResult, TurnContext, DocAsset, Proposal, DocVersion } from '../shared/doc.js'
import type { Context } from '@deepseek-ai/cordis'
import { Remote, TypertRemoteService } from '@deepseek-ai/dsh-typert-protocol'
import type { ChannelId } from '../shared/domain.js'
import type { AdapterOutcome } from '../shared/adapter.js'
import type { AcceptOutcome, Selection, TurnResult } from '../shared/patch.js'
import { WorkStoreError, assertSessionId, createWorkId, newWork, withAccount, withArticleContent, withBlocks, withBrief, withDerivedFrom, withSession, withSources, withStatus, withTietu, withWxType, type BriefInput, type Evidence, type Patch, type TietuCard, type TietuSkinId, type TietuSpec, type Work, type WorkList, type WxContentType, type WxCoverCrop } from '../shared/work.js'
import { extractPlainTextFromHtml, sanitizeWechatHtml, workToWechatHtml } from '../shared/article.js'
import { defaultTietuSpec, extractHashtags, sanitizeTietuPlainText } from '../shared/tietu.js'
import { generateArticleDigest } from '../shared/wx-cover.js'
import type { WxBuiltinSkillState } from '../shared/wx-skill.js'
import { generateArticleCoverPng, importTietuLocalImage, readWxAssetDataUrl, renderWorkTietuCards, saveWxCoverAsset } from './tietu-render.js'
import { clearPendingWxQuotes, installWxContext, setPendingWxQuotes } from './wx-context.js'
import { normalizeWxQuotes } from '../shared/wx-quote.js'
import { getWxSkillState, setWxSkillEnabled as persistWxSkillEnabled } from './wx-skill.js'
import { convertWxWorkOnDisk, registerWxTools } from './wx-tool.js'
import { markdownToBlocks } from '../shared/markdown-blocks.js'
import type { AdoptOutcome, VersionSummary, VersionView } from '../shared/version.js'
import type { MaterialRequest } from '../shared/material.js'
import { MaterialService, defaultHas, defaultPut, defaultRun, defaultTencentGet, defaultTencentPost, type MaterialServiceOutcome } from './materials/service.js'
import { listMaterials, removeMaterials, storeMaterial } from './materials/store.js'
import type { MaterialSnapshot } from '../shared/material.js'
import { recognizeLink } from './materials/registry.js'
import { detectTools } from './tool-status.js'
import type { ToolStatusReport } from '../shared/tool-status.js'
import { hasMcpServer, readToolState, readWpsMcpToken, writeToolState } from './tool-files.js'
import { readOfficeEngine, writeOfficeEngine } from './office-engine.js'
import { classifyWpsAuth } from './materials/office-wps.js'
import { WpsAuthSession } from './materials/wps-auth.js'
import { isOfficeEngine, isTencentRegion, type OfficeSettings, type TencentParserInput, type WpsAuthView } from '../shared/office.js'
import { ensureSecretStore, readTencentParserSecret, writeTencentParserSecret } from './secrets.js'
import { appendVersion, listVersions, readVersion, removeVersions } from './versions.js'
import type { WxRoster } from './wx-accounts.js'
import { migrateWxAccounts } from './wx-migrate.js'
import { dispatchAdapter, invokeAdapter } from './adapters.js'
import { wxAdapterFor } from './wx.js'
import { publishXhs } from './xhs-publish.js'
import { materialsDirectory, profileDirectory, versionsDirectory, worksDirectory } from './profile.js'
import { readStyleCertificate, writeStyleCertificate } from './style-certificates.js'
import { runStyleProbe } from './style-probe.js'
import type { StyleCertificate, StyleProbeResult } from '../shared/style-certificate.js'
import { createFetchHttp } from '../modules/media/channels/wx/http.js'
import { accountDirectoryFor } from './wx-directory.js'
import { registerPatchTool, tryOpenSession } from './session.js'
import { fetchHtmlDocument } from './doc-fetch.js'
import { readWork, saveWork, WorkStore } from './store.js'
import { DocTransfer } from './doc-transfer.js'
import { turnFromPayload, unavailableTurn } from './turn.js'
import { installDocContext } from './doc-context.js'

/** The Office kit as this plugin uses it: matches `@deepseek-ai/dsh-office-kit` `OfficeKit` structurally. */
interface OfficeKitSourceLike {
  readonly key: string
  readonly version: string
  readonly bytes?: number
  read(signal: AbortSignal, maxBytes: number): Promise<{ readonly bytes: Uint8Array; readonly version: string }>
}

interface OfficeKitLike {
  convertTo(input:
    | { path: string; format: string; sheet?: string }
    | { extension: string; format: string; sheet?: string; source: OfficeKitSourceLike; output: { owner: string; name: string } },
  ): Promise<{ path: string }>
  convert?(input: { extension: string; priority: 'foreground' | 'background'; source: OfficeKitSourceLike }): Promise<{ pdf: Uint8Array; missingFonts?: string[] }>
  renderImages?(input: {
    extension: string
    source: OfficeKitSourceLike
    dpi?: number
    maxImages: number
    maxPixels: number
    maxDimension: number
    maxBytes: number
  }): Promise<{
    images: readonly { png: Uint8Array; width: number; height: number; page?: number }[]
    pageCount: number
    missingFonts?: string[]
  }>
}

/**
 * Adapt the host MCP manager to the one call the material service makes.
 * The manager package is not a dependency here, so its shape is probed
 * structurally; a manager that cannot call a tool yields undefined and the
 * caller reports the provider as not connected.
 */
function mcpCaller(
  manager: unknown,
): ((server: string, tool: string, args: Record<string, unknown>) => Promise<unknown>) | undefined {
  if (manager === null || typeof manager !== 'object') return undefined
  const candidate = manager as { callTool?: unknown; call?: unknown }
  const call = typeof candidate.callTool === 'function'
    ? candidate.callTool.bind(manager)
    : typeof candidate.call === 'function'
      ? candidate.call.bind(manager)
      : undefined
  if (call === undefined) return undefined
  return async (server, tool, args) => (call as (input: unknown) => Promise<unknown>)({
    server,
    serverName: server,
    tool,
    toolName: tool,
    arguments: args,
    args,
  })
}

/**
 * Fetch a page and keep its words. The host may not compose a web fetch; this
 * fallback reads the response and drops markup, which is enough for a link the
 * user pasted as reference material.
 */
async function fetchPage(url: string): Promise<{ markdown: string; title?: string } | { failure: 'network' }> {
  let response: Response
  try {
    response = await fetch(url, { headers: { accept: 'text/html,text/plain;q=0.9' } })
  } catch {
    return { failure: 'network' }
  }
  if (response.status >= 400) return { failure: 'network' }
  let html: string
  try {
    html = await response.text()
  } catch {
    return { failure: 'network' }
  }
  const title = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(html)?.[1]?.trim()
  return {
    markdown: htmlToText(html),
    ...(title !== undefined && title.length > 0 ? { title } : {}),
  }
}

/** Tag removal for a page kept as reference text. Not a full HTML parser. */
function htmlToText(html: string): string {
  return html
    .replaceAll(/<(script|style)[\s\S]*?<\/\1>/gi, '')
    .replaceAll(/<\/(p|div|li|h[1-6]|tr|section|article)>/gi, '\n\n')
    .replaceAll(/<br\s*\/?>/gi, '\n')
    .replaceAll(/<[^>]+>/g, '')
    .replaceAll('&nbsp;', ' ')
    .replaceAll('&amp;', '&')
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>')
    .replaceAll('&quot;', '"')
    .replaceAll(/[ \t]+\n/g, '\n')
    .replaceAll(/\n{3,}/g, '\n\n')
    .trim()
}

function configuredProfile(config: unknown): string | undefined {
  if (config === null || typeof config !== 'object') return undefined
  const dir = (config as { profileDir?: unknown }).profileDir
  return typeof dir === 'string' && dir.length > 0 ? dir : undefined
}

function decodePayload(payload: string): unknown {
  try {
    return JSON.parse(payload) as unknown
  } catch {
    return payload
  }
}

function asChannel(value: string): ChannelId {
  if (value === 'xhs' || value === 'wx' || value === 'doc') return value
  throw new WorkStoreError('invalid channel')
}

/**
 * A session id the work may store, or undefined for the empty string the
 * gateway sends when the Client could not mint one. A malformed id is treated
 * as absent rather than failing the whole write.
 */
function usableSessionId(value: string): string | undefined {
  const trimmed = typeof value === 'string' ? value.trim() : ''
  if (trimmed.length === 0) return undefined
  try {
    return assertSessionId(trimmed)
  } catch {
    return undefined
  }
}

export class StudioRemote extends TypertRemoteService {
  private readonly transfers = new DocTransfer()
  readonly store: WorkStore
  readonly profileDir: string | undefined
  /** Where whole-article version snapshots live. Empty when there is no profile. */
  readonly versionsRoot: string
  /** True when 提出块编辑 was installed on a host tool registry. */
  patchToolRegistered: boolean
  /** True when agent/pre-step is hooked to inject document context silently. */
  readonly hasDocContext: boolean
  /** True when agent/pre-step is hooked to inject WeChat context & staged quotes silently. */
  readonly hasWxContext: boolean
  /** The Kingsoft browser login currently in progress, if the page started one. */
  private readonly wpsAuth = new WpsAuthSession()
  private readonly pptxPreviewCache = new Map<string, {
    available: boolean
    mode?: 'images' | 'pdf'
    pageCount?: number
    slides?: { page: number; pngBase64: string; width: number; height: number }[]
    pdfBase64?: string
    missingFonts?: string[]
  }>()
  private readonly docxPdfCache = new Map<string, { available: boolean; pdfBase64?: string; missingFonts?: string[] }>()

  constructor(ctx: Context, config?: unknown) {
    super(ctx, 'studio')
    this.profileDir = configuredProfile(config) ?? profileDirectory(ctx)
    this.store = new WorkStore(this.profileDir === undefined ? undefined : worksDirectory(this.profileDir))
    this.versionsRoot = this.profileDir === undefined ? '' : versionsDirectory(this.profileDir)
    this.patchToolRegistered = registerPatchTool(ctx, this.store.docs)
    registerWxTools(ctx, this.store, this.versionsRoot)
    if (!this.patchToolRegistered) {
      ctx.inject(['tools'], (toolsCtx) => {
        if (!this.patchToolRegistered) this.patchToolRegistered = registerPatchTool(toolsCtx, this.store.docs)
        registerWxTools(toolsCtx, this.store, this.versionsRoot)
      })
    }
    // Every turn of a document's conversation carries that document, so the
    // model writes into it instead of answering beside it. A host without agent
    // events keeps the canvas's own context path.
    this.hasDocContext = installDocContext(ctx, this.store.docs) !== undefined
    this.hasWxContext = installWxContext(ctx, this.store, this.profileDir) !== undefined
    if (this.profileDir !== undefined) {
      void ensureSecretStore(this.profileDir).catch(() => undefined)
    }
  }

  @Remote
  async rebindDocSession(workId: string, oldId: string, newId: string): Promise<Work> {
    const updated = await this.store.docs.updateWork(workId, work => {
      if ((work.sessionId ?? '') !== oldId || !newId || oldId === newId) throw new WorkStoreError('stale')
      return withSession(work, newId)
    })
    this.transfers.cancel(workId)
    return updated
  }

  @Remote
  async getDocAsset(workId: string, assetId: string): Promise<DocAsset> {
    return this.store.docs.getDocAsset(workId, assetId)
  }

  @Remote
  async listDocFormats(): Promise<{ id: DocFormat; available: boolean; disabledReasonKey: string }[]> {
    return this.store.docs.listDocFormats()
  }

  @Remote
  async createDocWork(opId: string, format: DocFormat, title: string, sessionId: string): Promise<{ work: Work; document: DocDocument }> {
    return this.store.docs.createDocWork(opId, format, title, usableSessionId(sessionId))
  }

  /** Download an HTML page. The shell imports the returned markup as a new work. */
  @Remote
  async fetchDocHtml(url: string): Promise<{ html: string; title: string }> {
    return fetchHtmlDocument(url)
  }

  /** Save HTML the shell already holds — a local file, or a page just fetched — as a new document. */
  @Remote
  async importDocWork(opId: string, title: string, html: string, sessionId: string): Promise<{ work: Work; document: DocDocument }> {
    return this.store.docs.importDocWork(opId, title, html, usableSessionId(sessionId))
  }

  /** Save Markdown text the shell already holds — a local `.md` file — as a new Markdown document. */
  @Remote
  async importMarkdownWork(opId: string, title: string, markdown: string, sessionId: string): Promise<{ work: Work; document: DocDocument }> {
    return this.store.docs.importMarkdownWork(opId, title, markdown, usableSessionId(sessionId))
  }

  /** Upload a base64 chunk of a local `.docx`/`.doc` file before calling `importDocxWork`. */
  @Remote
  async uploadDocFileChunk(handle: string, chunk: string): Promise<string> {
    return this.transfers.uploadFile(handle, chunk)
  }

  /** Import an uploaded `.docx` (or `.doc` upgraded via `ctx.officeKit`) as a new Word document work. */
  @Remote
  async importDocxWork(opId: string, title: string, uploadHandle: string, ext: string, sessionId: string): Promise<{ work: Work; document: DocDocument }> {
    const rawBytes = this.transfers.takeFile(uploadHandle)
    const lowerExt = typeof ext === 'string' ? ext.trim().toLowerCase() : '.docx'
    if (lowerExt === '.doc') {
      const officeKit = this.ctx.get('officeKit', false) as OfficeKitLike | undefined
      if (!officeKit || typeof officeKit.convertTo !== 'function') {
        throw new WorkStoreError('doc-requires-officekit')
      }
      const { readFile } = await import('node:fs/promises')
      const version = `import-${opId}-${rawBytes.length}`
      const converted = await officeKit.convertTo({
        extension: 'doc',
        format: 'docx',
        source: {
          key: `matrix-studio:import:${opId}`,
          version,
          bytes: rawBytes.length,
          read: async (_signal, maxBytes) => {
            if (rawBytes.length > maxBytes) throw new Error('input-too-large')
            return { bytes: rawBytes, version }
          },
        },
        output: { owner: 'matrix-studio-import', name: 'upgraded.docx' },
      })
      const upgraded = new Uint8Array(await readFile(converted.path))
      return await this.store.docs.importDocxWork(opId, title, upgraded, usableSessionId(sessionId))
    }
    return this.store.docs.importDocxWork(opId, title, rawBytes, usableSessionId(sessionId))
  }

  /** Import an uploaded `.pptx` (or `.ppt` upgraded via `ctx.officeKit`) as a new PowerPoint work. */
  @Remote
  async importPptxWork(opId: string, title: string, uploadHandle: string, ext: string, sessionId: string): Promise<{ work: Work; document: DocDocument }> {
    const rawBytes = this.transfers.takeFile(uploadHandle)
    const lowerExt = typeof ext === 'string' ? ext.trim().toLowerCase() : '.pptx'
    if (lowerExt === '.ppt') {
      const officeKit = this.ctx.get('officeKit', false) as OfficeKitLike | undefined
      if (!officeKit || typeof officeKit.convertTo !== 'function') {
        throw new WorkStoreError('ppt-requires-officekit')
      }
      const { readFile } = await import('node:fs/promises')
      const version = `import-${opId}-${rawBytes.length}`
      const converted = await officeKit.convertTo({
        extension: 'ppt',
        format: 'pptx',
        source: {
          key: `matrix-studio:import:${opId}`,
          version,
          bytes: rawBytes.length,
          read: async (_signal, maxBytes) => {
            if (rawBytes.length > maxBytes) throw new Error('input-too-large')
            return { bytes: rawBytes, version }
          },
        },
        output: { owner: 'matrix-studio-import', name: 'upgraded.pptx' },
      })
      const upgraded = new Uint8Array(await readFile(converted.path))
      return await this.store.docs.importPptxWork(opId, title, upgraded, usableSessionId(sessionId))
    }
    return this.store.docs.importPptxWork(opId, title, rawBytes, usableSessionId(sessionId))
  }

  /** Optional per-slide PNG (preferred) or PDF fallback preview for a PowerPoint work via host `ctx.officeKit`. */
  @Remote
  async renderPptxPreview(workId: string, revision: number): Promise<{
    available: boolean
    mode?: 'images' | 'pdf'
    pageCount?: number
    slides?: { page: number; pngBase64: string; width: number; height: number }[]
    pdfBase64?: string
    missingFonts?: string[]
  }> {
    const cacheKey = `${workId}:${revision}`
    const cached = this.pptxPreviewCache.get(cacheKey)
    if (cached) {
      this.pptxPreviewCache.delete(cacheKey)
      this.pptxPreviewCache.set(cacheKey, cached)
      return cached
    }
    const officeKit = this.ctx.get('officeKit', false) as OfficeKitLike | undefined
    if (!officeKit || (typeof officeKit.renderImages !== 'function' && typeof officeKit.convert !== 'function' && typeof officeKit.convertTo !== 'function')) {
      return { available: false }
    }
    const { bytes } = await this.store.docs.readPptxBytes(workId, revision)
    const version = `rev-${revision}-${bytes.length}`
    const source: OfficeKitSourceLike = {
      key: `matrix-studio:pptx:${workId}`,
      version,
      bytes: bytes.length,
      read: async (_signal, maxBytes) => {
        if (bytes.length > maxBytes) throw new Error('input-too-large')
        return { bytes, version }
      },
    }
    const remember = (result: {
      available: boolean
      mode?: 'images' | 'pdf'
      pageCount?: number
      slides?: { page: number; pngBase64: string; width: number; height: number }[]
      pdfBase64?: string
      missingFonts?: string[]
    }) => {
      if (result.available) {
        this.pptxPreviewCache.delete(cacheKey)
        this.pptxPreviewCache.set(cacheKey, result)
        while (this.pptxPreviewCache.size > 8) {
          const oldest = this.pptxPreviewCache.keys().next().value
          if (oldest !== undefined) this.pptxPreviewCache.delete(oldest)
        }
      }
      return result
    }
    try {
      if (typeof officeKit.renderImages === 'function') {
        const res = await officeKit.renderImages({
          extension: 'pptx',
          source,
          dpi: 144,
          maxImages: 60,
          maxPixels: 8_000_000,
          maxDimension: 3000,
          maxBytes: 40 * 1024 * 1024,
        })
        if (res.images.length > 0) {
          return remember({
            available: true,
            mode: 'images',
            pageCount: res.pageCount,
            slides: res.images.map((img, i) => ({
              page: img.page ?? i + 1,
              pngBase64: Buffer.from(img.png).toString('base64'),
              width: img.width,
              height: img.height,
            })),
            ...(res.missingFonts?.length ? { missingFonts: res.missingFonts } : {}),
          })
        }
      }
      if (typeof officeKit.convert === 'function') {
        const res = await officeKit.convert({ extension: 'pptx', priority: 'foreground', source })
        if (res.pdf instanceof Uint8Array && res.pdf.length > 0) {
          return remember({
            available: true,
            mode: 'pdf',
            pdfBase64: Buffer.from(res.pdf).toString('base64'),
            ...(res.missingFonts?.length ? { missingFonts: res.missingFonts } : {}),
          })
        }
      }
      if (typeof officeKit.convertTo === 'function') {
        const { readFile } = await import('node:fs/promises')
        const out = await officeKit.convertTo({
          extension: 'pptx',
          format: 'pdf',
          source,
          output: { owner: `matrix-studio:${workId}`, name: `v${revision}.pdf` },
        })
        const pdf = await readFile(out.path)
        return remember({ available: true, mode: 'pdf', pdfBase64: Buffer.from(pdf).toString('base64') })
      }
      return { available: false }
    } catch {
      return { available: false }
    }
  }

  /** Optional paginated PDF preview for a Word work via host `ctx.officeKit`. */
  @Remote
  async renderDocxPdf(workId: string, revision: number): Promise<{ available: boolean; pdfBase64?: string; missingFonts?: string[] }> {
    const cacheKey = `${workId}:${revision}`
    const cached = this.docxPdfCache.get(cacheKey)
    if (cached) {
      this.docxPdfCache.delete(cacheKey)
      this.docxPdfCache.set(cacheKey, cached)
      return cached
    }
    const officeKit = this.ctx.get('officeKit', false) as OfficeKitLike | undefined
    if (!officeKit || (typeof officeKit.convert !== 'function' && typeof officeKit.convertTo !== 'function')) {
      return { available: false }
    }
    const { bytes } = await this.store.docs.readDocxBytes(workId, revision)
    const version = `rev-${revision}-${bytes.length}`
    const source: OfficeKitSourceLike = {
      key: `matrix-studio:docx:${workId}`,
      version,
      bytes: bytes.length,
      read: async (_signal, maxBytes) => {
        if (bytes.length > maxBytes) throw new Error('input-too-large')
        return { bytes, version }
      },
    }
    const remember = (result: { available: boolean; pdfBase64?: string; missingFonts?: string[] }) => {
      if (result.available) {
        this.docxPdfCache.delete(cacheKey)
        this.docxPdfCache.set(cacheKey, result)
        while (this.docxPdfCache.size > 8) {
          const oldest = this.docxPdfCache.keys().next().value
          if (oldest !== undefined) this.docxPdfCache.delete(oldest)
        }
      }
      return result
    }
    try {
      if (typeof officeKit.convert === 'function') {
        const res = await officeKit.convert({ extension: 'docx', priority: 'foreground', source })
        if (res.pdf instanceof Uint8Array && res.pdf.length > 0) {
          return remember({
            available: true,
            pdfBase64: Buffer.from(res.pdf).toString('base64'),
            ...(res.missingFonts?.length ? { missingFonts: res.missingFonts } : {}),
          })
        }
      }
      if (typeof officeKit.convertTo === 'function') {
        const { readFile } = await import('node:fs/promises')
        const out = await officeKit.convertTo({
          extension: 'docx',
          format: 'pdf',
          source,
          output: { owner: `matrix-studio:${workId}`, name: `v${revision}.pdf` },
        })
        const pdf = await readFile(out.path)
        return remember({ available: true, pdfBase64: Buffer.from(pdf).toString('base64') })
      }
      return { available: false }
    } catch {
      return { available: false }
    }
  }

  @Remote
  async readDoc(workId: string, knownRevision: number): Promise<DocDocument | { unchanged: true; revision: number }> {
    return knownRevision > 0
      ? this.store.docs.readDoc(workId, knownRevision)
      : this.store.docs.readDoc(workId)
  }

  @Remote
  async saveDocBlocks(workId: string, edit: DocEdit): Promise<CommitResult> {
    return this.store.docs.saveDocBlocks(workId, edit)
  }

  @Remote
  async saveDocStructure(workId: string, opId: string, epoch: number, baseDocRevision: number, blocks: DocBlock[]): Promise<CommitResult> {
    return this.store.docs.saveDocStructure(workId, opId, epoch, baseDocRevision, blocks)
  }

  @Remote
  async prepareDocTurn(turn: TurnContext): Promise<{ requestId: string; expiresAt: string; hostInjected?: boolean }> {
    const result = await this.store.docs.prepareDocTurn(turn)
    return this.hasDocContext ? { ...result, hostInjected: true } : result
  }

  @Remote
  async cancelDocTurn(workId: string, requestId: string): Promise<boolean> {
    if (requestId) this.transfers.cancel(workId, requestId)
    return this.store.docs.cancelDocTurn(workId, requestId)
  }

  @Remote
  async uploadDocChunk(workId: string, handle: string, chunk: string): Promise<string> {
    if (!handle) await this.store.docs.readDoc(workId)
    return this.transfers.upload(workId, handle, chunk)
  }

  @Remote
  async importDocImage(workId: string, uploadHandle: string): Promise<DocAsset> {
    return this.store.docs.importDocImage(workId, this.transfers.take(workId, uploadHandle))
  }

  @Remote
  async getDocThumbnail(workId: string, assetId: string): Promise<string> {
    return this.store.docs.getDocThumbnail(workId, assetId)
  }

  @Remote
  async prepareDocImages(workId: string, requestId: string): Promise<{ refId: string; ordinal: number; handle: string }[]> {
    return this.transfers.publish(workId, requestId, await this.store.docs.prepareDocImages(workId, requestId))
  }

  @Remote
  async takeDocImage(workId: string, requestId: string, handle: string): Promise<string> {
    if (!requestId) throw new WorkStoreError('invalid')
    await this.store.docs.checkDocTurn(workId, requestId)
    return this.transfers.take(workId, handle, requestId)
  }

  @Remote
  async applyDocPatch(workId: string, opId: string, requestId: string, proposal: Proposal): Promise<CommitResult> {
    return this.store.docs.applyDocPatch(workId, opId, requestId, proposal)
  }

  @Remote
  async adoptDoc(workId: string, opId: string, requestId: string, proposal: Proposal): Promise<CommitResult> {
    return this.store.docs.adoptDoc(workId, opId, requestId, proposal)
  }

  /**
   * Write one assistant answer into the body.
   *
   * The document column sends blocks it already sanitized — either parsed from
   * the proposal's HTML or converted from the answer's Markdown — together with
   * the revision it wrote them against. Nothing is written when the document
   * moved on in the meantime, so a chat answer never overwrites typing it did
   * not see.
   */
  @Remote
  async writeDocBodies(workId: string, opId: string, expectedRevision: number, bodies: Body[], replace: boolean): Promise<CommitResult> {
    const input = Array.isArray(bodies) ? bodies : []
    if (input.length === 0) return { status: 'invalid', ids: [] }
    return this.store.docs.writeAnswer(workId, opId, expectedRevision, input, replace === true)
  }

  @Remote
  async listDocVersions(workId: string, cursor: number): Promise<DocVersion[]> {
    return this.store.docs.listDocVersions(workId, cursor)
  }

  @Remote
  async getDocVersion(workId: string, n: number): Promise<DocDocument> {
    return this.store.docs.getDocVersion(workId, n)
  }

  @Remote
  async restoreDocVersion(workId: string, n: number, baseDocRevision: number, opId: string): Promise<CommitResult> {
    return this.store.docs.restoreDocVersion(workId, n, baseDocRevision, opId)
  }

  @Remote
  async exportDoc(workId: string, revision: number): Promise<{ filename: string; html: string; mime?: string; base64?: string }> {
    return this.store.docs.exportDoc(workId, revision)
  }

  @Remote
  async listWorks(): Promise<WorkList> {
    const roster = await this.prepareAccounts()
    const listed = await this.store.list()
    if (roster === undefined || !roster.worksMigrated) return listed
    const known = new Set(roster.accounts.map(account => account.id))
    const works: Work[] = []
    const errors = [...listed.errors]
    for (const work of listed.works) {
      if (work.channel === 'wx' && (work.accountId === undefined || !known.has(work.accountId))) {
        errors.push({ id: work.id, message: 'invalid account' })
        continue
      }
      works.push(work)
    }
    return { works, errors }
  }

  @Remote
  async createWork(channel: string, accountId: string, sessionId: string): Promise<Work> {
    if (channel === 'doc') throw new WorkStoreError('invalid channel')
    // The typert gateway parses the source signature, so these parameters cannot
    // carry defaults. The client sends '' when no account or session is chosen.
    const id = typeof accountId === 'string' ? accountId.trim() : ''
    const account = id.length > 0 ? id : undefined
    if (channel === 'wx' && this.profileDir !== undefined) {
      const roster = await this.prepareAccounts()
      const known = roster?.accounts.some(item => item.id === account) === true
      if (account !== undefined && !known) throw new WorkStoreError('invalid account')
      if (account === undefined && roster !== undefined && roster.worksMigrated && roster.accounts.length > 0) {
        throw new WorkStoreError('invalid account')
      }
    }
    const given = usableSessionId(sessionId)
    const work = await this.store.create(
      asChannel(channel),
      channel === 'wx' ? account : undefined,
      given,
    )
    if (given !== undefined) return work
    // Hosts that still mint a blank session from the store get one; a session
    // the Client already created arrives above. Neither failing leaves the
    // saved work behind — the page binds a conversation when one is in hand.
    const minted = tryOpenSession(this.ctx)
    if (minted === undefined) return work
    return this.store.attachSession(work.id, minted).catch(() => work)
  }

  /** Migrate a version 1 official-account pair before the roster is read. */
  private async prepareAccounts(): Promise<WxRoster | undefined> {
    if (this.profileDir === undefined) return undefined
    return migrateWxAccounts(this.profileDir, this.store.worksDir)
  }

  /**
   * Bind a session onto a work that was saved before binding existed.
   * The Client names the conversation it minted; older hosts still mint one
   * from the store. A work that already has an id is returned unchanged, so a
   * restart does not mint a replacement log.
   */
  @Remote
  async ensureSession(workId: string, sessionId: string): Promise<Work> {
    if (this.store.worksDir === undefined) throw new WorkStoreError('no-profile')
    const current = await readWork(this.store.worksDir, workId)
    if (current.sessionId !== undefined) return current
    const given = usableSessionId(sessionId) ?? tryOpenSession(this.ctx)
    if (given === undefined) throw new WorkStoreError('no-session')
    return this.store.attachSession(workId, given)
  }

  @Remote
  async addEvidence(workId: string, evidence: Evidence): Promise<Work> {
    return this.store.addEvidence(workId, evidence)
  }

  /**
   * Store the topic card's content. Only the topic is required; omitted fields
   * are dropped. Blocks, status, and account ownership stay as stored.
   */
  @Remote
  async saveBrief(workId: string, brief: BriefInput): Promise<Work> {
    return this.store.saveBrief(workId, brief)
  }

  /**
   * Adopt one assistant answer as the work's body.
   *
   * The Markdown is split into blocks and stored, and the same blocks are
   * appended as a version so the previous body can be restored. The status
   * moves from 创作中 to 待确认; a delivered work is not rewritten.
   */
  @Remote
  async adoptVersion(workId: string, markdown: string, label: string): Promise<AdoptOutcome> {
    const dir = this.store.worksDir
    if (dir === undefined) throw new WorkStoreError('no-profile')
    const current = await readWork(dir, workId)
    if (current.channel === 'doc') throw new WorkStoreError('invalid channel')
    if (current.status === '已交付') throw new WorkStoreError('work already delivered')
    // Same gateway rule as createWork: the signature cannot carry a default,
    // so an empty label arrives as ''.
    const chosen = typeof label === 'string' ? label.trim() : ''
    const text = chosen.length > 0 ? label : markdown
    if (text.trim().length === 0) throw new WorkStoreError('empty version')

    // The existing title block is already the one the user accepted, so the
    // split keeps it instead of promoting the answer's first line.
    const keptTitle = current.blocks.filter(block => block.kind === 'title')
    const split = markdownToBlocks(markdown, { idPrefix: `v${Date.now().toString(36)}-`, keepTitle: keptTitle.length > 0 })
    if (split.length === 0) throw new WorkStoreError('empty version')

    const next = current.status === '创作中' ? withStatus(current, '待确认') : current
    const body = withBlocks(next, [...keptTitle.map(block => ({ ...block })), ...split])
    const saved = await saveWork(dir, body)
    const receiptVersion = saved.receipt?.version
    const version = await appendVersion(this.versionsRoot, {
      workId: saved.id,
      title: saved.blocks.find(block => block.kind === 'title')?.text ?? saved.title,
      blocks: split,
      origin: 'turn',
      // A version a delivered work points at must survive this prune, so it is
      // handed to appendVersion rather than pinned afterwards (by then it is gone).
      ...(receiptVersion === undefined ? {} : { keep: receiptVersion }),
    })
    return {
      work: saved,
      version: { n: version.n, createdAt: version.createdAt, origin: version.origin, title: version.title, chars: version.blocks.reduce((sum, block) => sum + [...block.text].length, 0) },
    }
  }

  /** Every stored version of one work, newest first. */
  @Remote
  async listVersions(workId: string): Promise<VersionSummary[]> {
    return listVersions(this.versionsRoot, workId)
  }

  /**
   * Fetch one material, store its snapshot, and attach the reference.
   * A failure writes nothing, so the work never points at a missing snapshot.
   */
  @Remote
  async addMaterial(workId: string, request: MaterialRequest): Promise<MaterialServiceOutcome> {
    return this.materials().add(workId, request)
  }

  /** Drop one source reference and its snapshot. Blocks stay as stored. */
  @Remote
  async removeMaterial(workId: string, materialId: string): Promise<Work> {
    return this.materials().remove(workId, materialId)
  }

  /**
   * The snapshot bodies of one work, in the order the work lists them.
   * Read at send time so the page never holds material text longer than needed.
   */
  @Remote
  async listMaterials(workId: string): Promise<MaterialSnapshot[]> {
    if (this.profileDir === undefined) throw new WorkStoreError('no-profile')
    const work = await readWork(this.worksDir(), workId)
    const stored = await listMaterials(materialsDirectory(this.profileDir), workId)
    const byId = new Map(stored.map(item => [item.id, item]))
    return (work.sources ?? [])
      .map(ref => byId.get(ref.id))
      .filter((item): item is MaterialSnapshot => item !== undefined)
  }

  private worksDir(): string {
    const dir = this.store.worksDir
    if (dir === undefined) throw new WorkStoreError('no-profile')
    return dir
  }

  /** Name the provider a link would use, without fetching it. */
  @Remote
  resolveLink(url: string): { provider?: string; unsupported?: true } {
    const recognized = recognizeLink(url)
    if (recognized === undefined) return { unsupported: true }
    if (recognized.provider === 'web' || recognized.provider === 'wechat') return { unsupported: true }
    return { provider: recognized.provider }
  }

  /**
   * Detect the material tools and cache the answer. A cached report is drawn
   * first on the next visit, then refreshed in the background.
   */
  @Remote
  async toolStatus(): Promise<ToolStatusReport> {
    // Each service is looked up at call time: a profile may load the Office kit
    // or the MCP manager after this plugin, and a missing one is not an error.
    const officeKit = this.ctx.get('officeKit', false)
    const mcpManager = this.ctx.get('mcpManager', false)
    const wpsToken = this.profileDir === undefined ? undefined : await readWpsMcpToken(this.profileDir)
    const profileDir = this.profileDir
    const report = await detectTools({
      hasOffice: async () => officeKit !== undefined,
      has: command => defaultHas(command),
      wpsMcpConfigured: async () => wpsToken !== undefined,
      tencentConnected: async () => hasMcpServer(mcpManager, 'tencent-docs'),
      officeEngine: async () => profileDir === undefined ? 'host' : readOfficeEngine(profileDir),
      tencentConfigured: async () => {
        if (profileDir === undefined) return false
        return await readTencentParserSecret(profileDir) !== undefined
      },
      // The CLI keeps its own session. A present binary that is signed out is
      // needs-auth, which is the state the login button is for.
      wpsAuth: async () => {
        const probe = await defaultRun('kdocs-cli', ['auth', 'status'], 4_000)
        return classifyWpsAuth(probe.stdout, probe.stderr, probe.code)
      },
      feishuSignedIn: async () => {
        const probe = await defaultRun('lark-cli', ['auth', 'status'], 4_000)
        if (probe.code !== 0) return false
        const text = `${probe.stdout}\n${probe.stderr}`
        return !/not logged in|unauthor|expired|no token/i.test(text)
      },
      now: () => new Date().toISOString(),
    })
    if (this.profileDir !== undefined) {
      // Await so a reader right after this call sees the same report. A failed
      // write only loses the cache, never the answer.
      await writeToolState(this.profileDir, report).catch(() => undefined)
    }
    return report
  }

  /** The last style probe for one account, or nothing when it has never been run. */
  @Remote
  async styleCertificate(accountId: string): Promise<StyleCertificate | undefined> {
    if (this.profileDir === undefined) return undefined
    return readStyleCertificate(this.profileDir, accountId)
  }

  /**
   * Write the style fixture into this account's draft box and remember what survived.
   * Saving credentials does not call this. The fixture draft is not deleted.
   */
  @Remote
  async verifyStyle(accountId: string): Promise<StyleProbeResult> {
    if (this.profileDir === undefined) throw new WorkStoreError('no-profile')
    const credentials = await accountDirectoryFor(this.profileDir, this.store.worksDir).read(accountId)
    if (credentials === undefined) return { ok: false, reason: 'unconfigured' }
    const result = await runStyleProbe(createFetchHttp(), credentials, accountId)
    if (result.certificate !== undefined) await writeStyleCertificate(this.profileDir, result.certificate)
    return result
  }

  /** The engine choice and whether a Tencent secret exists. The secret itself stays in the file. */
  @Remote
  async officeSettings(): Promise<OfficeSettings> {
    return this.readOfficeSettings()
  }

  /** Remember which local Office parser this profile uses. */
  @Remote
  async setOfficeEngine(engine: string): Promise<OfficeSettings> {
    if (this.profileDir === undefined) throw new WorkStoreError('no-profile')
    if (!isOfficeEngine(engine)) throw new WorkStoreError('invalid office engine')
    await writeOfficeEngine(this.profileDir, engine)
    return this.readOfficeSettings()
  }

  /**
   * Store the Tencent parser secret beside the other profile secrets.
   * The answer reports that it was saved, not the key.
   */
  @Remote
  async saveTencentParser(input: TencentParserInput): Promise<OfficeSettings> {
    if (this.profileDir === undefined) throw new WorkStoreError('no-profile')
    const secretId = input.secretId.trim()
    const secretKey = input.secretKey.trim()
    if (secretId.length === 0 || secretKey.length === 0 || /\s/.test(secretId) || /\s/.test(secretKey)) {
      throw new WorkStoreError('invalid tencent secret')
    }
    if (!isTencentRegion(input.region)) throw new WorkStoreError('invalid tencent region')
    await writeTencentParserSecret(this.profileDir, { secretId, secretKey, region: input.region })
    return this.readOfficeSettings()
  }

  /** Start the Kingsoft browser login and return whatever code is already printed. */
  @Remote
  beginWpsAuth(action: string): WpsAuthView {
    if (action !== 'bind' && action !== 'login') throw new WorkStoreError('invalid auth action')
    return this.wpsAuth.start(action)
  }

  /** The login the page is showing, including a code that arrived after it opened. */
  @Remote
  wpsAuthState(): WpsAuthView {
    return this.wpsAuth.current()
  }

  private async readOfficeSettings(): Promise<OfficeSettings> {
    if (this.profileDir === undefined) return { engine: 'host', tencentConfigured: false }
    const engine = await readOfficeEngine(this.profileDir)
    const secret = await readTencentParserSecret(this.profileDir)
    return {
      engine,
      tencentConfigured: secret !== undefined,
      ...(secret === undefined ? {} : { region: secret.region }),
    }
  }

  /** The material service for this profile. Built once per remote. */
  private materialService: MaterialService | undefined
  private materials(): MaterialService {
    if (this.materialService !== undefined) return this.materialService
    if (this.profileDir === undefined) throw new WorkStoreError('no-profile')
    const profileDir = this.profileDir
    const officeKit = this.ctx.get('officeKit', false) as OfficeKitLike | undefined
    const mcp = mcpCaller(this.ctx.get('mcpManager', false))
    this.materialService = new MaterialService({
      worksDir: this.store.worksDir,
      materialsRoot: materialsDirectory(profileDir),
      ...(officeKit === undefined ? {} : { officeKit }),
      ...(mcp === undefined ? {} : { mcpCall: mcp }),
      officeEngine: () => readOfficeEngine(profileDir),
      tencentSecret: () => readTencentParserSecret(profileDir),
      tencentHttp: { post: defaultTencentPost, get: defaultTencentGet },
      wpsPut: defaultPut,
      // The host may not compose a web fetch; this fallback reads the response
      // and drops markup, enough for a link pasted as reference material.
      fetchWeb: (url: string) => fetchPage(url),
      run: defaultRun,
      has: defaultHas,
    })
    // The WPS MCP pair is read once per remote; a token changed later needs a
    // new host or a reopened profile, and the Sources page reports it as such.
    void readWpsMcpToken(profileDir).then(pair => {
      if (pair !== undefined) this.materialService?.useWpsMcp(pair)
    }).catch(() => undefined)
    return this.materialService
  }

  /**
   * Restore one stored version. This appends a new version rather than
   * rewriting history, so the version a user came from stays selectable.
   */
  @Remote
  async restoreVersion(workId: string, n: number): Promise<AdoptOutcome> {
    const dir = this.store.worksDir
    if (dir === undefined) throw new WorkStoreError('no-profile')
    const stored = await readVersion(this.versionsRoot, workId, n)
    if (stored === undefined) throw new WorkStoreError('missing version')
    const current = await readWork(dir, workId)
    if (current.channel === 'doc') throw new WorkStoreError('invalid channel')
    const htmlBlock = stored.blocks.find(b => b.id === 'wx-html-snapshot')
    if (current.channel === 'wx' && (htmlBlock !== undefined || current.articleHtml !== undefined)) {
      const restoredTitle = (stored.title || current.title).slice(0, 80)
      const restoredHtml = htmlBlock !== undefined
        ? htmlBlock.text
        : workToWechatHtml({ ...current, articleHtml: undefined, blocks: stored.blocks }, current.articleThemeId)
      const digestBlock = stored.blocks.find(b => b.id === 'wx-digest-snapshot')
      const restoredDigest = digestBlock?.text.trim()
        || generateArticleDigest(restoredTitle, restoredHtml)
      const next = withArticleContent(current, {
        title: restoredTitle,
        articleHtml: restoredHtml,
        articleDigest: restoredDigest,
      })
      const saved = await saveWork(dir, next)
      const receiptVersion = saved.receipt?.version
      const snapshotBlocks = [
        { id: 'wx-html-snapshot', kind: 'paragraph', revision: 1, text: restoredHtml },
        ...(restoredDigest.length > 0 ? [{ id: 'wx-digest-snapshot', kind: 'digest', revision: 1, text: restoredDigest }] : []),
      ]
      const version = await appendVersion(this.versionsRoot, {
        workId: saved.id,
        title: saved.title,
        blocks: snapshotBlocks,
        origin: 'restore',
        ...(receiptVersion === undefined ? {} : { keep: receiptVersion }),
      })
      return {
        work: saved,
        version: {
          n: version.n,
          createdAt: version.createdAt,
          origin: version.origin,
          title: version.title,
          chars: [...extractPlainTextFromHtml(restoredHtml)].length,
        },
      }
    }
    if (current.status === '已交付') throw new WorkStoreError('work already delivered')
    const saved = await saveWork(dir, withBlocks(current, stored.blocks))
    const receiptVersion = saved.receipt?.version
    const version = await appendVersion(this.versionsRoot, {
      workId: saved.id,
      title: stored.title,
      blocks: stored.blocks,
      origin: 'restore',
      ...(receiptVersion === undefined ? {} : { keep: receiptVersion }),
    })
    return {
      work: saved,
      version: { n: version.n, createdAt: version.createdAt, origin: version.origin, title: version.title, chars: version.blocks.reduce((sum, block) => sum + [...block.text].length, 0) },
    }
  }

  @Remote
  async renameWork(workId: string, title: string): Promise<Work> {
    return this.store.rename(workId, title)
  }

  @Remote
  async deleteWork(workId: string): Promise<string> {
    await this.store.remove(workId)
    this.transfers.cancel(workId)
    // Snapshots and versions are keyed by work id and are useless without it.
    // A failure here is logged and does not undo the delete.
    if (this.profileDir !== undefined) {
      const profileDir = this.profileDir
      await Promise.all([
        removeMaterials(materialsDirectory(profileDir), workId).catch(() => undefined),
        removeVersions(versionsDirectory(profileDir), workId).catch(() => undefined),
      ])
    }
    return workId
  }

  /**
   * Copy a work into a new one so a delivered article can be revised without
   * touching its receipt. Blocks and material references come along; the
   * status returns to 创作中 and no session or receipt is carried over.
   */
  @Remote
  async copyWork(workId: string, sessionId: string): Promise<Work> {
    const dir = this.store.worksDir
    if (dir === undefined) throw new WorkStoreError('no-profile')
    const current = await readWork(dir, workId)
    if (current.channel === 'doc') return this.store.docs.copyDocWork(workId, usableSessionId(sessionId))
    const copy = newWork(current.channel, createWorkId(), current.title)
    const withBody = withBlocks(copy, current.blocks)
    const withSourcesCopy = current.sources === undefined ? withBody : withSources(withBody, current.sources)
    const withBriefCopy = current.brief === undefined ? withSourcesCopy : withBrief(withSourcesCopy, current.brief)
    const withAccountCopy = current.accountId === undefined ? withBriefCopy : withAccount(withBriefCopy, current.accountId)
    // Materials live under the source work's directory; give the copy its own
    // snapshots so deleting either work leaves the other intact.
    if (current.sources !== undefined && this.profileDir !== undefined) {
      await this.duplicateSnapshots(current.id, copy.id)
    }
    // Same rule as createWork: a conversation the Client minted, an older
    // host's mint, or none — the copy is saved either way.
    const given = usableSessionId(sessionId) ?? tryOpenSession(this.ctx)
    return saveWork(dir, given === undefined ? withAccountCopy : withSession(withAccountCopy, given))
  }

  /** Copy every snapshot body of one work into another work's directory. */
  private async duplicateSnapshots(fromId: string, toId: string): Promise<void> {
    if (this.profileDir === undefined) return
    const root = materialsDirectory(this.profileDir)
    const stored = await listMaterials(root, fromId).catch(() => [])
    for (const snapshot of stored) {
      await storeMaterial(root, {
        id: snapshot.id,
        workId: toId,
        kind: snapshot.kind,
        provider: snapshot.provider,
        title: snapshot.title,
        origin: snapshot.origin,
        markdown: snapshot.markdown,
        ...(snapshot.truncated ? { truncated: true } : {}),
        now: snapshot.capturedAt,
      }).catch(() => undefined)
    }
  }

  /**
   * One stored version, read-only. The canvas shows it without touching the
   * body; restoring it is a separate call.
   */
  @Remote
  async getVersion(workId: string, n: number): Promise<VersionView> {
    const stored = await readVersion(this.versionsRoot, workId, n)
    if (stored === undefined) throw new WorkStoreError('missing version')
    return {
      n: stored.n,
      createdAt: stored.createdAt,
      origin: stored.origin,
      title: stored.title,
      blocks: stored.blocks,
    }
  }

  /** The cached tool report, so the Sources page paints before it rechecks. */
  @Remote
  async cachedToolStatus(): Promise<ToolStatusReport | undefined> {
    if (this.profileDir === undefined) return undefined
    return readToolState(this.profileDir).catch(() => undefined)
  }

  @Remote
  async acceptPatch(workId: string, patch: Patch): Promise<AcceptOutcome> {
    return this.store.accept(workId, patch)
  }

  /**
   * The host can open an empty session log, but this package has no path that
   * submits a turn on a work's own session. The draft is left untouched.
   */
  @Remote
  async completeTurn(workId: string, text: string, selection: Selection | null): Promise<TurnResult> {
    void workId
    void text
    void selection
    return unavailableTurn()
  }

  /**
   * Parse a patch payload that was already produced.
   * This is the path used when no tool registry was present. It does not submit a turn.
   */
  @Remote
  async interpretTurn(payload: string): Promise<TurnResult> {
    return turnFromPayload(decodePayload(payload))
  }

  @Remote
  async callAdapter(channel: string, method: string, input: string): Promise<AdapterOutcome> {
    if (channel === 'xhs' && method === 'deliver') return publishXhs(this.store, input)
    if (channel === 'wx') return invokeAdapter(wxAdapterFor(this.profileDir, this.store), method, input)
    return dispatchAdapter(channel, method, input)
  }

  /** Create a new WeChat Article or Tietu work (works even before AppID/AppSecret are configured). */
  @Remote
  async createWxWork(
    wxType: string,
    title: string,
    accountId: string,
    sessionId: string,
    optionsJson: string,
  ): Promise<Work> {
    const dir = this.worksDir()
    const kind: WxContentType = wxType === 'tietu' ? 'tietu' : 'article'
    const opts = decodePayload(optionsJson)
    const rec = opts !== null && typeof opts === 'object' && !Array.isArray(opts) ? opts as Record<string, unknown> : {}
    const cleanTitle = title.trim().slice(0, 80)
    let work = withWxType(newWork('wx', createWorkId(), cleanTitle), kind)
    if (accountId.trim().length > 0) work = withAccount(work, accountId.trim())
    const bound = usableSessionId(sessionId) ?? tryOpenSession(this.ctx)
    if (bound !== undefined) work = withSession(work, bound)
    if (rec.brief && typeof rec.brief === 'object' && !Array.isArray(rec.brief)) {
      const b = rec.brief as Record<string, unknown>
      if (typeof b.topic === 'string' && b.topic.trim().length > 0) {
        work = withBrief(work, {
          topic: b.topic.trim(),
          ...(typeof b.requirements === 'string' ? { requirements: b.requirements } : {}),
        })
      }
    }
    if (typeof rec.derivedFromWorkId === 'string' && rec.derivedFromWorkId.trim().length > 0) {
      work = withDerivedFrom(work, rec.derivedFromWorkId.trim())
    }
    if (kind === 'article') {
      const themeId = typeof rec.themeId === 'string' && rec.themeId.trim().length > 0 ? rec.themeId.trim() : 'editorial-sage'
      work = withArticleContent(work, {
        title: cleanTitle,
        articleHtml: '',
        articleThemeId: themeId,
        articleDigest: '',
      })
      work = { ...work, dirtySinceSync: false }
    } else {
      const skinId: TietuSkinId = rec.skinId === 'dark' || rec.skinId === 'warm' ? rec.skinId : 'sage'
      const spec = defaultTietuSpec(cleanTitle, skinId)
      work = withTietu(work, spec)
      const renderedCards = await renderWorkTietuCards(dir, work)
      work = withTietu(work, { ...work.tietu!, cards: renderedCards })
      work = { ...work, dirtySinceSync: false }
    }
    return saveWork(dir, work)
  }

  /** Save WeChat article title, canonical WeChat-compatible HTML, template id, digest, or cover. */
  @Remote
  async saveWxArticle(workId: string, patchJson: string): Promise<Work> {
    const dir = this.worksDir()
    const current = await readWork(dir, workId)
    const raw = decodePayload(patchJson)
    const rec = raw !== null && typeof raw === 'object' && !Array.isArray(raw) ? raw as Record<string, unknown> : {}
    const themeId = typeof rec.articleThemeId === 'string' && rec.articleThemeId.length > 0
      ? rec.articleThemeId
      : (current.articleThemeId ?? 'editorial-sage')
    const sanitizedHtml = typeof rec.articleHtml === 'string'
      ? sanitizeWechatHtml(rec.articleHtml, themeId)
      : undefined
    const nextTitle = typeof rec.title === 'string' ? rec.title : current.title
    const explicitDigest = typeof rec.articleDigest === 'string' ? rec.articleDigest : undefined
    const autoDigest = explicitDigest === undefined && (!current.articleDigest || current.articleDigest.trim().length === 0) && sanitizedHtml !== undefined
      ? generateArticleDigest(nextTitle, sanitizedHtml)
      : undefined
    const next = withArticleContent(current, {
      ...(typeof rec.title === 'string' ? { title: rec.title } : {}),
      ...(sanitizedHtml !== undefined ? { articleHtml: sanitizedHtml } : {}),
      ...(typeof rec.articleThemeId === 'string' ? { articleThemeId: themeId } : {}),
      ...(explicitDigest !== undefined ? { articleDigest: explicitDigest } : autoDigest ? { articleDigest: autoDigest } : {}),
      ...(rec.coverCrop && typeof rec.coverCrop === 'object' && !Array.isArray(rec.coverCrop)
        ? { coverCrop: rec.coverCrop as WxCoverCrop } : {}),
    })
    const saved = await saveWork(dir, next)
    const contentChanged = (sanitizedHtml !== undefined && sanitizedHtml !== current.articleHtml)
      || nextTitle !== current.title
      || (explicitDigest !== undefined && explicitDigest !== current.articleDigest)
    if (sanitizedHtml !== undefined && contentChanged && this.versionsRoot.length > 0) {
      const receiptVersion = saved.receipt?.version
      await appendVersion(this.versionsRoot, {
        workId: saved.id,
        title: saved.title,
        blocks: [
          { id: 'wx-html-snapshot', kind: 'paragraph', revision: 1, text: sanitizedHtml },
          ...(saved.articleDigest ? [{ id: 'wx-digest-snapshot', kind: 'digest', revision: 1, text: saved.articleDigest }] : []),
        ],
        origin: 'turn',
        ...(receiptVersion === undefined ? {} : { keep: receiptVersion }),
      }).catch(() => undefined)
    }
    return saved
  }

  /** Save WeChat cover image bytes into work assets and persist cover metadata + crops on the work. */
  @Remote
  async saveWxCover(workId: string, filename: string, mime: string, base64: string): Promise<Work> {
    const dir = this.worksDir()
    const current = await readWork(dir, workId)
    const validMime = mime === 'image/png' ? 'image/png' : 'image/jpeg'
    const bytes = new Uint8Array(Buffer.from(base64, 'base64'))
    const stored = await saveWxCoverAsset(dir, workId, filename, validMime, bytes)
    const dataUrl = `data:${validMime};base64,${base64}`
    const next = withArticleContent(current, {
      coverCrop: {
        ...(current.coverCrop ?? {}),
        filename,
        mime: validMime,
        assetPath: stored.assetPath,
        dataUrl,
        ratio235: stored.ratio235,
        ratio11: stored.ratio11,
      },
    })
    return saveWork(dir, next)
  }

  /** Generate a standalone 1175×500 (2.35:1 + centered 1:1 safe zone) PNG cover for a WeChat article. */
  @Remote
  async generateWxCover(workId: string, subtitle: string): Promise<Work> {
    const dir = this.worksDir()
    const current = await readWork(dir, workId)
    const cleanSubtitle = typeof subtitle === 'string' && subtitle.trim().length > 0
      ? subtitle.trim()
      : (current.articleDigest ?? '').slice(0, 36)
    const generated = await generateArticleCoverPng(dir, workId, {
      title: current.title || '公众号原创深度好文',
      subtitle: cleanSubtitle,
      templateId: current.articleThemeId ?? 'editorial-sage',
    })
    const next = withArticleContent(current, {
      coverCrop: {
        ...(current.coverCrop ?? {}),
        filename: generated.filename,
        mime: generated.mime,
        assetPath: generated.assetPath,
        dataUrl: generated.dataUrl,
        ratio235: generated.ratio235,
        ratio11: generated.ratio11,
      },
    })
    return saveWork(dir, next)
  }

  /** Save WeChat Tietu spec with strict plain-text description sanitization. */
  @Remote
  async saveWxTietu(workId: string, tietuJson: string): Promise<Work> {
    const dir = this.worksDir()
    const current = await readWork(dir, workId)
    const raw = decodePayload(tietuJson)
    if (raw === null || typeof raw !== 'object' || Array.isArray(raw)) throw new WorkStoreError('invalid tietu')
    const spec = raw as TietuSpec
    const cleanDesc = sanitizeTietuPlainText(spec.description ?? '')
    const normalized: TietuSpec = {
      ...spec,
      description: cleanDesc,
      tags: extractHashtags(cleanDesc),
    }
    const next = withTietu(current, normalized)
    return saveWork(dir, next)
  }

  /** Render template cards of a Tietu work into 1080×1440 PNGs on disk. */
  @Remote
  async renderTietuCards(workId: string, cardIdsJson: string): Promise<Work> {
    const dir = this.worksDir()
    const current = await readWork(dir, workId)
    const parsed = decodePayload(cardIdsJson)
    const ids = Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === 'string') : undefined
    const rendered = await renderWorkTietuCards(dir, current, ids)
    const next = withTietu(current, { ...(current.tietu ?? defaultTietuSpec(current.title)), cards: rendered })
    return saveWork(dir, next)
  }

  /** Import a local JPG/PNG image (≤10MB) into a Tietu work's card sequence. */
  @Remote
  async importTietuImage(workId: string, filename: string, mime: string, base64: string): Promise<Work> {
    const dir = this.worksDir()
    const current = await readWork(dir, workId)
    const bytes = new Uint8Array(Buffer.from(base64, 'base64'))
    const imported = await importTietuLocalImage(dir, workId, filename, mime, bytes)
    const spec = current.tietu ?? defaultTietuSpec(current.title)
    if (spec.cards.length >= 20) throw new WorkStoreError('tietu-cards-limit')
    const card: TietuCard = {
      id: `upload-${Date.now().toString(36)}`,
      order: spec.cards.length,
      source: 'upload',
      aspectRatio: spec.aspectRatio,
      assetPath: imported.assetPath,
      wxMediaHash: imported.sha256,
      payload: { heading: filename.replace(/\.[^.]+$/, '') },
    }
    const next = withTietu(current, { ...spec, cards: [...spec.cards, card] })
    return saveWork(dir, next)
  }

  /** Read a saved work asset (e.g. rendered 1080×1440 card PNG or uploaded image) as a data URL. */
  @Remote
  async readWxAsset(workId: string, assetPath: string): Promise<string> {
    const dir = this.worksDir()
    return (await readWxAssetDataUrl(dir, workId, assetPath)) ?? ''
  }

  /** One-click Article <-> Tietu cross-format conversion, creating a new derived work. */
  @Remote
  async convertWxWork(workId: string, targetType: string, sessionId: string): Promise<Work> {
    const dir = this.worksDir()
    const target = targetType === 'tietu' ? 'tietu' : 'article'
    const bound = usableSessionId(sessionId) ?? tryOpenSession(this.ctx)
    return convertWxWorkOnDisk(dir, workId, target, bound)
  }

  /** Read the latest persisted snapshot of a single WeChat work from disk (for live AI sync). */
  @Remote
  async readWxWork(workId: string): Promise<Work> {
    return readWork(this.worksDir(), workId)
  }

  /** Read the bundled `wechat-mp-writer` skill status (enabled by default). */
  @Remote
  async wxSkillState(): Promise<WxBuiltinSkillState> {
    return getWxSkillState(this.profileDir)
  }

  /** Toggle the bundled `wechat-mp-writer` built-in skill on or off. */
  @Remote
  async setWxSkillEnabled(enabled: boolean): Promise<WxBuiltinSkillState> {
    return persistWxSkillEnabled(this.profileDir, enabled === true)
  }

  /** Stage quoted blocks/tables/text/images for the next WeChat turn. */
  @Remote
  async prepareWxQuotes(workId: string, sessionId: string, quotesJson: string): Promise<{ hostInjected: boolean }> {
    const parsed = decodePayload(quotesJson)
    const quotes = normalizeWxQuotes(parsed)
    setPendingWxQuotes(workId, usableSessionId(sessionId) ?? sessionId, quotes)
    return { hostInjected: this.hasWxContext }
  }

  /** Clear any staged WeChat quotes for a work. */
  @Remote
  async clearWxQuotes(workId: string): Promise<boolean> {
    clearPendingWxQuotes(workId)
    return true
  }
}
