/**
 * Client face of the host `studio` remote.
 * The web profile does not pre-mount third-party namespaces, so this contribution
 * is what creates `remote.studio`.
 */
import type { DocFormat, DocDocument, DocEdit, DocBlock, CommitResult, TurnContext, DocAsset, Proposal, DocVersion } from '../shared/doc.js';
import type { RemoteResult, TypertRemoteContribution, TypertRemoteNamespace } from '@deepseek-ai/dsh-typert-protocol';
import type { AdapterOutcome } from '../shared/adapter.js';
import type { AcceptOutcome, Selection, TurnResult } from '../shared/patch.js';
import type { AdoptOutcome, VersionSummary, VersionView } from '../shared/version.js';
import type { MaterialOutcome, MaterialRequest, MaterialSnapshot } from '../shared/material.js';
import type { ToolStatusReport } from '../shared/tool-status.js';
import type { OfficeSettings, TencentParserInput, WpsAuthView } from '../shared/office.js';
import type { StyleCertificate, StyleProbeResult } from '../shared/style-certificate.js';
/** What `resolveLink` answers: the provider, or that the link is not a document. */
export interface LinkResolution {
    provider?: string;
    unsupported?: true;
}
import type { Evidence, BriefInput, Patch, Work, WorkList } from '../shared/work.js';
import type { WxBuiltinSkillState } from '../shared/wx-skill.js';
declare module '@deepseek-ai/dsh-typert-protocol' {
    interface TypertRemoteMap {
        'studio/rebindDocSession'(workId: string, oldId: string, newId: string, signal?: AbortSignal): Promise<RemoteResult<Work>>;
        'studio/getDocAsset'(workId: string, assetId: string, signal?: AbortSignal): Promise<RemoteResult<DocAsset>>;
        'studio/listDocFormats'(signal?: AbortSignal): Promise<RemoteResult<{
            id: DocFormat;
            available: boolean;
            disabledReasonKey: string;
        }[]>>;
        'studio/createDocWork'(opId: string, format: DocFormat, title: string, sessionId: string, signal?: AbortSignal): Promise<RemoteResult<{
            work: Work;
            document: DocDocument;
        }>>;
        'studio/fetchDocHtml'(url: string, signal?: AbortSignal): Promise<RemoteResult<{
            html: string;
            title: string;
        }>>;
        'studio/importDocWork'(opId: string, title: string, html: string, sessionId: string, signal?: AbortSignal): Promise<RemoteResult<{
            work: Work;
            document: DocDocument;
        }>>;
        'studio/importMarkdownWork'(opId: string, title: string, markdown: string, sessionId: string, signal?: AbortSignal): Promise<RemoteResult<{
            work: Work;
            document: DocDocument;
        }>>;
        'studio/uploadDocFileChunk'(handle: string, chunk: string, signal?: AbortSignal): Promise<RemoteResult<string>>;
        'studio/importDocxWork'(opId: string, title: string, uploadHandle: string, ext: string, sessionId: string, signal?: AbortSignal): Promise<RemoteResult<{
            work: Work;
            document: DocDocument;
        }>>;
        'studio/renderDocxPdf'(workId: string, revision: number, signal?: AbortSignal): Promise<RemoteResult<{
            available: boolean;
            pdfBase64?: string;
            missingFonts?: string[];
        }>>;
        'studio/importPptxWork'(opId: string, title: string, uploadHandle: string, ext: string, sessionId: string, signal?: AbortSignal): Promise<RemoteResult<{
            work: Work;
            document: DocDocument;
        }>>;
        'studio/renderPptxPreview'(workId: string, revision: number, signal?: AbortSignal): Promise<RemoteResult<{
            available: boolean;
            mode?: 'images' | 'pdf';
            pageCount?: number;
            slides?: {
                page: number;
                pngBase64: string;
                width: number;
                height: number;
            }[];
            pdfBase64?: string;
            missingFonts?: string[];
        }>>;
        'studio/readDoc'(workId: string, knownRevision: number, signal?: AbortSignal): Promise<RemoteResult<DocDocument | {
            unchanged: true;
            revision: number;
        }>>;
        'studio/saveDocBlocks'(workId: string, edit: DocEdit, signal?: AbortSignal): Promise<RemoteResult<CommitResult>>;
        'studio/saveDocStructure'(workId: string, opId: string, epoch: number, baseDocRevision: number, blocks: DocBlock[], signal?: AbortSignal): Promise<RemoteResult<CommitResult>>;
        'studio/prepareDocTurn'(turn: TurnContext, signal?: AbortSignal): Promise<RemoteResult<{
            requestId: string;
            expiresAt: string;
            hostInjected?: boolean;
        }>>;
        'studio/cancelDocTurn'(workId: string, requestId: string, signal?: AbortSignal): Promise<RemoteResult<boolean>>;
        'studio/uploadDocChunk'(workId: string, handle: string, chunk: string, signal?: AbortSignal): Promise<RemoteResult<string>>;
        'studio/takeDocImage'(workId: string, requestId: string, handle: string, signal?: AbortSignal): Promise<RemoteResult<string>>;
        'studio/importDocImage'(workId: string, uploadHandle: string, signal?: AbortSignal): Promise<RemoteResult<DocAsset>>;
        'studio/getDocThumbnail'(workId: string, assetId: string, signal?: AbortSignal): Promise<RemoteResult<string>>;
        'studio/prepareDocImages'(workId: string, requestId: string, signal?: AbortSignal): Promise<RemoteResult<{
            refId: string;
            ordinal: number;
            handle: string;
        }[]>>;
        'studio/applyDocPatch'(workId: string, opId: string, requestId: string, proposal: Proposal, signal?: AbortSignal): Promise<RemoteResult<CommitResult>>;
        'studio/adoptDoc'(workId: string, opId: string, requestId: string, proposal: Proposal, signal?: AbortSignal): Promise<RemoteResult<CommitResult>>;
        'studio/writeDocBodies'(workId: string, opId: string, expectedRevision: number, bodies: unknown[], replace: boolean, signal?: AbortSignal): Promise<RemoteResult<CommitResult>>;
        'studio/listDocVersions'(workId: string, cursor: number, signal?: AbortSignal): Promise<RemoteResult<DocVersion[]>>;
        'studio/getDocVersion'(workId: string, n: number, signal?: AbortSignal): Promise<RemoteResult<DocDocument>>;
        'studio/restoreDocVersion'(workId: string, n: number, baseDocRevision: number, opId: string, signal?: AbortSignal): Promise<RemoteResult<CommitResult>>;
        'studio/exportDoc'(workId: string, revision: number, signal?: AbortSignal): Promise<RemoteResult<{
            filename: string;
            html: string;
            mime?: string;
            base64?: string;
        }>>;
        'studio/listWorks'(signal?: AbortSignal): Promise<RemoteResult<WorkList>>;
        'studio/createWork'(channel: string, accountId: string, sessionId: string, signal?: AbortSignal): Promise<RemoteResult<Work>>;
        'studio/ensureSession'(workId: string, sessionId: string, signal?: AbortSignal): Promise<RemoteResult<Work>>;
        'studio/addEvidence'(workId: string, evidence: Evidence, signal?: AbortSignal): Promise<RemoteResult<Work>>;
        'studio/saveBrief'(workId: string, brief: BriefInput, signal?: AbortSignal): Promise<RemoteResult<Work>>;
        'studio/adoptVersion'(workId: string, markdown: string, label: string, signal?: AbortSignal): Promise<RemoteResult<AdoptOutcome>>;
        'studio/listVersions'(workId: string, signal?: AbortSignal): Promise<RemoteResult<VersionSummary[]>>;
        'studio/getVersion'(workId: string, n: number, signal?: AbortSignal): Promise<RemoteResult<VersionView>>;
        'studio/copyWork'(workId: string, sessionId: string, signal?: AbortSignal): Promise<RemoteResult<Work>>;
        'studio/cachedToolStatus'(signal?: AbortSignal): Promise<RemoteResult<ToolStatusReport | undefined>>;
        'studio/addMaterial'(workId: string, request: MaterialRequest, signal?: AbortSignal): Promise<RemoteResult<MaterialOutcome>>;
        'studio/removeMaterial'(workId: string, materialId: string, signal?: AbortSignal): Promise<RemoteResult<Work>>;
        'studio/listMaterials'(workId: string, signal?: AbortSignal): Promise<RemoteResult<MaterialSnapshot[]>>;
        'studio/resolveLink'(url: string, signal?: AbortSignal): Promise<RemoteResult<LinkResolution>>;
        'studio/toolStatus'(signal?: AbortSignal): Promise<RemoteResult<ToolStatusReport>>;
        'studio/styleCertificate'(accountId: string, signal?: AbortSignal): Promise<RemoteResult<StyleCertificate | undefined>>;
        'studio/verifyStyle'(accountId: string, signal?: AbortSignal): Promise<RemoteResult<StyleProbeResult>>;
        'studio/officeSettings'(signal?: AbortSignal): Promise<RemoteResult<OfficeSettings>>;
        'studio/setOfficeEngine'(engine: string, signal?: AbortSignal): Promise<RemoteResult<OfficeSettings>>;
        'studio/saveTencentParser'(input: TencentParserInput, signal?: AbortSignal): Promise<RemoteResult<OfficeSettings>>;
        'studio/beginWpsAuth'(action: string, signal?: AbortSignal): Promise<RemoteResult<WpsAuthView>>;
        'studio/wpsAuthState'(signal?: AbortSignal): Promise<RemoteResult<WpsAuthView>>;
        'studio/restoreVersion'(workId: string, n: number, signal?: AbortSignal): Promise<RemoteResult<AdoptOutcome>>;
        'studio/renameWork'(workId: string, title: string, signal?: AbortSignal): Promise<RemoteResult<Work>>;
        'studio/deleteWork'(workId: string, signal?: AbortSignal): Promise<RemoteResult<string>>;
        'studio/acceptPatch'(workId: string, patch: Patch, signal?: AbortSignal): Promise<RemoteResult<AcceptOutcome>>;
        'studio/completeTurn'(workId: string, text: string, selection: Selection | null, signal?: AbortSignal): Promise<RemoteResult<TurnResult>>;
        'studio/interpretTurn'(payload: string, signal?: AbortSignal): Promise<RemoteResult<TurnResult>>;
        'studio/callAdapter'(channel: string, method: string, input: string, signal?: AbortSignal): Promise<RemoteResult<AdapterOutcome>>;
        'studio/createWxWork'(wxType: string, title: string, accountId: string, sessionId: string, optionsJson: string, signal?: AbortSignal): Promise<RemoteResult<Work>>;
        'studio/saveWxArticle'(workId: string, patchJson: string, signal?: AbortSignal): Promise<RemoteResult<Work>>;
        'studio/saveWxCover'(workId: string, filename: string, mime: string, base64: string, signal?: AbortSignal): Promise<RemoteResult<Work>>;
        'studio/generateWxCover'(workId: string, subtitle: string, signal?: AbortSignal): Promise<RemoteResult<Work>>;
        'studio/saveWxTietu'(workId: string, tietuJson: string, signal?: AbortSignal): Promise<RemoteResult<Work>>;
        'studio/renderTietuCards'(workId: string, cardIdsJson: string, signal?: AbortSignal): Promise<RemoteResult<Work>>;
        'studio/importTietuImage'(workId: string, filename: string, mime: string, base64: string, signal?: AbortSignal): Promise<RemoteResult<Work>>;
        'studio/readWxAsset'(workId: string, assetPath: string, signal?: AbortSignal): Promise<RemoteResult<string>>;
        'studio/convertWxWork'(workId: string, targetType: string, sessionId: string, signal?: AbortSignal): Promise<RemoteResult<Work>>;
        'studio/readWxWork'(workId: string, signal?: AbortSignal): Promise<RemoteResult<Work>>;
        'studio/wxSkillState'(signal?: AbortSignal): Promise<RemoteResult<WxBuiltinSkillState>>;
        'studio/setWxSkillEnabled'(enabled: boolean, signal?: AbortSignal): Promise<RemoteResult<WxBuiltinSkillState>>;
        'studio/prepareWxQuotes'(workId: string, sessionId: string, quotesJson: string, signal?: AbortSignal): Promise<RemoteResult<{
            hostInjected: boolean;
        }>>;
        'studio/clearWxQuotes'(workId: string, signal?: AbortSignal): Promise<RemoteResult<boolean>>;
    }
    interface TypertRemoteNamespaceMap {
        studio: TypertRemoteNamespace<'studio'>;
    }
}
/** Mount this before reading `ctx.remote.studio`. Nothing else publishes the namespace. */
export declare const studioRemote: TypertRemoteContribution;
//# sourceMappingURL=remote.d.ts.map