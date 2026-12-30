/**
 * Client face of the host `studio` remote.
 * The web profile does not pre-mount third-party namespaces, so this contribution
 * is what creates `remote.studio`.
 */
import type { DocFormat, DocDocument, DocEdit, DocBlock, CommitResult, TurnContext, DocAsset, Proposal, DocVersion } from '../shared/doc.js'
import type { RemoteResult, TypertRemoteContribution, TypertRemoteNamespace } from '@deepseek-ai/dsh-typert-protocol'
import type { AdapterOutcome } from '../shared/adapter.js'
import type { AcceptOutcome, Selection, TurnResult } from '../shared/patch.js'
import type { AdoptOutcome, VersionSummary, VersionView } from '../shared/version.js'
import type { MaterialOutcome, MaterialRequest, MaterialSnapshot } from '../shared/material.js'
import type { ToolStatusReport } from '../shared/tool-status.js'
import type { OfficeSettings, TencentParserInput, WpsAuthView } from '../shared/office.js'
import type { StyleCertificate, StyleProbeResult } from '../shared/style-certificate.js'
import { isTencentRegion } from '../shared/office.js'

/** What `resolveLink` answers: the provider, or that the link is not a document. */
export interface LinkResolution {
  provider?: string
  unsupported?: true
}
import type { Evidence, BriefInput, Patch, Work, WorkList } from '../shared/work.js'
import type { WxBuiltinSkillState } from '../shared/wx-skill.js'

function strictCodec(typeSymbol: string, parse: (value: unknown) => unknown): TypertRemoteContribution['descriptors'][number]['result'] {
  return {
    mode: 'strict',
    typeSymbol,
    create: () => ({ parse }),
    jsonSchema: { description: typeSymbol },
  }
}

