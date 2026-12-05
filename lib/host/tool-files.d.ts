import type { ToolStatusReport } from '../shared/tool-status.js';
/** The cached status, or undefined when it is missing or unreadable. */
export declare function readToolState(profileDir: string): Promise<ToolStatusReport | undefined>;
export declare function writeToolState(profileDir: string, report: ToolStatusReport): Promise<void>;
/**
 * The saved WPS MCP endpoint and token, when present. Only presence is used for
 * detection; the value itself never leaves the host.
 */
export declare function readWpsMcpToken(profileDir: string): Promise<{
    endpoint: string;
    token: string;
} | undefined>;
/**
 * True when the MCP manager knows a server by this name. The manager is looked
 * up structurally: this plugin does not depend on its package.
 */
export declare function hasMcpServer(manager: unknown, serverName: string): boolean;
//# sourceMappingURL=tool-files.d.ts.map