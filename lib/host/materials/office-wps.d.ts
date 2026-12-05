import type { MaterialFailure } from '../../shared/material.js';
export interface CommandResult {
    code: number | null;
    stdout: string;
    stderr: string;
}
export interface WpsParsePorts {
    run(command: string, args: string[], timeoutMs: number): Promise<CommandResult>;
    put(url: string, body: Uint8Array, headers: Record<string, string>): Promise<{
        ok: boolean;
    }>;
    readFile(path: string): Promise<Uint8Array | undefined>;
    sleep?(ms: number): Promise<void>;
}
export type WpsAuthKind = 'ready' | 'logged-out' | 'no-app';
export type WpsParseResult = {
    markdown: string;
    provider: 'office-wps';
} | WpsFailure;
interface WpsFailure {
    failure: MaterialFailure;
    detail?: string;
}
/** What `auth status` means for the Sources page and for a parse attempt. */
export declare function classifyWpsAuth(stdout: string, stderr: string, code: number | null): WpsAuthKind;
/** The device code and the page the CLI asked the user to open. */
export declare function parseWpsAuthOutput(text: string): {
    userCode?: string;
    verifyUrl?: string;
};
/** Upload one local file, extract Markdown, and delete the cloud copy. */
export declare function parseLocalOfficeWithWps(path: string, ports: WpsParsePorts): Promise<WpsParseResult>;
/** A short error line with anything that looks like a token removed. */
export declare function safeDetail(text: string): string | undefined;
export declare function parseAccessToken(stdout: string): string | undefined;
/** Prefer the user's own drive when the list names one. */
export declare function findDriveId(value: unknown): string | undefined;
export {};
//# sourceMappingURL=office-wps.d.ts.map