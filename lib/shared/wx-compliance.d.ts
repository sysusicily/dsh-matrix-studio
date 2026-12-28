/**
 * Built-in editorial & Advertising Law compliance engine for WeChat creations.
 * Pure, zero-IO module shared by AI turn prompts, live studio UI, and the push preflight gate.
 */
export type ComplianceSeverity = 'error' | 'warn' | 'info';
export type ComplianceCategory = 'ad-law-extreme' | 'exaggerated-claim' | 'wx-inducement' | 'ai-cliche' | 'custom-forbidden' | 'lead-length' | 'paragraph-length' | 'visual-rhythm';
export interface ComplianceIssue {
    id: string;
    category: ComplianceCategory;
    severity: ComplianceSeverity;
    word?: string;
    suggestion?: string;
    message: string;
    index?: number;
}
export interface ComplianceReport {
    ok: boolean;
    errorCount: number;
    warnCount: number;
    infoCount: number;
    leadChars?: number;
    leadOk?: boolean;
    longParagraphCount?: number;
    issues: ComplianceIssue[];
}
export declare const ARTICLE_EDITORIAL_LIMITS: {
    readonly leadMin: 80;
    readonly leadMax: 150;
    readonly paragraphTargetMax: 110;
    readonly paragraphWarnMax: 150;
    readonly rhythmAnchorChars: 450;
};
export declare const WX_ARTICLE_EDITORIAL_PROMPT: string;
export declare const WX_TIETU_EDITORIAL_PROMPT: string;
export interface ScanComplianceInput {
    mode: 'article' | 'tietu';
    title?: string;
    html?: string;
    plainText?: string;
    customForbiddenWords?: readonly string[];
}
export declare function scanWxCompliance(input: ScanComplianceInput): ComplianceReport;
/**
 * Replace all detected extreme / exaggerated / inducement words with their curated objective alternatives.
 * Preserves HTML tags when operating on HTML content by only transforming text outside `<...>`.
 */
export declare function applyObjectiveReplacements(content: string, issues: readonly ComplianceIssue[]): string;
//# sourceMappingURL=wx-compliance.d.ts.map