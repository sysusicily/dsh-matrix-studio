import type { WxCredentials } from '../modules/media/channels/wx/credentials.js';
/** Owner read and write. Group and others get nothing. */
export declare const SECRET_FILE_MODE = 384;
export interface SecretStoreRequirement {
    path: string;
    mode: number;
}
export declare function secretStoreRequirement(profileDir: string): SecretStoreRequirement;
/**
 * Create the empty secret file when it is missing, then tighten the mode.
 * An existing file is left byte-for-byte alone so a later adapter's secrets are not wiped.
 */
export declare function ensureSecretStore(profileDir: string): Promise<SecretStoreRequirement>;
/** Undefined when the file is missing, unreadable, or has no WeChat pair. A bad file is not probed. */
export declare function readWxCredentials(profileDir: string): Promise<WxCredentials | undefined>;
/** Secrets keyed by account id. Undefined when the file is missing or unreadable. */
export declare function readWxAccountSecrets(profileDir: string): Promise<Record<string, WxCredentials> | undefined>;
export declare function writeWxAccountSecret(profileDir: string, accountId: string, credentials: WxCredentials): Promise<void>;
/** A version 1 file with no official pair becomes version 2 so it is not imported again. */
export declare function sealWxAccountsEnvelope(profileDir: string): Promise<void>;
export declare function deleteWxAccountSecret(profileDir: string, accountId: string): Promise<void>;
/** Undefined when the envelope has no mini-program pair. The official-account pair is left untouched. */
export declare function readWxMpCredentials(profileDir: string): Promise<WxCredentials | undefined>;
/** Merge the mini-program pair. The official-account pair stays in the same file. */
export declare function writeWxMpCredentials(profileDir: string, credentials: WxCredentials): Promise<void>;
/**
 * Write the first account, creating one named 公众号 when the roster is empty.
 * Callers that already picked an account use `writeWxAccountSecret`.
 */
export declare function writeWxCredentials(profileDir: string, credentials: WxCredentials): Promise<void>;
/** Remove the first account's secret. The mini-program pair and the roster entry stay. */
export declare function clearWxCredentials(profileDir: string): Promise<void>;
/** Remove the mini-program pair. The official-account pair stays in the same file. */
export declare function clearWxMpCredentials(profileDir: string): Promise<void>;
export interface TencentParserSecret {
    secretId: string;
    secretKey: string;
    region: 'ap-guangzhou' | 'ap-beijing';
}
/** The saved Tencent parser secret, or undefined when the file has none. */
export declare function readTencentParserSecret(profileDir: string): Promise<TencentParserSecret | undefined>;
/** Merge the Tencent parser secret. WeChat pairs in the same file stay put. */
export declare function writeTencentParserSecret(profileDir: string, secret: TencentParserSecret): Promise<void>;
//# sourceMappingURL=secrets.d.ts.map