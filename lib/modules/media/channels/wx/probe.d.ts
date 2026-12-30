/**
 * Probe is two steps: a token, then draft count.
 * Credential, permission, and whitelist failures stay distinct. Other codes keep a short platform line.
 */
import type { WxCredentials } from './credentials.js';
import { type WxHttp } from './http.js';
export type ProbeCode = 'credentials' | 'permission' | 'whitelist' | 'platform' | 'network';
export type ProbeResult = {
    ok: true;
    accessToken: string;
} | {
    ok: false;
    code: ProbeCode;
    detail?: string;
};
export declare function explainWechatError(errcode: number, errmsg: string): {
    code: ProbeCode;
    detail?: string;
};
export declare function probeDraftAccess(http: WxHttp, credentials: WxCredentials): Promise<ProbeResult>;
export declare function fetchToken(http: WxHttp, credentials: WxCredentials): Promise<ProbeResult>;
/** Extract the caller's outbound IP reported by WeChat 40164/61004 whitelist errors, if present. */
export declare function extractWhitelistIp(errmsg: string): string | undefined;
//# sourceMappingURL=probe.d.ts.map