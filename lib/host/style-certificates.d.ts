/**
 * Style certificates for official accounts.
 * Status, time, and which declarations survived. Never a secret or an article.
 */
import type { StyleCertificate } from '../shared/style-certificate.js';
export declare function readStyleCertificate(profileDir: string, accountId: string): Promise<StyleCertificate | undefined>;
/** Replace this account's certificate. Other accounts stay. */
export declare function writeStyleCertificate(profileDir: string, certificate: StyleCertificate): Promise<void>;
//# sourceMappingURL=style-certificates.d.ts.map