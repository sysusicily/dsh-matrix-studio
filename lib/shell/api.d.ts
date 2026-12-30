/** What the centre panel asks the host to do. The web client does not touch the filesystem. */
import type { DocFormat, DocDocument, DocEdit, DocBlock, Body, CommitResult, TurnContext, DocAsset, Proposal, DocVersion } from '../shared/doc.js';
import type { AdapterMethod, AdapterOutcome } from '../shared/adapter.js';
import type { ChannelId } from '../shared/domain.js';
import type { AcceptOutcome, Selection, TurnResult } from '../shared/patch.js';
import type { AdoptOutcome, VersionSummary, VersionView } from '../shared/version.js';
import type { MaterialOutcome, MaterialRequest, MaterialSnapshot } from '../shared/material.js';
import type { ToolStatusReport } from '../shared/tool-status.js';
import type { OfficeEngine, OfficeSettings, TencentParserInput, WpsAuthView } from '../shared/office.js';
import type { Evidence, BriefInput, Patch, TietuSpec, Work, WorkList, WxContentType, WxCoverCrop } from '../shared/work.js';
import type { WxBuiltinSkillState } from '../shared/wx-skill.js';
import type { WxQuoteItem } from '../shared/wx-quote.js';
import type { StyleCertificate, StyleProbeResult } from '../shared/style-certificate.js';
export interface StudioApi {
    rebindDocSession(workId: string, oldId: string, newId: string): Promise<Work>;
    getDocAsset(workId: string, assetId: string): Promise<DocAsset>;
    listDocFormats(): Promise<{
        id: DocFormat;
        available: boolean;
        disabledReasonKey: string;
    }[]>;
    createDocWork(opId: string, format: DocFormat, title: string, sessionId?: string): Promise<{
        work: Work;
        document: DocDocument;
    }>;
    /** Fetch one http(s) HTML page. The shell then imports `html` as a new work. */
    fetchDocHtml(url: string): Promise<{
        html: string;
        title: string;
    }>;
    /** Save a local HTML file, or a page just fetched, as a new document bound to a new conversation. */
    importDocWork(opId: string, title: string, html: string, sessionId?: string): Promise<{
        work: Work;
        document: DocDocument;
    }>;
    /** Save a local Markdown file (`.md` / `.markdown`) as a new Markdown document bound to a new conversation. */
    importMarkdownWork?(opId: string, title: string, markdown: string, sessionId?: string): Promise<{
        work: Work;
        document: DocDocument;
    }>;
    /** Import a local `.docx` (or `.doc` upgraded via host `officeKit`) as a new Word document work. */
    importDocxWork?(opId: string, title: string, base64: string, ext: string, sessionId?: string): Promise<{
        work: Work;
        document: DocDocument;
    }>;
    /** Optional paginated PDF preview for a Word document via host `officeKit`. */
    renderDocxPdf?(workId: string, revision: number): Promise<{
        available: boolean;
        pdfBase64?: string;
        missingFonts?: string[];
    }>;
    /** Import a local `.pptx` (or `.ppt` upgraded via host `officeKit`) as a new PowerPoint work. */
    importPptxWork?(opId: string, title: string, base64: string, ext: string, sessionId?: string): Promise<{
        work: Work;
        document: DocDocument;
    }>;
    /** Optional per-slide PNG or PDF fallback preview for a PowerPoint presentation via host `officeKit`. */
    renderPptxPreview?(workId: string, revision: number): Promise<{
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
    }>;
    readDoc(workId: string): Promise<DocDocument>;
    readDoc(workId: string, knownRevision: number): Promise<DocDocument | {
        unchanged: true;
        revision: number;
    }>;
    saveDocBlocks(workId: string, edit: DocEdit): Promise<CommitResult>;
    saveDocStructure(workId: string, opId: string, epoch: number, baseDocRevision: number, blocks: DocBlock[]): Promise<CommitResult>;
    prepareDocTurn(turn: TurnContext): Promise<{
        requestId: string;
        expiresAt: string;
        hostInjected?: boolean;
    }>;
    cancelDocTurn(workId: string, requestId: string): Promise<boolean>;
    importDocImage(workId: string, dataUrl: string): Promise<DocAsset>;
    getDocThumbnail(workId: string, assetId: string): Promise<string>;
    prepareDocImages(workId: string, requestId: string): Promise<{
        refId: string;
        ordinal: number;
        handle: string;
    }[]>;
    applyDocPatch(workId: string, opId: string, requestId: string, proposal: Proposal): Promise<CommitResult>;
    adoptDoc(workId: string, opId: string, requestId: string, proposal: Proposal): Promise<CommitResult>;
    /**
     * Write assistant-produced bodies into the body, as the user asked for them.
     * The revision the answer was written against decides whether it lands: a
     * document that moved on returns `stale` instead of losing the newer words.
     */
    writeDocBodies(workId: string, opId: string, expectedRevision: number, bodies: Body[], replace: boolean): Promise<CommitResult>;
    listDocVersions(workId: string, cursor?: number): Promise<DocVersion[]>;
    getDocVersion(workId: string, n: number): Promise<DocDocument>;
    restoreDocVersion(workId: string, n: number, baseDocRevision: number, opId: string): Promise<CommitResult>;
    exportDoc(workId: string, revision: number): Promise<{
        filename: string;
        html: string;
        mime?: string;
        base64?: string;
    }>;
    listWorks(): Promise<WorkList>;
    /**
     * The host session bridge, when one exists. Read through a getter in the
     * shell contribution because the optional injection may settle after the api
     * object is built. Undefined means the canvas uses its offline path.
     */
    readonly mirror?: import('./mirror-port.js').MirrorPort | undefined;
    /** Host per-Session status table (running / waiting / unread), when the host publishes one. */
    readonly sessionStatus?: import('./session-activity.js').SessionStatusSource | undefined;
    createWork(channel: ChannelId, accountId?: string, sessionId?: string): Promise<Work>;
    /**
     * Mint the work's conversation through the host Session service and return
     * its id. Absent, or answering undefined, means the work stays unbound and
     * the canvas uses its offline path.
     */
    createSession?(): Promise<string | undefined>;
    /** Bind a harness session when this work does not have one yet. The transcript stays on the host. */
    ensureSession(workId: string, sessionId?: string): Promise<Work>;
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
    copyWork(workId: string, sessionId?: string): Promise<Work>;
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
    /** The local Office parser choice. The Tencent secret key is not included. */
    officeSettings?: (() => Promise<OfficeSettings>) | undefined;
    /** Switch the local Office parser for this profile. */
    setOfficeEngine?: ((engine: OfficeEngine) => Promise<OfficeSettings>) | undefined;
    /** Save a Tencent parser secret. The returned settings do not echo the key. */
    saveTencentParser?: ((input: TencentParserInput) => Promise<OfficeSettings>) | undefined;
    /** Start the Kingsoft browser login. The view may not have a code yet. */
    beginWpsAuth?: ((action: 'bind' | 'login') => Promise<WpsAuthView>) | undefined;
    /** The login started by `beginWpsAuth`, including a code that arrived later. */
    wpsAuthState?: (() => Promise<WpsAuthView>) | undefined;
    /**
     * Somewhere the host can show its plugin page. Optional: when absent, the
     * Sources page explains the install step without a button that goes nowhere.
     */
    openPlugins?: ((packageName?: string) => void) | undefined;
    /**
     * Jump to the host's main conversation dialog and send an installation/setup
     * prompt to the Agent so it guides the user step-by-step.
     */
    openGuideChat?: ((prompt: string) => Promise<boolean>) | undefined;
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
    /** Last style probe for an account. Absent on shells that have not wired it. */
    styleCertificate?(accountId: string): Promise<StyleCertificate | undefined>;
    /** Write the style fixture and store what this account kept. */
    verifyStyle?(accountId: string): Promise<StyleProbeResult>;
    /** Create a WeChat article or tietu work (works even before AppID/AppSecret are bound). */
    createWxWork?(wxType: WxContentType, title: string, accountId?: string, sessionId?: string, options?: {
        themeId?: string;
        skinId?: string;
        brief?: BriefInput;
        derivedFromWorkId?: string;
    }): Promise<Work>;
    saveWxArticle?(workId: string, patch: {
        title?: string;
        articleHtml?: string;
        articleThemeId?: string;
        articleDigest?: string;
        coverCrop?: WxCoverCrop;
    }): Promise<Work>;
    saveWxCover?(workId: string, filename: string, mime: string, base64: string): Promise<Work>;
    generateWxCover?(workId: string, subtitle?: string): Promise<Work>;
    saveWxTietu?(workId: string, tietu: TietuSpec): Promise<Work>;
    renderTietuCards?(workId: string, cardIds?: string[]): Promise<Work>;
    importTietuImage?(workId: string, filename: string, mime: string, base64: string): Promise<Work>;
    readWxAsset?(workId: string, assetPath: string): Promise<string>;
    convertWxWork?(workId: string, targetType: WxContentType, sessionId?: string): Promise<Work>;
    readWxWork?(workId: string): Promise<Work>;
    wxSkillState?(): Promise<WxBuiltinSkillState>;
    setWxSkillEnabled?(enabled: boolean): Promise<WxBuiltinSkillState>;
    /** Stage quoted blocks/tables/text/images on the host so the next WeChat turn injects them silently. */
    prepareWxQuotes?(workId: string, sessionId: string, quotes: readonly WxQuoteItem[]): Promise<{
        hostInjected: boolean;
    }>;
    /** Clear any staged WeChat quotes on the host for a work. */
    clearWxQuotes?(workId: string): Promise<boolean>;
}
//# sourceMappingURL=api.d.ts.map