declare module '@deepseek-ai/dsh-typert-protocol' {
  interface TypertRemoteMap {
    'studio/rebindDocSession'(workId: string, oldId: string, newId: string, signal?: AbortSignal): Promise<RemoteResult<Work>>
    'studio/getDocAsset'(workId: string, assetId: string, signal?: AbortSignal): Promise<RemoteResult<DocAsset>>
    'studio/listDocFormats'(signal?: AbortSignal): Promise<RemoteResult<{ id: DocFormat; available: boolean; disabledReasonKey: string }[]>>
    'studio/createDocWork'(opId: string, format: DocFormat, title: string, sessionId: string, signal?: AbortSignal): Promise<RemoteResult<{ work: Work; document: DocDocument }>>
    'studio/fetchDocHtml'(url: string, signal?: AbortSignal): Promise<RemoteResult<{ html: string; title: string }>>
    'studio/importDocWork'(opId: string, title: string, html: string, sessionId: string, signal?: AbortSignal): Promise<RemoteResult<{ work: Work; document: DocDocument }>>
    'studio/importMarkdownWork'(opId: string, title: string, markdown: string, sessionId: string, signal?: AbortSignal): Promise<RemoteResult<{ work: Work; document: DocDocument }>>
    'studio/uploadDocFileChunk'(handle: string, chunk: string, signal?: AbortSignal): Promise<RemoteResult<string>>
    'studio/importDocxWork'(opId: string, title: string, uploadHandle: string, ext: string, sessionId: string, signal?: AbortSignal): Promise<RemoteResult<{ work: Work; document: DocDocument }>>
    'studio/renderDocxPdf'(workId: string, revision: number, signal?: AbortSignal): Promise<RemoteResult<{ available: boolean; pdfBase64?: string; missingFonts?: string[] }>>
    'studio/importPptxWork'(opId: string, title: string, uploadHandle: string, ext: string, sessionId: string, signal?: AbortSignal): Promise<RemoteResult<{ work: Work; document: DocDocument }>>
    'studio/renderPptxPreview'(workId: string, revision: number, signal?: AbortSignal): Promise<RemoteResult<{
      available: boolean
      mode?: 'images' | 'pdf'
      pageCount?: number
      slides?: { page: number; pngBase64: string; width: number; height: number }[]
      pdfBase64?: string
      missingFonts?: string[]
    }>>
    'studio/readDoc'(workId: string, knownRevision: number, signal?: AbortSignal): Promise<RemoteResult<DocDocument | { unchanged: true; revision: number }>>
    'studio/saveDocBlocks'(workId: string, edit: DocEdit, signal?: AbortSignal): Promise<RemoteResult<CommitResult>>
    'studio/saveDocStructure'(workId: string, opId: string, epoch: number, baseDocRevision: number, blocks: DocBlock[], signal?: AbortSignal): Promise<RemoteResult<CommitResult>>
    'studio/prepareDocTurn'(turn: TurnContext, signal?: AbortSignal): Promise<RemoteResult<{ requestId: string; expiresAt: string; hostInjected?: boolean }>>
    'studio/cancelDocTurn'(workId: string, requestId: string, signal?: AbortSignal): Promise<RemoteResult<boolean>>
    'studio/uploadDocChunk'(workId: string, handle: string, chunk: string, signal?: AbortSignal): Promise<RemoteResult<string>>
    'studio/takeDocImage'(workId: string, requestId: string, handle: string, signal?: AbortSignal): Promise<RemoteResult<string>>
    'studio/importDocImage'(workId: string, uploadHandle: string, signal?: AbortSignal): Promise<RemoteResult<DocAsset>>
    'studio/getDocThumbnail'(workId: string, assetId: string, signal?: AbortSignal): Promise<RemoteResult<string>>
    'studio/prepareDocImages'(workId: string, requestId: string, signal?: AbortSignal): Promise<RemoteResult<{ refId: string; ordinal: number; handle: string }[]>>
    'studio/applyDocPatch'(workId: string, opId: string, requestId: string, proposal: Proposal, signal?: AbortSignal): Promise<RemoteResult<CommitResult>>
    'studio/adoptDoc'(workId: string, opId: string, requestId: string, proposal: Proposal, signal?: AbortSignal): Promise<RemoteResult<CommitResult>>
    'studio/writeDocBodies'(
      workId: string,
      opId: string,
      expectedRevision: number,
      bodies: unknown[],
      replace: boolean,
      signal?: AbortSignal,
    ): Promise<RemoteResult<CommitResult>>
    'studio/listDocVersions'(workId: string, cursor: number, signal?: AbortSignal): Promise<RemoteResult<DocVersion[]>>
    'studio/getDocVersion'(workId: string, n: number, signal?: AbortSignal): Promise<RemoteResult<DocDocument>>
    'studio/restoreDocVersion'(workId: string, n: number, baseDocRevision: number, opId: string, signal?: AbortSignal): Promise<RemoteResult<CommitResult>>
    'studio/exportDoc'(workId: string, revision: number, signal?: AbortSignal): Promise<RemoteResult<{ filename: string; html: string; mime?: string; base64?: string }>>
    'studio/listWorks'(signal?: AbortSignal): Promise<RemoteResult<WorkList>>
    'studio/createWork'(channel: string, accountId: string, sessionId: string, signal?: AbortSignal): Promise<RemoteResult<Work>>
    'studio/ensureSession'(workId: string, sessionId: string, signal?: AbortSignal): Promise<RemoteResult<Work>>
    'studio/addEvidence'(workId: string, evidence: Evidence, signal?: AbortSignal): Promise<RemoteResult<Work>>
    'studio/saveBrief'(workId: string, brief: BriefInput, signal?: AbortSignal): Promise<RemoteResult<Work>>
    'studio/adoptVersion'(
      workId: string,
      markdown: string,
      label: string,
      signal?: AbortSignal,
    ): Promise<RemoteResult<AdoptOutcome>>
    'studio/listVersions'(workId: string, signal?: AbortSignal): Promise<RemoteResult<VersionSummary[]>>
    'studio/getVersion'(workId: string, n: number, signal?: AbortSignal): Promise<RemoteResult<VersionView>>
    'studio/copyWork'(workId: string, sessionId: string, signal?: AbortSignal): Promise<RemoteResult<Work>>
    'studio/cachedToolStatus'(signal?: AbortSignal): Promise<RemoteResult<ToolStatusReport | undefined>>
    'studio/addMaterial'(
      workId: string,
      request: MaterialRequest,
      signal?: AbortSignal,
    ): Promise<RemoteResult<MaterialOutcome>>
    'studio/removeMaterial'(workId: string, materialId: string, signal?: AbortSignal): Promise<RemoteResult<Work>>
    'studio/listMaterials'(workId: string, signal?: AbortSignal): Promise<RemoteResult<MaterialSnapshot[]>>
    'studio/resolveLink'(url: string, signal?: AbortSignal): Promise<RemoteResult<LinkResolution>>
    'studio/toolStatus'(signal?: AbortSignal): Promise<RemoteResult<ToolStatusReport>>
    'studio/styleCertificate'(accountId: string, signal?: AbortSignal): Promise<RemoteResult<StyleCertificate | undefined>>
    'studio/verifyStyle'(accountId: string, signal?: AbortSignal): Promise<RemoteResult<StyleProbeResult>>
    'studio/officeSettings'(signal?: AbortSignal): Promise<RemoteResult<OfficeSettings>>
    'studio/setOfficeEngine'(engine: string, signal?: AbortSignal): Promise<RemoteResult<OfficeSettings>>
    'studio/saveTencentParser'(input: TencentParserInput, signal?: AbortSignal): Promise<RemoteResult<OfficeSettings>>
    'studio/beginWpsAuth'(action: string, signal?: AbortSignal): Promise<RemoteResult<WpsAuthView>>
    'studio/wpsAuthState'(signal?: AbortSignal): Promise<RemoteResult<WpsAuthView>>
    'studio/restoreVersion'(
      workId: string,
      n: number,
      signal?: AbortSignal,
    ): Promise<RemoteResult<AdoptOutcome>>
    'studio/renameWork'(workId: string, title: string, signal?: AbortSignal): Promise<RemoteResult<Work>>
    'studio/deleteWork'(workId: string, signal?: AbortSignal): Promise<RemoteResult<string>>
    'studio/acceptPatch'(workId: string, patch: Patch, signal?: AbortSignal): Promise<RemoteResult<AcceptOutcome>>
    'studio/completeTurn'(
      workId: string,
      text: string,
      selection: Selection | null,
      signal?: AbortSignal,
    ): Promise<RemoteResult<TurnResult>>
    'studio/interpretTurn'(payload: string, signal?: AbortSignal): Promise<RemoteResult<TurnResult>>
    'studio/callAdapter'(
      channel: string,
      method: string,
      input: string,
      signal?: AbortSignal,
    ): Promise<RemoteResult<AdapterOutcome>>
    'studio/createWxWork'(wxType: string, title: string, accountId: string, sessionId: string, optionsJson: string, signal?: AbortSignal): Promise<RemoteResult<Work>>
    'studio/saveWxArticle'(workId: string, patchJson: string, signal?: AbortSignal): Promise<RemoteResult<Work>>
    'studio/saveWxCover'(workId: string, filename: string, mime: string, base64: string, signal?: AbortSignal): Promise<RemoteResult<Work>>
    'studio/generateWxCover'(workId: string, subtitle: string, signal?: AbortSignal): Promise<RemoteResult<Work>>
    'studio/saveWxTietu'(workId: string, tietuJson: string, signal?: AbortSignal): Promise<RemoteResult<Work>>
    'studio/renderTietuCards'(workId: string, cardIdsJson: string, signal?: AbortSignal): Promise<RemoteResult<Work>>
    'studio/importTietuImage'(workId: string, filename: string, mime: string, base64: string, signal?: AbortSignal): Promise<RemoteResult<Work>>
    'studio/readWxAsset'(workId: string, assetPath: string, signal?: AbortSignal): Promise<RemoteResult<string>>
    'studio/convertWxWork'(workId: string, targetType: string, sessionId: string, signal?: AbortSignal): Promise<RemoteResult<Work>>
    'studio/readWxWork'(workId: string, signal?: AbortSignal): Promise<RemoteResult<Work>>
    'studio/wxSkillState'(signal?: AbortSignal): Promise<RemoteResult<WxBuiltinSkillState>>
    'studio/setWxSkillEnabled'(enabled: boolean, signal?: AbortSignal): Promise<RemoteResult<WxBuiltinSkillState>>
    'studio/prepareWxQuotes'(workId: string, sessionId: string, quotesJson: string, signal?: AbortSignal): Promise<RemoteResult<{ hostInjected: boolean }>>
    'studio/clearWxQuotes'(workId: string, signal?: AbortSignal): Promise<RemoteResult<boolean>>
  }

  interface TypertRemoteNamespaceMap {
    studio: TypertRemoteNamespace<'studio'>
  }
}

const stringCodec = strictCodec('string', value => {
  if (typeof value !== 'string') throw new Error('dsh-matrix-studio: remote argument must be a string')
  return value
})

const identity = (typeSymbol: string) => strictCodec(typeSymbol, value => value)

const patchCodec = strictCodec('dsh-matrix-studio#Patch', (value): Patch => {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    throw new Error('dsh-matrix-studio: patch must be an object')
  }
  const raw = value as Record<string, unknown>
  if (typeof raw.blockId !== 'string' || raw.blockId.length === 0) throw new Error('dsh-matrix-studio: patch block is missing')
  if (typeof raw.baseRevision !== 'number' || !Number.isInteger(raw.baseRevision) || raw.baseRevision < 1) {
    throw new Error('dsh-matrix-studio: patch revision is missing')
  }
  if (typeof raw.replacement !== 'string') throw new Error('dsh-matrix-studio: patch text is missing')
  return { blockId: raw.blockId, baseRevision: raw.baseRevision, replacement: raw.replacement }
})

const selectionCodec = strictCodec('dsh-matrix-studio#Selection', (value): Selection | null => {
  if (value === null) return null
  if (value === undefined || typeof value !== 'object' || Array.isArray(value)) {
    throw new Error('dsh-matrix-studio: selection must be an object')
  }
  const raw = value as Record<string, unknown>
  if (typeof raw.blockId !== 'string' || raw.blockId.length === 0) throw new Error('dsh-matrix-studio: selection block is missing')
  if (typeof raw.quote !== 'string') throw new Error('dsh-matrix-studio: selection quote is missing')
  if (typeof raw.revision !== 'number' || !Number.isInteger(raw.revision) || raw.revision < 1) {
    throw new Error('dsh-matrix-studio: selection revision is missing')
  }
  return { blockId: raw.blockId, quote: raw.quote, revision: raw.revision }
})

