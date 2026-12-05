import type { MaterialFailure, MaterialRequest, MaterialSnapshot } from '../../shared/material.js';
import { type Work } from '../../shared/work.js';
export interface MaterialServiceDeps {
    worksDir: string | undefined;
    materialsRoot: string;
    /** The Office kit, when this host has one. */
    officeKit?: {
        convertTo(input: {
            path: string;
            format: string;
            sheet?: string;
        }): Promise<{
            path: string;
        }>;
    };
    /** Run a command and return its stdout. Used for the Feishu and Kingsoft CLIs. */
    run?: (command: string, args: string[], timeoutMs: number) => Promise<{
        code: number | null;
        stdout: string;
        stderr: string;
    }>;
    /** True when a command exists on this host. */
    has?: (command: string) => Promise<boolean>;
    /** The MCP tool a Tencent or Kingsoft document can be read through. */
    mcpCall?: (server: string, tool: string, args: Record<string, unknown>) => Promise<unknown>;
    /** The WPS MCP endpoint and token, kept in the secret store. */
    wpsMcp?: {
        endpoint: string;
        token: string;
    } | undefined;
    /** Generic page fetch, when the host composes one. */
    fetchWeb?: (url: string) => Promise<{
        markdown: string;
        title?: string;
    } | {
        failure: MaterialFailure;
    }>;
    now?: () => string;
}
export type MaterialServiceOutcome = {
    ok: true;
    work: Work;
    snapshot: MaterialSnapshot;
    reused: boolean;
    updated?: boolean;
} | {
    ok: false;
    failure: MaterialFailure;
    detail?: string;
};
/** Generate a material id that stays inside the id character set. */
export declare function createMaterialId(seed?: number): string;
export declare class MaterialService {
    private readonly deps;
    constructor(deps: MaterialServiceDeps);
    /** Attach the WPS MCP pair once the profile has read it. */
    useWpsMcp(pair: {
        endpoint: string;
        token: string;
    }): void;
    /** The ports the pure ingest step calls. */
    private ports;
    /**
     * Fetch one material, store its snapshot, and attach the reference to the
     * work. A failure changes nothing: no half reference is written.
     */
    add(workId: string, request: MaterialRequest): Promise<MaterialServiceOutcome>;
    /** Drop one source reference and its snapshot. Blocks are untouched. */
    remove(workId: string, materialId: string): Promise<Work>;
}
/** Resolve a local path to an absolute one, refusing a relative escape. */
export declare function absolutePath(path: string, cwd: string): string | undefined;
/** Default runner used by the host wiring. */
export declare function defaultRun(command: string, args: string[], timeoutMs: number): Promise<{
    code: number | null;
    stdout: string;
    stderr: string;
}>;
/** True when the command answers `--version` within a short budget. */
export declare function defaultHas(command: string): Promise<boolean>;
//# sourceMappingURL=service.d.ts.map