/**
 * Pure Xiaohongshu shapes. Search ranking, publish commands, and evidence
 * stay here so a test can feed CLI JSON without starting a browser.
 * Cookie, token, and QR fields are dropped before anything can be stored.
 */
import type { AdapterFailure, AdapterNote, PublishState } from '../../../../shared/adapter.js';
import type { Evidence, Work } from '../../../../shared/work.js';
export declare const XHS_PROFILE = "dsh-matrix-studio";
export declare const SEARCH_LIMIT = "10";
export interface CliOutput {
    code: number | null;
    stdout: string;
    stderr: string;
    errorCode?: string;
}
export interface PublishRequest {
    phase: 'fill' | 'submit';
    title: string;
    content: string;
    tags?: string;
    images?: string;
}
/** Last JSON object in a CLI stdout. Unstructured logs before it are ignored. */
export declare function extractJson(stdout: string): unknown;
/** Name the missing runtime when the installer or the CLI says which one failed. */
export declare function runtimeHint(text: string): string | undefined;
/**
 * Fold a CLI result into one of the four failures.
 * The returned value never includes stdout, stderr, cookies, or QR text.
 */
export declare function classifyOutput(output: CliOutput, parsed?: unknown): {
    failure: AdapterFailure;
    runtime?: string;
} | undefined;
/**
 * Sort one returned page by likes, then collects, then comments.
 * A page with none of those fields keeps the CLI order.
 */
export declare function sortByEngagement<T extends Pick<AdapterNote, 'likes' | 'collects' | 'comments'>>(notes: readonly T[]): T[];
/** Read a search payload and rank it. Tokens stay on the note and off the excerpt. */
export declare function notesFromSearch(payload: unknown): AdapterNote[];
/** Evidence keeps source, time, and excerpt. The read token is not copied. */
export declare function evidenceFromNote(note: AdapterNote, id: string, capturedAt: string): Evidence;
export declare function searchArgs(query: string): string[];
export declare function publishArgs(request: PublishRequest): string[];
/** Title, paragraphs, tags, and an optional cover path taken from the accepted blocks. */
export declare function publishFields(work: Work): PublishRequest;
export declare function mapPublishStatus(payload: unknown): PublishState | undefined;
export declare function loginName(payload: unknown): {
    loggedIn: boolean;
    nickname?: string;
};
/** True when a value meant for disk still carries a cookie, token, or QR payload. */
export declare function containsSecretMaterial(value: unknown, secrets: readonly string[]): boolean;
//# sourceMappingURL=notes.d.ts.map