const evidenceCodec = strictCodec('dsh-matrix-studio#Evidence', (value): Evidence => {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    throw new Error('dsh-matrix-studio: evidence must be an object')
  }
  const raw = value as Record<string, unknown>
  if (typeof raw.id !== 'string' || raw.id.length === 0) throw new Error('dsh-matrix-studio: evidence id is missing')
  if (typeof raw.source !== 'string' || raw.source.length === 0) throw new Error('dsh-matrix-studio: evidence source is missing')
  if (typeof raw.capturedAt !== 'string' || raw.capturedAt.length === 0) throw new Error('dsh-matrix-studio: evidence time is missing')
  if (typeof raw.excerpt !== 'string') throw new Error('dsh-matrix-studio: evidence excerpt is missing')
  return { id: raw.id, source: raw.source, capturedAt: raw.capturedAt, excerpt: raw.excerpt }
})

/** A brief crosses the wire as plain JSON; the host re-validates every field. */
const briefCodec = strictCodec('dsh-matrix-studio#BriefInput', (value): BriefInput => {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    throw new Error('dsh-matrix-studio: brief must be an object')
  }
  const raw = value as Record<string, unknown>
  if (typeof raw.topic !== 'string') throw new Error('dsh-matrix-studio: brief topic is missing')
  const text = (key: string): string | undefined => {
    const found = raw[key]
    if (found === undefined) return undefined
    if (typeof found !== 'string') throw new Error(`dsh-matrix-studio: brief ${key} must be a string`)
    return found
  }
  return {
    topic: raw.topic,
    ...(text('requirements') === undefined ? {} : { requirements: text('requirements') }),
    ...(text('audience') === undefined ? {} : { audience: text('audience') }),
    ...(text('tone') === undefined ? {} : { tone: text('tone') }),
    ...(text('length') === undefined ? {} : { length: text('length') }),
  }
})

const tencentParserCodec = strictCodec('dsh-matrix-studio#TencentParserInput', (value): TencentParserInput => {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    throw new Error('dsh-matrix-studio: tencent parser input must be an object')
  }
  const raw = value as Record<string, unknown>
  if (typeof raw.secretId !== 'string' || typeof raw.secretKey !== 'string') {
    throw new Error('dsh-matrix-studio: tencent parser secret is missing')
  }
  if (typeof raw.region !== 'string' || !isTencentRegion(raw.region)) {
    throw new Error('dsh-matrix-studio: tencent parser region is invalid')
  }
  return { secretId: raw.secretId, secretKey: raw.secretKey, region: raw.region }
})

const materialRequestCodec = strictCodec('dsh-matrix-studio#MaterialRequest', (value): MaterialRequest => {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    throw new Error('dsh-matrix-studio: material request must be an object')
  }
  const raw = value as Record<string, unknown>
  const kind = raw.kind
  if (kind !== 'local-text' && kind !== 'local-doc' && kind !== 'image' && kind !== 'cloud-doc' && kind !== 'pasted') {
    throw new Error('dsh-matrix-studio: material kind is invalid')
  }
  const text = (key: string): string | undefined => {
    const found = raw[key]
    if (found === undefined) return undefined
    if (typeof found !== 'string') throw new Error(`dsh-matrix-studio: material ${key} must be a string`)
    return found
  }
  return {
    kind,
    ...(text('path') === undefined ? {} : { path: text('path') }),
    ...(text('url') === undefined ? {} : { url: text('url') }),
    ...(text('text') === undefined ? {} : { text: text('text') }),
    ...(text('title') === undefined ? {} : { title: text('title') }),
  }
})

const numberCodec = strictCodec('number', value => {
  if (typeof value !== 'number' || !Number.isInteger(value) || value < 1) {
    throw new Error('dsh-matrix-studio: a version number must be a positive integer')
  }
  return value
})

const booleanCodec = strictCodec('boolean', value => {
  if (typeof value !== 'boolean') throw new Error('dsh-matrix-studio: a flag must be a boolean')
  return value
})

const emptyCodec = strictCodec('string', value => {
  if (typeof value !== 'string') throw new Error('dsh-matrix-studio: label must be a string')
  return value
})

