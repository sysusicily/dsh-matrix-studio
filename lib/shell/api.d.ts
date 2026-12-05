/** What the centre panel asks the host to do. The web client does not touch the filesystem. */
import type { AdapterMethod, AdapterOutcome } from '../shared/adapter.js';
import type { ChannelId } from '../shared/domain.js';
import type { AcceptOutcome, Selection, TurnResult } from '../shared/patch.js';
import type { AdoptOutcome, VersionSummary, VersionView } from '../shared/version.js';
import type { MaterialOutcome, MaterialRequest, MaterialSnapshot } from '../shared/material.js';
import type { ToolStatusReport } from '../shared/tool-status.js';
import type { Evidence, BriefInput, Patch, Work, WorkList } from '../shared/work.js';
export interface StudioApi {
    listWorks(): Promise<WorkList>;
    /**
     * The host session bridge, when one exists. Read through a getter in the
     * shell contribution because the optional injection may settle after the api
     * object is built. Undefined means the canvas uses its offline path.
     */
    readonly mirror?: import('./mirror-port.js').MirrorPort | undefined;
    createWork(channel: ChannelId, accountId?: string): Promise<Work>;
    /** Bind a harness session when this work does not have one yet. The transcript stays on the host. */
    ensureSession(workId: string): Promise<Work>;
    /** Attach one evidence record. Block text and revision stay as stored. */
    addEvidence(workId: string, evidence: Evidence): Promise<Work>;
    /** Store the topic card. Only the topic is required; omitted fields are dropped. */
    saveBrief(workId: string, brief: BriefInput): Promise<Work>;
    /**
     * Adopt one assistant answer as the body. Splits Markdown into blocks, stores
     * them, and appends a version. 创作中 becomes 待确认.
     */
    adoptVersion(workId: string, markdown: string, label?: string): Promise<AdoptOutcome>;
    /** Whole-article versions of one work, newest first. */
    listVersions(workId: string): Promise<VersionSummary[]>;
    /** Restore one version as a new version; history is not rewritten. */
    restoreVersion(workId: string, n: number): Promise<AdoptOutcome>;
    /** One stored version, read-only, for the canvas to show without touching the body. */
    getVersion(workId: string, n: number): Promise<VersionView>;
    /** Copy a delivered work into a fresh 创作中 work, keeping blocks, brief, and sources. */
    copyWork(workId: string): Promise<Work>;
    /** The last tool report, so the Sources page paints before it rechecks. */
    cachedToolStatus(): Promise<ToolStatusReport | undefined>;
    /**
     * Fetch one material into a snapshot and attach the reference.
     * A failure leaves the work untouched.
     */
    addMaterial(workId: string, request: MaterialRequest): Promise<MaterialOutcome>;
    /** Drop one material reference and its snapshot. Blocks stay as stored. */
    removeMaterial(workId: string, materialId: string): Promise<Work>;
    /** The snapshot bodies of one work, for assembling a prompt. */
    listMaterials(workId: string): Promise<MaterialSnapshot[]>;
    /** Name the provider a link would use, without fetching it. */
    resolveLink(url: string): Promise<{
        provider?: string;
        unsupported?: true;
    }>;
    /** Detect the material tools for the Sources page. */
    toolStatus(): Promise<ToolStatusReport>;
    /**
     * Somewhere the host can show its plugin page. Optional: when absent, the
     * Sources page explains the install step without a button that goes nowhere.
     */
    openPlugins?: ((packageName?: string) => void) | undefined;
    /** Replace the title. Block text, revision, status, and evidence stay as stored. */
    renameWork(workId: string, title: string): Promise<Work>;
    deleteWork(workId: string): Promise<void>;
    /** Write one accepted patch. A stale base revision does not change the file. */
    acceptPatch(workId: string, patch: Patch): Promise<AcceptOutcome>;
    /**
     * Ask the host to run one turn for this work.
     * When the host cannot submit that turn, the result is unavailable and the draft is unchanged.
     */
    completeTurn(workId: string, text: string, selection: Selection | undefined): Promise<TurnResult>;
    callAdapter(channel: ChannelId, method: AdapterMethod, input?: string): Promise<AdapterOutcome>;
}
//# sourceMappingURL=api.d.ts.map