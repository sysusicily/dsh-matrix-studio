/**
 * What one official account kept the last time we probed it.
 * The file holds these facts only: no secret, no article body.
 */
import { type ArticleTheme } from './article.js';
import type { StyleFact } from './style-fingerprint.js';
export interface StyleProbeResult {
    ok: boolean;
    reason?: string;
    certificate?: StyleCertificate;
}
export interface StyleCertificate {
    accountId: string;
    probedAt: string;
    linksKept: boolean;
    kept: StyleFact[];
    stripped: StyleFact[];
}
/** How long a probe result may steer the preview. */
export declare const STYLE_CERTIFICATE_MS: number;
export declare function certificateCurrent(certificate: StyleCertificate | undefined, now?: number): boolean;
/**
 * Keep a declaration only when this account's certificate still has it.
 * No certificate, or an expired one, leaves the full theme and keeps links.
 */
export declare function themeForCertificate(theme: ArticleTheme, certificate: StyleCertificate | undefined, now?: number): {
    theme: ArticleTheme;
    linksKept: boolean;
    verified: boolean;
};
/** The theme a write uses when nothing has been probed. */
export declare function fullTheme(): ArticleTheme;
//# sourceMappingURL=style-certificate.d.ts.map