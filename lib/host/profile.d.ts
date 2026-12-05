export declare function profileDirectory(ctx: object): string | undefined;
export declare function worksDirectory(profileDir: string): string;
/** Material snapshots, one directory per work. Bodies live here, not in the work file. */
export declare function materialsDirectory(profileDir: string): string;
/** Whole-article version snapshots, one directory per work. */
export declare function versionsDirectory(profileDir: string): string;
/** Last seen digest per document origin, for the "source changed" hint. */
export declare function sourceCacheFile(profileDir: string): string;
/** Last tool detection result. Status and time only; never a token or path. */
export declare function toolStateFile(profileDir: string): string;
/** Which declarations each official account kept. No secret and no article body. */
export declare function styleCertificateFile(profileDir: string): string;
/** Which local Office parser the profile uses. Not a secret. */
export declare function officeEngineFile(profileDir: string): string;
export declare function secretFile(profileDir: string): string;
/** Draft defaults kept for a profile that has not been migrated. This file holds no AppSecret. */
export declare function wxSettingsFile(profileDir: string): string;
/** Official-account names and draft defaults. AppSecret stays in the secret file. */
export declare function wxAccountsFile(profileDir: string): string;
/** Yesterday's datacube pull. Opening the board again reads this before the network. */
export declare function boardCacheFile(profileDir: string): string;
//# sourceMappingURL=profile.d.ts.map