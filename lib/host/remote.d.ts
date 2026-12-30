/**
 * Host remote for the studio shell. Works are read from the active profile.
 * A harness session is bound when the host provides `ctx.sessions`. Listing works does not require one.
 */
import type { DocFormat, DocDocument, DocEdit, DocBlock, Body, CommitResult, TurnContext, DocAsset, Proposal, DocVersion } from '../shared/doc.js';
import type { Context } from '@deepseek-ai/cordis';
import { TypertRemoteService } from '@deepseek-ai/dsh-typert-protocol';
import type { AdapterOutcome } from '../shared/adapter.js';
import type { AcceptOutcome, Selection, TurnResult } from '../shared/patch.js';
import { type BriefInput, type Evidence, type Patch, type Work, type WorkList } from '../shared/work.js';
import type { WxBuiltinSkillState } from '../shared/wx-skill.js';
import type { AdoptOutcome, VersionSummary, VersionView } from '../shared/version.js';
import type { MaterialRequest } from '../shared/material.js';
import { type MaterialServiceOutcome } from './materials/service.js';
import type { MaterialSnapshot } from '../shared/material.js';
import type { ToolStatusReport } from '../shared/tool-status.js';
import { type OfficeSettings, type TencentParserInput, type WpsAuthView } from '../shared/office.js';
import type { StyleCertificate, StyleProbeResult } from '../shared/style-certificate.js';
import { WorkStore } from './store.js';
export declare class StudioRemote extends TypertRemoteService {
    private readonly transfers;
    readonly store: WorkStore;
    readonly profileDir: string | undefined;
    /** Where whole-article version snapshots live. Empty when there is no profile. */
    readonly versionsRoot: string;
    /** True when 提出块编辑 was installed on a host tool registry. */
    patchToolRegistered: boolean;
    /** True when agent/pre-step is hooked to inject document context silently. */
    readonly hasDocContext: boolean;
    /** True when agent/pre-step is hooked to inject WeChat context & staged quotes silently. */
    readonly hasWxContext: boolean;
    /** The Kingsoft browser login currently in progress, if the page started one. */
    private readonly wpsAuth;
    private readonly pptxPreviewCache;
    private readonly docxPdfCache;
    constructor(ctx: Context, config?: unknown);
    rebindDocSession(workId: string, oldId: string, newId: string): Promise<Work>;
    getDocAsset(workId: string, assetId: string): Promise<DocAsset>;
    listDocFormats(): Promise<{
        id: DocFormat;
        available: boolean;
        disabledReasonKey: string;
    }[]>;
    createDocWork(opId: string, format: DocFormat, title: string, sessionId: string): Promise<{
        work: Work;
        document: DocDocument;
    }>;
    /** Download an HTML page. The shell imports the returned markup as a new work. */
    fetchDocHtml(url: string): Promise<{
        html: string;
        title: string;
    }>;
    /** Save HTML the shell already holds — a local file, or a page just fetched — as a new document. */
    importDocWork(opId: string, title: string, html: string, sessionId: string): Promise<{
        work: Work;
        document: DocDocument;
    }>;
    /** Save Markdown text the shell already holds — a local `.md` file — as a new Markdown document. */
    importMarkdownWork(opId: string, title: string, markdown: string, sessionId: string): Promise<{
        work: Work;
        document: DocDocument;
    }>;
    /** Upload a base64 chunk of a local `.docx`/`.doc` file before calling `importDocxWork`. */
    uploadDocFileChunk(handle: string, chunk: string): Promise<string>;
    /** Import an uploaded `.docx` (or `.doc` upgraded via `ctx.officeKit`) as a new Word document work. */
    importDocxWork(opId: string, title: string, uploadHandle: string, ext: string, sessionId: string): Promise<{
        work: Work;
        document: DocDocument;
    }>;
    /** Import an uploaded `.pptx` (or `.ppt` upgraded via `ctx.officeKit`) as a new PowerPoint work. */
    importPptxWork(opId: string, title: string, uploadHandle: string, ext: string, sessionId: string): Promise<{
        work: Work;
        document: DocDocument;
    }>;
    /** Optional per-slide PNG (preferred) or PDF fallback preview for a PowerPoint work via host `ctx.officeKit`. */
    renderPptxPreview(workId: string, revision: number): Promise<{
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
    /** Optional paginated PDF preview for a Word work via host `ctx.officeKit`. */
    renderDocxPdf(workId: string, revision: number): Promise<{
        available: boolean;
        pdfBase64?: string;
        missingFonts?: string[];
    }>;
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
    uploadDocChunk(workId: string, handle: string, chunk: string): Promise<string>;
    importDocImage(workId: string, uploadHandle: string): Promise<DocAsset>;
    getDocThumbnail(workId: string, assetId: string): Promise<string>;
    prepareDocImages(workId: string, requestId: string): Promise<{
        refId: string;
        ordinal: number;
        handle: string;
    }[]>;
    takeDocImage(workId: string, requestId: string, handle: string): Promise<string>;
    applyDocPatch(workId: string, opId: string, requestId: string, proposal: Proposal): Promise<CommitResult>;
    adoptDoc(workId: string, opId: string, requestId: string, proposal: Proposal): Promise<CommitResult>;
    /**
     * Write one assistant answer into the body.
     *
     * The document column sends blocks it already sanitized — either parsed from
     * the proposal's HTML or converted from the answer's Markdown — together with
     * the revision it wrote them against. Nothing is written when the document
     * moved on in the meantime, so a chat answer never overwrites typing it did
     * not see.
     */
    writeDocBodies(workId: string, opId: string, expectedRevision: number, bodies: Body[], replace: boolean): Promise<CommitResult>;
    listDocVersions(workId: string, cursor: number): Promise<DocVersion[]>;
    getDocVersion(workId: string, n: number): Promise<DocDocument>;
    restoreDocVersion(workId: string, n: number, baseDocRevision: number, opId: string): Promise<CommitResult>;
    exportDoc(workId: string, revision: number): Promise<{
        filename: string;
        html: string;
        mime?: string;
        base64?: string;
    }>;
    listWorks(): Promise<WorkList>;
    createWork(channel: string, accountId: string, sessionId: string): Promise<Work>;
    /** Migrate a version 1 official-account pair before the roster is read. */
    private prepareAccounts;
    /**
     * Bind a session onto a work that was saved before binding existed.
     * The Client names the conversation it minted; older hosts still mint one
     * from the store. A work that already has an id is returned unchanged, so a
     * restart does not mint a replacement log.
     */
    ensureSession(workId: string, sessionId: string): Promise<Work>;
    addEvidence(workId: string, evidence: Evidence): Promise<Work>;
    /**
     * Store the topic card's content. Only the topic is required; omitted fields
     * are dropped. Blocks, status, and account ownership stay as stored.
     */
    saveBrief(workId: string, brief: BriefInput): Promise<Work>;
    /**
     * Adopt one assistant answer as the work's body.
     *
     * The Markdown is split into blocks and stored, and the same blocks are
     * appended as a version so the previous body can be restored. The status
     * moves from 创作中 to 待确认; a delivered work is not rewritten.
     */
    adoptVersion(workId: string, markdown: string, label: string): Promise<AdoptOutcome>;
    /** Every stored version of one work, newest first. */
    listVersions(workId: string): Promise<VersionSummary[]>;
    /**
     * Fetch one material, store its snapshot, and attach the reference.
     * A failure writes nothing, so the work never points at a missing snapshot.
     */
    addMaterial(workId: string, request: MaterialRequest): Promise<MaterialServiceOutcome>;
    /** Drop one source reference and its snapshot. Blocks stay as stored. */
    removeMaterial(workId: string, materialId: string): Promise<Work>;
    /**
     * The snapshot bodies of one work, in the order the work lists them.
     * Read at send time so the page never holds material text longer than needed.
     */
    listMaterials(workId: string): Promise<MaterialSnapshot[]>;
    private worksDir;
    /** Name the provider a link would use, without fetching it. */
    resolveLink(url: string): {
        provider?: string;
        unsupported?: true;
    };
    /**
     * Detect the material tools and cache the answer. A cached report is drawn
     * first on the next visit, then refreshed in the background.
     */
    toolStatus(): Promise<ToolStatusReport>;
    /** The last style probe for one account, or nothing when it has never been run. */
    styleCertificate(accountId: string): Promise<StyleCertificate | undefined>;
    /**
     * Write the style fixture into this account's draft box and remember what survived.
     * Saving credentials does not call this. The fixture draft is not deleted.
     */
    verifyStyle(accountId: string): Promise<StyleProbeResult>;
    /** The engine choice and whether a Tencent secret exists. The secret itself stays in the file. */
    officeSettings(): Promise<OfficeSettings>;
    /** Remember which local Office parser this profile uses. */
    setOfficeEngine(engine: string): Promise<OfficeSettings>;
    /**
     * Store the Tencent parser secret beside the other profile secrets.
     * The answer reports that it was saved, not the key.
     */
    saveTencentParser(input: TencentParserInput): Promise<OfficeSettings>;
    /** Start the Kingsoft browser login and return whatever code is already printed. */
    beginWpsAuth(action: string): WpsAuthView;
    /** The login the page is showing, including a code that arrived after it opened. */
    wpsAuthState(): WpsAuthView;
    private readOfficeSettings;
    /** The material service for this profile. Built once per remote. */
    private materialService;
    private materials;
    /**
     * Restore one stored version. This appends a new version rather than
     * rewriting history, so the version a user came from stays selectable.
     */
    restoreVersion(workId: string, n: number): Promise<AdoptOutcome>;
    renameWork(workId: string, title: string): Promise<Work>;
    deleteWork(workId: string): Promise<string>;
    /**
     * Copy a work into a new one so a delivered article can be revised without
     * touching its receipt. Blocks and material references come along; the
     * status returns to 创作中 and no session or receipt is carried over.
     */
    copyWork(workId: string, sessionId: string): Promise<Work>;
    /** Copy every snapshot body of one work into another work's directory. */
    private duplicateSnapshots;
    /**
     * One stored version, read-only. The canvas shows it without touching the
     * body; restoring it is a separate call.
     */
    getVersion(workId: string, n: number): Promise<VersionView>;
    /** The cached tool report, so the Sources page paints before it rechecks. */
    cachedToolStatus(): Promise<ToolStatusReport | undefined>;
    acceptPatch(workId: string, patch: Patch): Promise<AcceptOutcome>;
    /**
     * The host can open an empty session log, but this package has no path that
     * submits a turn on a work's own session. The draft is left untouched.
     */
    completeTurn(workId: string, text: string, selection: Selection | null): Promise<TurnResult>;
    /**
     * Parse a patch payload that was already produced.
     * This is the path used when no tool registry was present. It does not submit a turn.
     */
    interpretTurn(payload: string): Promise<TurnResult>;
    callAdapter(channel: string, method: string, input: string): Promise<AdapterOutcome>;
    /** Create a new WeChat Article or Tietu work (works even before AppID/AppSecret are configured). */
    createWxWork(wxType: string, title: string, accountId: string, sessionId: string, optionsJson: string): Promise<Work>;
    /** Save WeChat article title, canonical WeChat-compatible HTML, template id, digest, or cover. */
    saveWxArticle(workId: string, patchJson: string): Promise<Work>;
    /** Save WeChat cover image bytes into work assets and persist cover metadata + crops on the work. */
    saveWxCover(workId: string, filename: string, mime: string, base64: string): Promise<Work>;
    /** Generate a standalone 1175×500 (2.35:1 + centered 1:1 safe zone) PNG cover for a WeChat article. */
    generateWxCover(workId: string, subtitle: string): Promise<Work>;
    /** Save WeChat Tietu spec with strict plain-text description sanitization. */
    saveWxTietu(workId: string, tietuJson: string): Promise<Work>;
    /** Render template cards of a Tietu work into 1080×1440 PNGs on disk. */
    renderTietuCards(workId: string, cardIdsJson: string): Promise<Work>;
    /** Import a local JPG/PNG image (≤10MB) into a Tietu work's card sequence. */
    importTietuImage(workId: string, filename: string, mime: string, base64: string): Promise<Work>;
    /** Read a saved work asset (e.g. rendered 1080×1440 card PNG or uploaded image) as a data URL. */
    readWxAsset(workId: string, assetPath: string): Promise<string>;
    /** One-click Article <-> Tietu cross-format conversion, creating a new derived work. */
    convertWxWork(workId: string, targetType: string, sessionId: string): Promise<Work>;
    /** Read the latest persisted snapshot of a single WeChat work from disk (for live AI sync). */
    readWxWork(workId: string): Promise<Work>;
    /** Read the bundled `wechat-mp-writer` skill status (enabled by default). */
    wxSkillState(): Promise<WxBuiltinSkillState>;
    /** Toggle the bundled `wechat-mp-writer` built-in skill on or off. */
    setWxSkillEnabled(enabled: boolean): Promise<WxBuiltinSkillState>;
    /** Stage quoted blocks/tables/text/images for the next WeChat turn. */
    prepareWxQuotes(workId: string, sessionId: string, quotesJson: string): Promise<{
        hostInjected: boolean;
    }>;
    /** Clear any staged WeChat quotes for a work. */
    clearWxQuotes(workId: string): Promise<boolean>;
}
//# sourceMappingURL=remote.d.ts.map