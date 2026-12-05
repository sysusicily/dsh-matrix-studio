/**
 * Turn a request into normalized Markdown.
 *
 * Every provider is injected, so this module never spawns a process, reads the
 * disk, or calls the network on its own. Tests supply fakes; the host supplies
 * the real ports in `createMaterialService`.
 */
import type { MaterialFailure, MaterialRequest } from '../../shared/material.js';
import type { SourceKind, SourceProvider } from '../../shared/work.js';
/** Bytes of one image the pipeline accepts. */
export declare const IMAGE_MAX_BYTES = 2000000;
/** Bytes of one local text file read inline. */
export declare const LOCAL_TEXT_MAX_BYTES: number;
export interface IngestedMaterial {
    kind: SourceKind;
    provider: SourceProvider;
    title: string;
    origin: string;
    markdown: string;
    /** True when the provider had to cut the body before it reached the snapshot bound. */
    truncated?: boolean;
}
export type IngestResult = {
    ok: true;
    material: IngestedMaterial;
} | {
    ok: false;
    failure: MaterialFailure;
    detail?: string;
};
export interface IngestPorts {
    /** Read a local file. Returns undefined when the file is missing or unreadable. */
    readFile(path: string): Promise<{
        bytes: Uint8Array;
        name: string;
    } | undefined>;
    /**
     * Convert an Office document to text, or a spreadsheet to CSV.
     * Undefined when the Office kit is not available on this host.
     */
    convertOffice?: (path: string) => Promise<{
        markdown: string;
        provider?: SourceProvider;
    } | {
        failure: MaterialFailure;
        detail?: string;
    }>;
    /** Fetch a Feishu document through the CLI. */
    fetchFeishu?: (url: string) => Promise<{
        markdown: string;
        title?: string;
    } | {
        failure: MaterialFailure;
        detail?: string;
    }>;
    /** Fetch a Tencent document through the registered MCP server. */
    fetchTencent?: (url: string) => Promise<{
        markdown: string;
        title?: string;
    } | {
        failure: MaterialFailure;
        detail?: string;
    }>;
    /** Fetch a Kingsoft document through the CLI first, then MCP. */
    fetchWps?: (url: string) => Promise<{
        markdown: string;
        title?: string;
        provider: SourceProvider;
    } | {
        failure: MaterialFailure;
        detail?: string;
    }>;
    /** Fetch a generic page. Absent when the host has no web fetch. */
    fetchWeb?: (url: string) => Promise<{
        markdown: string;
        title?: string;
    } | {
        failure: MaterialFailure;
        detail?: string;
    }>;
    now?: () => string;
}
/** Turn a CSV into a Markdown table. Rows keep their order; ragged rows pad. */
export declare function csvToMarkdown(text: string): string;
/** Normalize one request. The provider choice comes from `registry.classify`. */
export declare function ingest(request: MaterialRequest, ports: IngestPorts): Promise<IngestResult>;
//# sourceMappingURL=ingest.d.ts.map