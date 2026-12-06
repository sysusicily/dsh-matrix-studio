/**
 * Client face of the host `studio` remote.
 * The web profile does not pre-mount third-party namespaces, so this contribution
 * is what creates `remote.studio`.
 */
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
declare module '@deepseek-ai/dsh-typert-protocol' {
    interface TypertRemoteMap {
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
    }
    interface TypertRemoteNamespaceMap {
        studio: TypertRemoteNamespace<'studio'>;
    }
}
/** Mount this before reading `ctx.remote.studio`. Nothing else publishes the namespace. */
export declare const studioRemote: TypertRemoteContribution;
//# sourceMappingURL=remote.d.ts.map