// Transport checks the envelope. The store checks nested fields against the
// current snapshot while holding the work lock.
const docObjectCodec = strictCodec('dsh-matrix-studio#DocRequest', value => {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('invalid')
  return value
})
const docBlocksCodec = strictCodec('dsh-matrix-studio#DocBlock[]', value => {
  if (!Array.isArray(value)) throw new Error('invalid')
  return value
})
/** Mount this before reading `ctx.remote.studio`. Nothing else publishes the namespace. */
export const studioRemote: TypertRemoteContribution = {
  package: 'dsh-matrix-studio',
  descriptors: [{
    id: 'dsh-matrix-studio#studio/listDocFormats',
    service: 'studio',
    namespace: 'studio',
    method: 'listDocFormats',
    invocation: { kind: 'direct' },
    parameters: [],
    cancellation: { parameter: 'signal' },
    result: identity('dsh-matrix-studio#listDocFormatsResult'),
  }, {
    id: 'dsh-matrix-studio#studio/createDocWork',
    service: 'studio',
    namespace: 'studio',
    method: 'createDocWork',
    invocation: { kind: 'direct' },
    parameters: [
      { name: 'opId', wire: 'opId', source: 'json', codec: stringCodec },
      { name: 'format', wire: 'format', source: 'json', codec: stringCodec },
      { name: 'title', wire: 'title', source: 'json', codec: stringCodec },
      { name: 'sessionId', wire: 'sessionId', source: 'json', codec: stringCodec },
    ],
    cancellation: { parameter: 'signal' },
    result: identity('dsh-matrix-studio#createDocWorkResult'),
  }, {
    id: 'dsh-matrix-studio#studio/fetchDocHtml',
    service: 'studio',
    namespace: 'studio',
    method: 'fetchDocHtml',
    invocation: { kind: 'direct' },
    parameters: [
      { name: 'url', wire: 'url', source: 'json', codec: stringCodec },
    ],
    cancellation: { parameter: 'signal' },
    result: identity('dsh-matrix-studio#fetchDocHtmlResult'),
  }, {
    id: 'dsh-matrix-studio#studio/importDocWork',
    service: 'studio',
    namespace: 'studio',
    method: 'importDocWork',
    invocation: { kind: 'direct' },
    parameters: [
      { name: 'opId', wire: 'opId', source: 'json', codec: stringCodec },
      { name: 'title', wire: 'title', source: 'json', codec: stringCodec },
      { name: 'html', wire: 'html', source: 'json', codec: stringCodec },
      { name: 'sessionId', wire: 'sessionId', source: 'json', codec: stringCodec },
    ],
    cancellation: { parameter: 'signal' },
    result: identity('dsh-matrix-studio#createDocWorkResult'),
  }, {
    id: 'dsh-matrix-studio#studio/importMarkdownWork',
    service: 'studio',
    namespace: 'studio',
    method: 'importMarkdownWork',
    invocation: { kind: 'direct' },
    parameters: [
      { name: 'opId', wire: 'opId', source: 'json', codec: stringCodec },
      { name: 'title', wire: 'title', source: 'json', codec: stringCodec },
      { name: 'markdown', wire: 'markdown', source: 'json', codec: stringCodec },
      { name: 'sessionId', wire: 'sessionId', source: 'json', codec: stringCodec },
    ],
    cancellation: { parameter: 'signal' },
    result: identity('dsh-matrix-studio#createDocWorkResult'),
  }, {
    id: 'dsh-matrix-studio#studio/uploadDocFileChunk',
    service: 'studio',
    namespace: 'studio',
    method: 'uploadDocFileChunk',
    invocation: { kind: 'direct' },
    parameters: [
      { name: 'handle', wire: 'handle', source: 'json', codec: stringCodec },
      { name: 'chunk', wire: 'chunk', source: 'json', codec: stringCodec },
    ],
    cancellation: { parameter: 'signal' },
    result: stringCodec,
  }, {
    id: 'dsh-matrix-studio#studio/importDocxWork',
    service: 'studio',
    namespace: 'studio',
    method: 'importDocxWork',
    invocation: { kind: 'direct' },
    parameters: [
      { name: 'opId', wire: 'opId', source: 'json', codec: stringCodec },
      { name: 'title', wire: 'title', source: 'json', codec: stringCodec },
      { name: 'uploadHandle', wire: 'uploadHandle', source: 'json', codec: stringCodec },
      { name: 'ext', wire: 'ext', source: 'json', codec: stringCodec },
      { name: 'sessionId', wire: 'sessionId', source: 'json', codec: stringCodec },
    ],
    cancellation: { parameter: 'signal' },
    result: identity('dsh-matrix-studio#createDocWorkResult'),
  }, {
    id: 'dsh-matrix-studio#studio/renderDocxPdf',
    service: 'studio',
    namespace: 'studio',
    method: 'renderDocxPdf',
    invocation: { kind: 'direct' },
    parameters: [
      { name: 'workId', wire: 'workId', source: 'json', codec: stringCodec },
      { name: 'revision', wire: 'revision', source: 'json', codec: numberCodec },
    ],
    cancellation: { parameter: 'signal' },
    result: identity('dsh-matrix-studio#renderDocxPdfResult'),
  }, {
    id: 'dsh-matrix-studio#studio/importPptxWork',
    service: 'studio',
    namespace: 'studio',
    method: 'importPptxWork',
    invocation: { kind: 'direct' },
    parameters: [
      { name: 'opId', wire: 'opId', source: 'json', codec: stringCodec },
      { name: 'title', wire: 'title', source: 'json', codec: stringCodec },
      { name: 'uploadHandle', wire: 'uploadHandle', source: 'json', codec: stringCodec },
      { name: 'ext', wire: 'ext', source: 'json', codec: stringCodec },
      { name: 'sessionId', wire: 'sessionId', source: 'json', codec: stringCodec },
    ],
    cancellation: { parameter: 'signal' },
    result: identity('dsh-matrix-studio#createDocWorkResult'),
  }, {
    id: 'dsh-matrix-studio#studio/renderPptxPreview',
    service: 'studio',
    namespace: 'studio',
    method: 'renderPptxPreview',
    invocation: { kind: 'direct' },
    parameters: [
      { name: 'workId', wire: 'workId', source: 'json', codec: stringCodec },
      { name: 'revision', wire: 'revision', source: 'json', codec: numberCodec },
    ],
    cancellation: { parameter: 'signal' },
    result: identity('dsh-matrix-studio#renderPptxPreviewResult'),
  }, {
    id: 'dsh-matrix-studio#studio/readDoc',
    service: 'studio',
    namespace: 'studio',
    method: 'readDoc',
    invocation: { kind: 'direct' },
    parameters: [
      { name: 'workId', wire: 'workId', source: 'json', codec: stringCodec },
      { name: 'knownRevision', wire: 'knownRevision', source: 'json', codec: numberCodec },
    ],
    cancellation: { parameter: 'signal' },
    result: identity('dsh-matrix-studio#readDocResult'),
  }, {
    id: 'dsh-matrix-studio#studio/saveDocBlocks',
    service: 'studio',
    namespace: 'studio',
    method: 'saveDocBlocks',
    invocation: { kind: 'direct' },
    parameters: [
      { name: 'workId', wire: 'workId', source: 'json', codec: stringCodec },
      { name: 'edit', wire: 'edit', source: 'json', codec: docObjectCodec },
    ],
    cancellation: { parameter: 'signal' },
    result: identity('dsh-matrix-studio#saveDocBlocksResult'),
  }, {
    id: 'dsh-matrix-studio#studio/saveDocStructure',
    service: 'studio',
    namespace: 'studio',
    method: 'saveDocStructure',
    invocation: { kind: 'direct' },
    parameters: [
      { name: 'workId', wire: 'workId', source: 'json', codec: stringCodec },
      { name: 'opId', wire: 'opId', source: 'json', codec: stringCodec },
      { name: 'epoch', wire: 'epoch', source: 'json', codec: numberCodec },
      { name: 'baseDocRevision', wire: 'baseDocRevision', source: 'json', codec: numberCodec },
      { name: 'blocks', wire: 'blocks', source: 'json', codec: docBlocksCodec },
    ],
    cancellation: { parameter: 'signal' },
    result: identity('dsh-matrix-studio#saveDocStructureResult'),
  }, {
    id: 'dsh-matrix-studio#studio/prepareDocTurn',
    service: 'studio',
    namespace: 'studio',
    method: 'prepareDocTurn',
    invocation: { kind: 'direct' },
    parameters: [
      { name: 'turn', wire: 'turn', source: 'json', codec: docObjectCodec },
    ],
    cancellation: { parameter: 'signal' },
    result: identity('dsh-matrix-studio#prepareDocTurnResult'),
  }, {
    id: 'dsh-matrix-studio#studio/cancelDocTurn',
    service: 'studio',
    namespace: 'studio',
    method: 'cancelDocTurn',
    invocation: { kind: 'direct' },
    parameters: [
      { name: 'workId', wire: 'workId', source: 'json', codec: stringCodec },
      { name: 'requestId', wire: 'requestId', source: 'json', codec: stringCodec },
    ],
    cancellation: { parameter: 'signal' },
    result: identity('dsh-matrix-studio#cancelDocTurnResult'),
  }, {
    id: 'dsh-matrix-studio#studio/uploadDocChunk',
    service: 'studio', namespace: 'studio', method: 'uploadDocChunk',
    invocation: { kind: 'direct' },
    parameters: [
      { name: 'workId', wire: 'workId', source: 'json', codec: stringCodec },
      { name: 'handle', wire: 'handle', source: 'json', codec: stringCodec },
      { name: 'chunk', wire: 'chunk', source: 'json', codec: stringCodec },
    ],
    cancellation: { parameter: 'signal' },
    result: stringCodec,
  }, {
    id: 'dsh-matrix-studio#studio/takeDocImage',
    service: 'studio', namespace: 'studio', method: 'takeDocImage',
    invocation: { kind: 'direct' },
    parameters: [
      { name: 'workId', wire: 'workId', source: 'json', codec: stringCodec },
      { name: 'requestId', wire: 'requestId', source: 'json', codec: stringCodec },
      { name: 'handle', wire: 'handle', source: 'json', codec: stringCodec },
    ],
    cancellation: { parameter: 'signal' },
    result: stringCodec,
  }, {
    id: 'dsh-matrix-studio#studio/importDocImage',
    service: 'studio',
    namespace: 'studio',
    method: 'importDocImage',
    invocation: { kind: 'direct' },
    parameters: [
      { name: 'workId', wire: 'workId', source: 'json', codec: stringCodec },
      { name: 'uploadHandle', wire: 'uploadHandle', source: 'json', codec: stringCodec },
    ],
    cancellation: { parameter: 'signal' },
    result: identity('dsh-matrix-studio#importDocImageResult'),
  }, {
    id: 'dsh-matrix-studio#studio/getDocThumbnail',
    service: 'studio',
    namespace: 'studio',
    method: 'getDocThumbnail',
    invocation: { kind: 'direct' },
    parameters: [
      { name: 'workId', wire: 'workId', source: 'json', codec: stringCodec },
      { name: 'assetId', wire: 'assetId', source: 'json', codec: stringCodec },
    ],
    cancellation: { parameter: 'signal' },
    result: identity('dsh-matrix-studio#getDocThumbnailResult'),
  }, {
    id: 'dsh-matrix-studio#studio/prepareDocImages',
    service: 'studio',
    namespace: 'studio',
    method: 'prepareDocImages',
    invocation: { kind: 'direct' },
    parameters: [
      { name: 'workId', wire: 'workId', source: 'json', codec: stringCodec },
      { name: 'requestId', wire: 'requestId', source: 'json', codec: stringCodec },
    ],
    cancellation: { parameter: 'signal' },
    result: identity('dsh-matrix-studio#prepareDocImagesResult'),
  }, {
    id: 'dsh-matrix-studio#studio/applyDocPatch',
    service: 'studio',
    namespace: 'studio',
    method: 'applyDocPatch',
    invocation: { kind: 'direct' },
    parameters: [
      { name: 'workId', wire: 'workId', source: 'json', codec: stringCodec },
      { name: 'opId', wire: 'opId', source: 'json', codec: stringCodec },
      { name: 'requestId', wire: 'requestId', source: 'json', codec: stringCodec },
      { name: 'proposal', wire: 'proposal', source: 'json', codec: docObjectCodec },
    ],
    cancellation: { parameter: 'signal' },
    result: identity('dsh-matrix-studio#applyDocPatchResult'),
  }, {
    id: 'dsh-matrix-studio#studio/adoptDoc',
    service: 'studio',
    namespace: 'studio',
    method: 'adoptDoc',
    invocation: { kind: 'direct' },
    parameters: [
      { name: 'workId', wire: 'workId', source: 'json', codec: stringCodec },
      { name: 'opId', wire: 'opId', source: 'json', codec: stringCodec },
      { name: 'requestId', wire: 'requestId', source: 'json', codec: stringCodec },
      { name: 'proposal', wire: 'proposal', source: 'json', codec: docObjectCodec },
    ],
    cancellation: { parameter: 'signal' },
    result: identity('dsh-matrix-studio#adoptDocResult'),
  }, {
    id: 'dsh-matrix-studio#studio/writeDocBodies',
    service: 'studio',
    namespace: 'studio',
    method: 'writeDocBodies',
    invocation: { kind: 'direct' },
    parameters: [
      { name: 'workId', wire: 'workId', source: 'json', codec: stringCodec },
      { name: 'opId', wire: 'opId', source: 'json', codec: stringCodec },
      { name: 'expectedRevision', wire: 'expectedRevision', source: 'json', codec: numberCodec },
      { name: 'bodies', wire: 'bodies', source: 'json', codec: docBlocksCodec },
      { name: 'replace', wire: 'replace', source: 'json', codec: booleanCodec },
    ],
    cancellation: { parameter: 'signal' },
    result: identity('dsh-matrix-studio#writeDocBodiesResult'),
  }, {
    id: 'dsh-matrix-studio#studio/listDocVersions',
    service: 'studio',
    namespace: 'studio',
    method: 'listDocVersions',
    invocation: { kind: 'direct' },
    parameters: [
      { name: 'workId', wire: 'workId', source: 'json', codec: stringCodec },
      { name: 'cursor', wire: 'cursor', source: 'json', codec: numberCodec },
    ],
    cancellation: { parameter: 'signal' },
    result: identity('dsh-matrix-studio#listDocVersionsResult'),
  }, {
    id: 'dsh-matrix-studio#studio/getDocVersion',
    service: 'studio',
    namespace: 'studio',
    method: 'getDocVersion',
    invocation: { kind: 'direct' },
    parameters: [
      { name: 'workId', wire: 'workId', source: 'json', codec: stringCodec },
      { name: 'n', wire: 'n', source: 'json', codec: numberCodec },
    ],
    cancellation: { parameter: 'signal' },
    result: identity('dsh-matrix-studio#getDocVersionResult'),
  }, {
    id: 'dsh-matrix-studio#studio/restoreDocVersion',
    service: 'studio',
    namespace: 'studio',
    method: 'restoreDocVersion',
    invocation: { kind: 'direct' },
    parameters: [
      { name: 'workId', wire: 'workId', source: 'json', codec: stringCodec },
      { name: 'n', wire: 'n', source: 'json', codec: numberCodec },
      { name: 'baseDocRevision', wire: 'baseDocRevision', source: 'json', codec: numberCodec },
      { name: 'opId', wire: 'opId', source: 'json', codec: stringCodec },
    ],
    cancellation: { parameter: 'signal' },
    result: identity('dsh-matrix-studio#restoreDocVersionResult'),
  }, {
    id: 'dsh-matrix-studio#studio/exportDoc',
    service: 'studio',
    namespace: 'studio',
    method: 'exportDoc',
    invocation: { kind: 'direct' },
    parameters: [
      { name: 'workId', wire: 'workId', source: 'json', codec: stringCodec },
      { name: 'revision', wire: 'revision', source: 'json', codec: numberCodec },
    ],
    cancellation: { parameter: 'signal' },
    result: identity('dsh-matrix-studio#exportDocResult'),
  }, {
    id: 'dsh-matrix-studio#studio/rebindDocSession',
    service: 'studio',
    namespace: 'studio',
    method: 'rebindDocSession',
    invocation: { kind: 'direct' },
    parameters: [
      { name: 'workId', wire: 'workId', source: 'json', codec: stringCodec },
      { name: 'oldId', wire: 'oldId', source: 'json', codec: stringCodec },
      { name: 'newId', wire: 'newId', source: 'json', codec: stringCodec },
    ],
    cancellation: { parameter: 'signal' },
    result: identity('dsh-matrix-studio#rebindDocSessionResult'),
  }, {
    id: 'dsh-matrix-studio#studio/getDocAsset',
    service: 'studio',
    namespace: 'studio',
    method: 'getDocAsset',
    invocation: { kind: 'direct' },
    parameters: [
      { name: 'workId', wire: 'workId', source: 'json', codec: stringCodec },
      { name: 'assetId', wire: 'assetId', source: 'json', codec: stringCodec },
    ],
    cancellation: { parameter: 'signal' },
    result: identity('dsh-matrix-studio#getDocAssetResult'),
  }, {
    id: 'dsh-matrix-studio#studio/listWorks',
    service: 'studio',
    namespace: 'studio',
    method: 'listWorks',
    invocation: { kind: 'direct' },
    parameters: [],
    cancellation: { parameter: 'signal' },
    result: identity('dsh-matrix-studio#WorkList'),
  }, {
    id: 'dsh-matrix-studio#studio/createWork',
    service: 'studio',
    namespace: 'studio',
    method: 'createWork',
    invocation: { kind: 'direct' },
    parameters: [
      { name: 'channel', wire: 'channel', source: 'json', codec: stringCodec },
      { name: 'accountId', wire: 'accountId', source: 'json', codec: stringCodec },
      { name: 'sessionId', wire: 'sessionId', source: 'json', codec: stringCodec },
    ],
    cancellation: { parameter: 'signal' },
    result: identity('dsh-matrix-studio#Work'),
  }, {
    id: 'dsh-matrix-studio#studio/ensureSession',
    service: 'studio',
    namespace: 'studio',
    method: 'ensureSession',
    invocation: { kind: 'direct' },
    parameters: [
      { name: 'workId', wire: 'workId', source: 'json', codec: stringCodec },
      { name: 'sessionId', wire: 'sessionId', source: 'json', codec: stringCodec },
    ],
    cancellation: { parameter: 'signal' },
    result: identity('dsh-matrix-studio#Work'),
  }, {
    id: 'dsh-matrix-studio#studio/addEvidence',
    service: 'studio',
    namespace: 'studio',
    method: 'addEvidence',
    invocation: { kind: 'direct' },
    parameters: [
      { name: 'workId', wire: 'workId', source: 'json', codec: stringCodec },
      { name: 'evidence', wire: 'evidence', source: 'json', codec: evidenceCodec },
    ],
    cancellation: { parameter: 'signal' },
    result: identity('dsh-matrix-studio#Work'),
  }, {
    id: 'dsh-matrix-studio#studio/saveBrief',
    service: 'studio',
    namespace: 'studio',
    method: 'saveBrief',
    invocation: { kind: 'direct' },
    parameters: [
      { name: 'workId', wire: 'workId', source: 'json', codec: stringCodec },
      { name: 'brief', wire: 'brief', source: 'json', codec: briefCodec },
    ],
    cancellation: { parameter: 'signal' },
    result: identity('dsh-matrix-studio#Work'),
  }, {
    id: 'dsh-matrix-studio#studio/adoptVersion',
    service: 'studio',
    namespace: 'studio',
    method: 'adoptVersion',
    invocation: { kind: 'direct' },
    parameters: [
      { name: 'workId', wire: 'workId', source: 'json', codec: stringCodec },
      { name: 'markdown', wire: 'markdown', source: 'json', codec: stringCodec },
      { name: 'label', wire: 'label', source: 'json', codec: emptyCodec },
    ],
    cancellation: { parameter: 'signal' },
    result: identity('dsh-matrix-studio#AdoptOutcome'),
  }, {
    id: 'dsh-matrix-studio#studio/listVersions',
    service: 'studio',
    namespace: 'studio',
    method: 'listVersions',
    invocation: { kind: 'direct' },
    parameters: [
      { name: 'workId', wire: 'workId', source: 'json', codec: stringCodec },
    ],
    cancellation: { parameter: 'signal' },
    result: identity('dsh-matrix-studio#VersionSummaryList'),
  }, {
    id: 'dsh-matrix-studio#studio/getVersion',
    service: 'studio',
    namespace: 'studio',
    method: 'getVersion',
    invocation: { kind: 'direct' },
    parameters: [
      { name: 'workId', wire: 'workId', source: 'json', codec: stringCodec },
      { name: 'n', wire: 'n', source: 'json', codec: numberCodec },
    ],
    cancellation: { parameter: 'signal' },
    result: identity('dsh-matrix-studio#VersionView'),
  }, {
    id: 'dsh-matrix-studio#studio/copyWork',
    service: 'studio',
    namespace: 'studio',
    method: 'copyWork',
    invocation: { kind: 'direct' },
    parameters: [
      { name: 'workId', wire: 'workId', source: 'json', codec: stringCodec },
      { name: 'sessionId', wire: 'sessionId', source: 'json', codec: stringCodec },
    ],
    cancellation: { parameter: 'signal' },
    result: identity('dsh-matrix-studio#Work'),
  }, {
    id: 'dsh-matrix-studio#studio/cachedToolStatus',
    service: 'studio',
    namespace: 'studio',
    method: 'cachedToolStatus',
    invocation: { kind: 'direct' },
    parameters: [],
    cancellation: { parameter: 'signal' },
    result: identity('dsh-matrix-studio#ToolStatusReportOrNone'),
  }, {
    id: 'dsh-matrix-studio#studio/restoreVersion',
    service: 'studio',
    namespace: 'studio',
    method: 'restoreVersion',
    invocation: { kind: 'direct' },
    parameters: [
      { name: 'workId', wire: 'workId', source: 'json', codec: stringCodec },
      { name: 'n', wire: 'n', source: 'json', codec: numberCodec },
    ],
    cancellation: { parameter: 'signal' },
    result: identity('dsh-matrix-studio#AdoptOutcome'),
  }, {
    id: 'dsh-matrix-studio#studio/addMaterial',
    service: 'studio',
    namespace: 'studio',
    method: 'addMaterial',
    invocation: { kind: 'direct' },
    parameters: [
      { name: 'workId', wire: 'workId', source: 'json', codec: stringCodec },
      { name: 'request', wire: 'request', source: 'json', codec: materialRequestCodec },
    ],
    cancellation: { parameter: 'signal' },
    result: identity('dsh-matrix-studio#MaterialOutcome'),
  }, {
    id: 'dsh-matrix-studio#studio/removeMaterial',
    service: 'studio',
    namespace: 'studio',
    method: 'removeMaterial',
    invocation: { kind: 'direct' },
    parameters: [
      { name: 'workId', wire: 'workId', source: 'json', codec: stringCodec },
      { name: 'materialId', wire: 'materialId', source: 'json', codec: stringCodec },
    ],
    cancellation: { parameter: 'signal' },
    result: identity('dsh-matrix-studio#Work'),
  }, {
    id: 'dsh-matrix-studio#studio/resolveLink',
    service: 'studio',
    namespace: 'studio',
    method: 'resolveLink',
    invocation: { kind: 'direct' },
    parameters: [
      { name: 'url', wire: 'url', source: 'json', codec: stringCodec },
    ],
    cancellation: { parameter: 'signal' },
    result: identity('dsh-matrix-studio#LinkResolution'),
  }, {
    id: 'dsh-matrix-studio#studio/listMaterials',
    service: 'studio',
    namespace: 'studio',
    method: 'listMaterials',
    invocation: { kind: 'direct' },
    parameters: [
      { name: 'workId', wire: 'workId', source: 'json', codec: stringCodec },
    ],
    cancellation: { parameter: 'signal' },
    result: identity('dsh-matrix-studio#MaterialSnapshotList'),
  }, {
    id: 'dsh-matrix-studio#studio/toolStatus',
    service: 'studio',
    namespace: 'studio',
    method: 'toolStatus',
    invocation: { kind: 'direct' },
    parameters: [],
    cancellation: { parameter: 'signal' },
    result: identity('dsh-matrix-studio#ToolStatusReport'),
  }, {
    id: 'dsh-matrix-studio#studio/styleCertificate',
    service: 'studio',
    namespace: 'studio',
    method: 'styleCertificate',
    invocation: { kind: 'direct' },
    parameters: [
      { name: 'accountId', wire: 'accountId', source: 'json', codec: stringCodec },
    ],
    cancellation: { parameter: 'signal' },
    result: identity('dsh-matrix-studio#StyleCertificateOrNone'),
  }, {
    id: 'dsh-matrix-studio#studio/verifyStyle',
    service: 'studio',
    namespace: 'studio',
    method: 'verifyStyle',
    invocation: { kind: 'direct' },
    parameters: [
      { name: 'accountId', wire: 'accountId', source: 'json', codec: stringCodec },
    ],
    cancellation: { parameter: 'signal' },
    result: identity('dsh-matrix-studio#StyleProbeResult'),
  }, {
    id: 'dsh-matrix-studio#studio/officeSettings',
    service: 'studio',
    namespace: 'studio',
    method: 'officeSettings',
    invocation: { kind: 'direct' },
    parameters: [],
    cancellation: { parameter: 'signal' },
    result: identity('dsh-matrix-studio#OfficeSettings'),
  }, {
    id: 'dsh-matrix-studio#studio/setOfficeEngine',
    service: 'studio',
    namespace: 'studio',
    method: 'setOfficeEngine',
    invocation: { kind: 'direct' },
    parameters: [
      { name: 'engine', wire: 'engine', source: 'json', codec: stringCodec },
    ],
    cancellation: { parameter: 'signal' },
    result: identity('dsh-matrix-studio#OfficeSettings'),
  }, {
    id: 'dsh-matrix-studio#studio/saveTencentParser',
    service: 'studio',
    namespace: 'studio',
    method: 'saveTencentParser',
    invocation: { kind: 'direct' },
    parameters: [
      { name: 'input', wire: 'input', source: 'json', codec: tencentParserCodec },
    ],
    cancellation: { parameter: 'signal' },
    result: identity('dsh-matrix-studio#OfficeSettings'),
  }, {
    id: 'dsh-matrix-studio#studio/beginWpsAuth',
    service: 'studio',
    namespace: 'studio',
    method: 'beginWpsAuth',
    invocation: { kind: 'direct' },
    parameters: [
      { name: 'action', wire: 'action', source: 'json', codec: stringCodec },
    ],
    cancellation: { parameter: 'signal' },
    result: identity('dsh-matrix-studio#WpsAuthView'),
  }, {
    id: 'dsh-matrix-studio#studio/wpsAuthState',
    service: 'studio',
    namespace: 'studio',
    method: 'wpsAuthState',
    invocation: { kind: 'direct' },
    parameters: [],
    cancellation: { parameter: 'signal' },
    result: identity('dsh-matrix-studio#WpsAuthView'),
  }, {
    id: 'dsh-matrix-studio#studio/renameWork',
    service: 'studio',
    namespace: 'studio',
    method: 'renameWork',
    invocation: { kind: 'direct' },
    parameters: [
      { name: 'workId', wire: 'workId', source: 'json', codec: stringCodec },
      { name: 'title', wire: 'title', source: 'json', codec: stringCodec },
    ],
    cancellation: { parameter: 'signal' },
    result: identity('dsh-matrix-studio#Work'),
  }, {
    id: 'dsh-matrix-studio#studio/deleteWork',
    service: 'studio',
    namespace: 'studio',
    method: 'deleteWork',
    invocation: { kind: 'direct' },
    parameters: [
      { name: 'workId', wire: 'workId', source: 'json', codec: stringCodec },
    ],
    cancellation: { parameter: 'signal' },
    result: stringCodec,
  }, {
    id: 'dsh-matrix-studio#studio/acceptPatch',
    service: 'studio',
    namespace: 'studio',
    method: 'acceptPatch',
    invocation: { kind: 'direct' },
    parameters: [
      { name: 'workId', wire: 'workId', source: 'json', codec: stringCodec },
      { name: 'patch', wire: 'patch', source: 'json', codec: patchCodec },
    ],
    cancellation: { parameter: 'signal' },
    result: identity('dsh-matrix-studio#AcceptOutcome'),
  }, {
    id: 'dsh-matrix-studio#studio/completeTurn',
    service: 'studio',
    namespace: 'studio',
    method: 'completeTurn',
    invocation: { kind: 'direct' },
    parameters: [
      { name: 'workId', wire: 'workId', source: 'json', codec: stringCodec },
      { name: 'text', wire: 'text', source: 'json', codec: stringCodec },
      { name: 'selection', wire: 'selection', source: 'json', codec: selectionCodec },
    ],
    cancellation: { parameter: 'signal' },
    result: identity('dsh-matrix-studio#TurnResult'),
  }, {
    id: 'dsh-matrix-studio#studio/interpretTurn',
    service: 'studio',
    namespace: 'studio',
    method: 'interpretTurn',
    invocation: { kind: 'direct' },
    parameters: [
      { name: 'payload', wire: 'payload', source: 'json', codec: stringCodec },
    ],
    cancellation: { parameter: 'signal' },
    result: identity('dsh-matrix-studio#TurnResult'),
  }, {
    id: 'dsh-matrix-studio#studio/callAdapter',
    service: 'studio',
    namespace: 'studio',
    method: 'callAdapter',
    invocation: { kind: 'direct' },
    parameters: [
      { name: 'channel', wire: 'channel', source: 'json', codec: stringCodec },
      { name: 'method', wire: 'method', source: 'json', codec: stringCodec },
      { name: 'input', wire: 'input', source: 'json', codec: stringCodec },
    ],
    cancellation: { parameter: 'signal' },
    result: identity('dsh-matrix-studio#AdapterOutcome'),
  }, {
    id: 'dsh-matrix-studio#studio/createWxWork',
    service: 'studio',
    namespace: 'studio',
    method: 'createWxWork',
    invocation: { kind: 'direct' },
    parameters: [
      { name: 'wxType', wire: 'wxType', source: 'json', codec: stringCodec },
      { name: 'title', wire: 'title', source: 'json', codec: stringCodec },
      { name: 'accountId', wire: 'accountId', source: 'json', codec: stringCodec },
      { name: 'sessionId', wire: 'sessionId', source: 'json', codec: stringCodec },
      { name: 'optionsJson', wire: 'optionsJson', source: 'json', codec: stringCodec },
    ],
    cancellation: { parameter: 'signal' },
    result: identity('dsh-matrix-studio#Work'),
  }, {
    id: 'dsh-matrix-studio#studio/saveWxArticle',
    service: 'studio',
    namespace: 'studio',
    method: 'saveWxArticle',
    invocation: { kind: 'direct' },
    parameters: [
      { name: 'workId', wire: 'workId', source: 'json', codec: stringCodec },
      { name: 'patchJson', wire: 'patchJson', source: 'json', codec: stringCodec },
    ],
    cancellation: { parameter: 'signal' },
    result: identity('dsh-matrix-studio#Work'),
  }, {
    id: 'dsh-matrix-studio#studio/saveWxCover',
    service: 'studio',
    namespace: 'studio',
    method: 'saveWxCover',
    invocation: { kind: 'direct' },
    parameters: [
      { name: 'workId', wire: 'workId', source: 'json', codec: stringCodec },
      { name: 'filename', wire: 'filename', source: 'json', codec: stringCodec },
      { name: 'mime', wire: 'mime', source: 'json', codec: stringCodec },
      { name: 'base64', wire: 'base64', source: 'json', codec: stringCodec },
    ],
    cancellation: { parameter: 'signal' },
    result: identity('dsh-matrix-studio#Work'),
  }, {
    id: 'dsh-matrix-studio#studio/generateWxCover',
    service: 'studio',
    namespace: 'studio',
    method: 'generateWxCover',
    invocation: { kind: 'direct' },
    parameters: [
      { name: 'workId', wire: 'workId', source: 'json', codec: stringCodec },
      { name: 'subtitle', wire: 'subtitle', source: 'json', codec: stringCodec },
    ],
    cancellation: { parameter: 'signal' },
    result: identity('dsh-matrix-studio#Work'),
  }, {
    id: 'dsh-matrix-studio#studio/saveWxTietu',
    service: 'studio',
    namespace: 'studio',
    method: 'saveWxTietu',
    invocation: { kind: 'direct' },
    parameters: [
      { name: 'workId', wire: 'workId', source: 'json', codec: stringCodec },
      { name: 'tietuJson', wire: 'tietuJson', source: 'json', codec: stringCodec },
    ],
    cancellation: { parameter: 'signal' },
    result: identity('dsh-matrix-studio#Work'),
  }, {
    id: 'dsh-matrix-studio#studio/renderTietuCards',
    service: 'studio',
    namespace: 'studio',
    method: 'renderTietuCards',
    invocation: { kind: 'direct' },
    parameters: [
      { name: 'workId', wire: 'workId', source: 'json', codec: stringCodec },
      { name: 'cardIdsJson', wire: 'cardIdsJson', source: 'json', codec: stringCodec },
    ],
    cancellation: { parameter: 'signal' },
    result: identity('dsh-matrix-studio#Work'),
  }, {
    id: 'dsh-matrix-studio#studio/importTietuImage',
    service: 'studio',
    namespace: 'studio',
    method: 'importTietuImage',
    invocation: { kind: 'direct' },
    parameters: [
      { name: 'workId', wire: 'workId', source: 'json', codec: stringCodec },
      { name: 'filename', wire: 'filename', source: 'json', codec: stringCodec },
      { name: 'mime', wire: 'mime', source: 'json', codec: stringCodec },
      { name: 'base64', wire: 'base64', source: 'json', codec: stringCodec },
    ],
    cancellation: { parameter: 'signal' },
    result: identity('dsh-matrix-studio#Work'),
  }, {
    id: 'dsh-matrix-studio#studio/readWxAsset',
    service: 'studio',
    namespace: 'studio',
    method: 'readWxAsset',
    invocation: { kind: 'direct' },
    parameters: [
      { name: 'workId', wire: 'workId', source: 'json', codec: stringCodec },
      { name: 'assetPath', wire: 'assetPath', source: 'json', codec: stringCodec },
    ],
    cancellation: { parameter: 'signal' },
    result: stringCodec,
  }, {
    id: 'dsh-matrix-studio#studio/convertWxWork',
    service: 'studio',
    namespace: 'studio',
    method: 'convertWxWork',
    invocation: { kind: 'direct' },
    parameters: [
      { name: 'workId', wire: 'workId', source: 'json', codec: stringCodec },
      { name: 'targetType', wire: 'targetType', source: 'json', codec: stringCodec },
      { name: 'sessionId', wire: 'sessionId', source: 'json', codec: stringCodec },
    ],
    cancellation: { parameter: 'signal' },
    result: identity('dsh-matrix-studio#Work'),
  }, {
    id: 'dsh-matrix-studio#studio/readWxWork',
    service: 'studio',
    namespace: 'studio',
    method: 'readWxWork',
    invocation: { kind: 'direct' },
    parameters: [
      { name: 'workId', wire: 'workId', source: 'json', codec: stringCodec },
    ],
    cancellation: { parameter: 'signal' },
    result: identity('dsh-matrix-studio#Work'),
  }, {
    id: 'dsh-matrix-studio#studio/wxSkillState',
    service: 'studio',
    namespace: 'studio',
    method: 'wxSkillState',
    invocation: { kind: 'direct' },
    parameters: [],
    cancellation: { parameter: 'signal' },
    result: identity('dsh-matrix-studio#WxBuiltinSkillState'),
  }, {
    id: 'dsh-matrix-studio#studio/setWxSkillEnabled',
    service: 'studio',
    namespace: 'studio',
    method: 'setWxSkillEnabled',
    invocation: { kind: 'direct' },
    parameters: [
      { name: 'enabled', wire: 'enabled', source: 'json', codec: identity('boolean') },
    ],
    cancellation: { parameter: 'signal' },
    result: identity('dsh-matrix-studio#WxBuiltinSkillState'),
  }, {
    id: 'dsh-matrix-studio#studio/prepareWxQuotes',
    service: 'studio',
    namespace: 'studio',
    method: 'prepareWxQuotes',
    invocation: { kind: 'direct' },
    parameters: [
      { name: 'workId', wire: 'workId', source: 'json', codec: stringCodec },
      { name: 'sessionId', wire: 'sessionId', source: 'json', codec: stringCodec },
      { name: 'quotesJson', wire: 'quotesJson', source: 'json', codec: stringCodec },
    ],
    cancellation: { parameter: 'signal' },
    result: identity('dsh-matrix-studio#PrepareWxQuotesResult'),
  }, {
    id: 'dsh-matrix-studio#studio/clearWxQuotes',
    service: 'studio',
    namespace: 'studio',
    method: 'clearWxQuotes',
    invocation: { kind: 'direct' },
    parameters: [
      { name: 'workId', wire: 'workId', source: 'json', codec: stringCodec },
    ],
    cancellation: { parameter: 'signal' },
    result: identity('boolean'),
  }],
}
