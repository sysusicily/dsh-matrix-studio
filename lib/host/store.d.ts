import type { ChannelId } from '../shared/domain.js';
import { type AcceptOutcome } from '../shared/patch.js';
import { type BriefInput, type Evidence, type Patch, type Work, type WorkStatus, type WorkList } from '../shared/work.js';
import { DocStore } from './doc-store.js';
export type { WorkList };
export interface SaveOptions {
    /** Set only by accept. Other writes must keep each stored block revision. */
    acceptRevision?: boolean;
}
export declare function saveWork(worksDir: string, input: unknown, options?: SaveOptions): Promise<Work>;
export declare function readWork(worksDir: string, id: string): Promise<Work>;
export declare function listWorks(worksDir: string): Promise<WorkList>;
export declare class WorkStore {
    readonly worksDir: string | undefined;
    readonly docs: DocStore;
    constructor(worksDir: string | undefined);
    list(): Promise<WorkList>;
    /**
     * Save one new work. The session is optional: a host that cannot mint one
     * still keeps the work, and the conversation is bound later.
     */
    create(channel: ChannelId, accountId?: string, sessionId?: string): Promise<Work>;
    /**
     * Append evidence and keep every block revision. The file is written only
     * after the stored work is read, so a stale id does not invent a work.
     */
    addEvidence(workId: string, evidence: Evidence): Promise<Work>;
    /** Replace the brief. Blocks, status, title, and ownership stay as stored. */
    saveBrief(workId: string, brief: BriefInput): Promise<Work>;
    /**
     * Write one accepted patch. A mismatched revision is refused and the file stays as stored.
     */
    accept(workId: string, patch: Patch): Promise<AcceptOutcome>;
    /** Store the harness session id. The chat transcript is not copied onto the work. */
    attachSession(workId: string, sessionId: string): Promise<Work>;
    /** Change the status only. Channel, title, blocks, and evidence stay on disk as stored. */
    setStatus(workId: string, status: WorkStatus): Promise<Work>;
    /** Change the title only. Channel, status, blocks, and evidence stay on disk as stored. */
    rename(workId: string, title: string): Promise<Work>;
    remove(workId: string): Promise<void>;
}
//# sourceMappingURL=store.d.ts.map