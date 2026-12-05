/**
 * Turn a local Office file into Markdown through Tencent multimodal document parse.
 *
 * Knowledge-engine reconstruct wants a public URL for Word and PowerPoint.
 * This API accepts the file itself, up to the base64 limit, which is what a
 * local drop needs. The secret key is used to sign the request and is not logged.
 */
import type { MaterialFailure } from '../../shared/material.js';
import type { TencentRegion } from '../../shared/office.js';
/** Raw size that still base64-encodes under the API's 8MB ceiling. */
export declare const TENCENT_RAW_MAX_BYTES: number;
export interface TencentParserSecret {
    secretId: string;
    secretKey: string;
    region: TencentRegion;
}
export interface TencentParsePorts {
    readFile(path: string): Promise<Uint8Array | undefined>;
    post(url: string, body: string, headers: Record<string, string>): Promise<{
        status: number;
        body: string;
    }>;
    get(url: string): Promise<{
        status: number;
        body: Uint8Array;
    }>;
    now?: () => number;
    sleep?(ms: number): Promise<void>;
}
export type TencentParseResult = {
    markdown: string;
    provider: 'office-tencent';
} | {
    failure: MaterialFailure;
    detail?: string;
};
/** Submit one local file and wait until the result zip yields Markdown. */
export declare function parseLocalOfficeWithTencent(path: string, secret: TencentParserSecret, ports: TencentParsePorts): Promise<TencentParseResult>;
//# sourceMappingURL=office-tencent.d.ts.map