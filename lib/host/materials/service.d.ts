import type { MaterialFailure, MaterialRequest, MaterialSnapshot } from '../../shared/material.js';
import type { OfficeEngine } from '../../shared/office.js';
import { type Work } from '../../shared/work.js';
import { type TencentParsePorts, type TencentParserSecret } from './office-tencent.js';
import { type WpsParsePorts } from './office-wps.js';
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
    /** Which local Office parser to use. Absent means the host kit. */
    officeEngine?: () => Promise<OfficeEngine>;
    /** Read the Tencent parser secret at call time, so a save applies to the next file. */
    tencentSecret?: () => Promise<TencentParserSecret | undefined>;
    /** HTTP used by the Tencent parser. Tests pass a fake. */
    tencentHttp?: Pick<TencentParsePorts, 'post' | 'get'>;
    /** PUT used by the Kingsoft upload. Tests pass a fake. */
    wpsPut?: WpsParsePorts['put'];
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
/** PUT one file to a presigned address. Used by the Kingsoft upload step. */
export declare function defaultPut(url: string, body: Uint8Array, headers: Record<string, string>): Promise<{
    ok: boolean;
}>;
/** POST one signed Tencent API call and return the raw body. */
export declare function defaultTencentPost(url: string, body: string, headers: Record<string, string>): Promise<{
    status: number;
    body: string;
}>;
/** Download a Tencent result archive. */
export declare function defaultTencentGet(url: string): Promise<{
    status: number;
    body: Uint8Array;
}>;
//# sourceMappingURL=service.d.ts.map