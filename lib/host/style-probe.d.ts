/**
 * One fixed article that asks WeChat which declarations this account keeps.
 * The draft stays in the draft box. This module does not delete it.
 */
import type { StyleProbeResult } from '../shared/style-certificate.js';
import { type WxHttp } from '../modules/media/channels/wx/http.js';
import type { WxCredentials } from '../modules/media/channels/wx/credentials.js';
/** Recognisable title so the probe draft is not mistaken for an article. */
export declare const PROBE_TITLE = "\u6837\u5F0F\u9A8C\u8BC1";
/** A stable https address. The open question of which URL is settled here. */
export declare const PROBE_LINK = "https://mp.weixin.qq.com/";
/**
 * Write the fixture and read it back. Does not touch the work list.
 * A failed probe leaves any previous certificate alone; the caller decides.
 */
export declare function runStyleProbe(http: WxHttp, credentials: WxCredentials, accountId: string, now?: () => string): Promise<StyleProbeResult>;
//# sourceMappingURL=style-probe.d.ts.map