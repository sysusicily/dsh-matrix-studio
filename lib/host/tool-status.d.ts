/**
 * Detect what material tools this host can use, and remember the last answer.
 *
 * Detection is bounded: a tool that does not answer within the budget is
 * reported as unavailable rather than holding the page. The cached record holds
 * status and time only, never a token or an absolute path.
 */
import type { OfficeEngine } from '../shared/office.js';
import type { ToolStatusReport } from '../shared/tool-status.js';
export type { ToolId, ToolState, ToolStatus, ToolStatusReport } from '../shared/tool-status.js';
export interface DetectPorts {
    /** True when the host has a working Office converter. */
    hasOffice(): Promise<boolean>;
    /** True when a command exists. */
    has(command: string): Promise<boolean>;
    /** True when the Feishu CLI is signed in. */
    feishuSignedIn?(): Promise<boolean>;
    /** True when the Tencent MCP is connected and authorized. */
    tencentConnected?(): Promise<boolean>;
    /** True when a Kingsoft MCP endpoint and token are saved. */
    wpsMcpConfigured(): Promise<boolean>;
    /** The local Office engine this profile selected. Absent means the host kit. */
    officeEngine?(): Promise<OfficeEngine>;
    /** What `wps365-cli auth status` says. Called only when the binary exists. */
    wpsAuth?(): Promise<'ready' | 'logged-out' | 'no-app'>;
    /** True when a Tencent parser secret is saved. The secret itself stays on the host. */
    tencentConfigured?(): Promise<boolean>;
    now?: () => string;
}
/** How long one probe may take before it is treated as unavailable. */
export declare const DETECT_TIMEOUT_MS = 5000;
/** Detect every tool once. Each probe is independently bounded. */
export declare function detectTools(ports: DetectPorts, timeoutMs?: number): Promise<ToolStatusReport>;
/** Parse a cached report, refusing anything that is not a tool list. */
export declare function parseToolReport(value: unknown): ToolStatusReport | undefined;
//# sourceMappingURL=tool-status.d.ts.map