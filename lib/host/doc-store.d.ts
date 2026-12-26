import { type Body, type CommitResult, type DocAsset, type DocBlock, type DocDocument, type DocEdit, type DocFormat, type DocVersion, type Proposal, type TurnContext } from '../shared/doc.js';
import { type DocxProposal } from '../shared/docx-proposal.js';
import { type PptxProposal } from '../shared/pptx-proposal.js';
import { type MarkdownProposal } from '../shared/markdown-proposal.js';
import { type Work, type WorkFileError } from '../shared/work.js';
export declare class DocStore {
    private readonly worksDir;
    private readonly readWork;
    private readonly turns;
    /** Latest unconsumed selection turn per session, injected silently by pre-step. */
    private readonly pendingTurns;
    /** Latest active frozen turn per session, so tool calls do not need to echo requestId. */
    private readonly activeTurns;
    /** In-process sessionId -> workId index so turns & multi-step tool calls avoid scanning worksDir. */
    private readonly sessionToWorkId;
    /** Bounded LRU cache of latest HEAD + DocDocument, validated by HEAD.json mtime/size. */
    private readonly docCache;
    /** Bounded LRU cache of unpacked binary OOXML parts for hot documents. */
    private readonly partsCache;
    private partsCacheBytes;
    constructor(worksDir: string | undefined, readWork: (dir: string, id: string) => Promise<Work>);
    private putDocCache;
    private putPartsCache;
    private getPartsCache;
    private evictCaches;
    /** Expose cache metrics for unit tests & diagnostics. */
    cacheStats(): {
        docCacheSize: number;
        partsCacheSize: number;
        partsCacheBytes: number;
    };
    private get works();
    private get root();
    private dir;
    private assets;
    private workFile;
    private version;
    private exclusive;
    /** Lock-free snapshot read on immutable atomic-renamed files (retries once on transient ENOENT). */
    private readOnly;
    private isDocCacheFresh;
    private recordDocCache;
    private readHeadAndLatest;
    private access;
    private head;
    private publish;
    private snapshot;
    private project;
    private projectMarkdown;
    private append;
    listDocFormats(): Promise<{
        id: DocFormat;
        available: boolean;
        disabledReasonKey: string;
    }[]>;
    createDocWork(opId: string, format: DocFormat, title: string, sessionId?: string): Promise<{
        work: Work;
        document: DocDocument;
    }>;
    /**
     * Import an existing `.pptx` binary package as a new PowerPoint work.
     */
    importPptxWork(opId: string, title: string, rawBytes: Uint8Array, sessionId?: string): Promise<{
        work: Work;
        document: DocDocument;
    }>;
    /**
     * Import an existing `.docx` binary package as a new Word document work.
     * Ensures every paragraph carries a unique `w14:paraId` and persists the
     * canonical `.docx` bytes alongside its projected block index.
     */
    importDocxWork(opId: string, title: string, rawBytes: Uint8Array, sessionId?: string): Promise<{
        work: Work;
        document: DocDocument;
    }>;
    /**
     * Save an imported Markdown file as a new Markdown document.
     * The same `opId` retries the same work.
     */
    importMarkdownWork(opId: string, title: string, markdown: string, sessionId?: string): Promise<{
        work: Work;
        document: DocDocument;
    }>;
    /**
     * Save an imported HTML page as a new document.
     * The same `opId` retries the same work. The original file or URL is not kept.
     */
    importDocWork(opId: string, title: string, html: string, sessionId?: string): Promise<{
        work: Work;
        document: DocDocument;
    }>;
    private importedBodies;
    private importFailure;
    copyDocWork(id: string, sessionId?: string): Promise<Work>;
    private initialize;
    recover(): Promise<WorkFileError[]>;
    updateWork(id: string, update: (work: Work) => Work): Promise<Work>;
    remove(id: string): Promise<void>;
    private finishRemoval;
    readDoc(id: string): Promise<DocDocument>;
    readDoc(id: string, knownRevision: number): Promise<DocDocument | {
        unchanged: true;
        revision: number;
    }>;
    private touch;
    listDocVersions(id: string, cursor?: number): Promise<DocVersion[]>;
    getDocVersion(id: string, revision: number): Promise<DocDocument>;
    readDocxBytes(id: string, revision?: number): Promise<{
        bytes: Uint8Array;
        revision: number;
        title: string;
    }>;
    readPptxBytes(id: string, revision?: number): Promise<{
        bytes: Uint8Array;
        revision: number;
        title: string;
    }>;
    exportDoc(id: string, revision: number): Promise<{
        filename: string;
        html: string;
        mime?: string;
        base64?: string;
    }>;
    private commit;
    saveDocBlocks(id: string, edit: DocEdit): Promise<CommitResult>;
    saveDocStructure(id: string, opId: string, epoch: number, revision: number, input: DocBlock[]): Promise<CommitResult>;
    private discardStaged;
    restoreDocVersion(id: string, n: number, baseDocRevision: number, opId: string): Promise<CommitResult>;
    /**
     * Unified surgical OOXML commit for `matrix_studio_edit_docx`.
     * Executes replace/insert/delete/style/document directly on the `.docx` XML DOM,
     * runs all 5 pre-commit OOXML integrity gates, and commits atomically (`author: 'agent'`).
     */
    applyDocxToolEdit(input: DocxProposal, sessionId?: string, preParsed?: boolean): Promise<{
        ok: true;
        workId: string;
        revision: number;
    } | {
        ok: false;
        reason: string;
        code: string;
    }>;
    /**
     * Unified surgical PresentationML / DrawingML commit for `matrix_studio_edit_pptx`.
     * Executes deck / add_slide / duplicate_slide / delete_slide / reorder_slides /
     * update_slide / replace / style directly on the `.pptx` package DOM, runs all
     * 6 OPC/XML integrity gates, and commits atomically (`author: 'agent'`).
     */
    applyPptxToolEdit(input: PptxProposal, sessionId?: string, preParsed?: boolean): Promise<{
        ok: true;
        workId: string;
        revision: number;
    } | {
        ok: false;
        reason: string;
        code: string;
    }>;
    private consume;
    private invalidate;
    private validateTurn;
    prepareDocTurn(input: TurnContext): Promise<{
        requestId: string;
        expiresAt: string;
    }>;
    /**
     * Take the pending selection turn for a session when the user sends a message,
     * leaving it frozen in `turns` so the model's edit proposal can still apply.
     */
    takeSessionTurn(work: Work, doc: DocDocument): Promise<TurnContext | undefined>;
    cancelDocTurn(workId: string, requestId: string): Promise<boolean>;
    private frozen;
    applyDocPatch(id: string, opId: string, requestId: string, input: Proposal): Promise<CommitResult>;
    adoptDoc(id: string, opId: string, requestId: string, input: Proposal): Promise<CommitResult>;
    /**
     * Resolve an active turn, or if a previous tool call in the same agent turn
     * already consumed the initial turn, mint a fresh document-scope turn for
     * the session's bound work so multi-step edits succeed without `no-turn`.
     */
    private resolveOrRefreshTurn;
    /**
     * Resolve the active frozen turn for a tool call without requiring the model
     * to copy `requestId` or `blockId` when a session has an active turn.
     */
    private resolveActiveTurn;
    /** Read-only source inspection for interactive `rawHtml` documents (`mode: "inspect"`). */
    inspectRawHtml(input: Extract<Proposal, {
        mode: 'inspect';
    }>, sessionId?: string): Promise<{
        ok: true;
        workId: string;
        text: string;
    } | {
        ok: false;
        code: string;
        reason: string;
    }>;
    /**
     * Unified backend atomic commit for `matrix_studio_edit_doc`.
     * Performs structural validation, CSS scoping, managed image import, and
     * non-adjusted region view preservation in one transaction (`author: 'agent'`).
     */
    applyToolEdit(input: Proposal, sessionId?: string): Promise<{
        ok: true;
        workId: string;
        revision: number;
    } | {
        ok: false;
        reason: string;
        code: string;
    }>;
    /**
     * Execute a `matrix_studio_edit_markdown` tool call directly inside `DocStore`.
     */
    applyMarkdownToolEdit(input: MarkdownProposal, sessionId?: string): Promise<{
        ok: true;
        workId: string;
        revision: number;
    } | {
        ok: false;
        reason: string;
        code: string;
    }>;
    /**
     * Write one assistant answer into the body as the user asked, without a
     * proposal object.
     *
     * This is the path a plain answer takes: the model wrote the article as prose
     * instead of calling the tool, so the words themselves are the result. The
     * commit is an ordinary full-document replace, keyed by `opId`, so a retry
     * returns the first receipt and a concurrent edit makes it `stale` rather
     * than overwriting someone's typing.
     * @param id - the work.
     * @param opId - idempotency key for this exact write.
     * @param expectedRevision - the revision the answer was written against.
     * @param bodies - already-parsed blocks.
     * @param replace - true replaces the body, false appends to it.
     */
    /**
     * Write assistant-produced bodies into the body.
     *
     * This is the path a conversation takes when it is the writing surface: the
     * answer is already the document the user asked for, so it is committed
     * instead of parked as a proposal. Replacing the body resets identity and
     * epoch, like any other whole-document write; appending keeps the epoch so
     * existing anchors stay comparable.
     * @param id - the work.
     * @param opId - idempotency key, so a retry returns the first receipt.
     * @param expectedRevision - the revision the answer was written against.
     * @param bodies - blocks the caller already sanitized.
     * @param replace - true replaces the body, false appends to it.
     */
    writeAnswer(id: string, opId: string, expectedRevision: number, bodies: Body[], replace: boolean): Promise<CommitResult>;
    /** Read one stored work by id, for the session index. */
    readWorkById(id: string): Promise<Work>;
    /** Find the doc work that owns one conversation, so a turn can be contextualized. */
    findDocWorkBySession(sessionId: string): Promise<Work | undefined>;
    importDocImage(id: string, dataUrl: string): Promise<DocAsset>;
    getDocAsset(id: string, assetId: string): Promise<DocAsset>;
    getDocThumbnail(id: string, assetId: string): Promise<string>;
    checkDocTurn(id: string, requestId: string): Promise<void>;
    prepareDocImages(id: string, requestId: string): Promise<{
        refId: string;
        ordinal: number;
        handle: string;
    }[]>;
}
//# sourceMappingURL=doc-store.d.ts.map