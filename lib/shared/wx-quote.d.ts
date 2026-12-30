/**
 * Shared quote types and prompt-context formatting for WeChat Article & Tietu studios.
 * Mirrors the "工作台/创作" (`DocCanvas` / `DocReader`) quoting model for:
 * text selections, HTML blocks (heading/paragraph/callout/code/list/card/section),
 * tables (whole table, row, column, cell), images (inline images & cover), and tietu cards.
 */
export type WxQuoteKind = 'text' | 'image' | 'table' | 'table-row' | 'table-col' | 'table-cell' | 'svg' | 'card' | 'grid' | 'callout' | 'hero' | 'code' | 'block';
export interface WxQuoteTableMeta {
    scope: 'table' | 'row' | 'col' | 'cell';
    rowIndex?: number;
    colIndex?: number;
    rowCount?: number;
    colCount?: number;
}
export interface WxQuoteItem {
    id: string;
    kind: WxQuoteKind;
    /** Human-readable excerpt shown in chips and prompt context. */
    quote: string;
    /** Optional raw outerHTML snippet for surgical DOM / table / block / image replacement. */
    html?: string;
    /** Deterministic child-element index path from the article editor root (for scroll/reveal). */
    domPath?: number[];
    /** Table coordinates when quoting a table, row, column, or cell. */
    table?: WxQuoteTableMeta;
    /** Image metadata when quoting an article inline image, cover, or tietu card image. */
    image?: {
        ordinal: number;
        alt: string;
        src?: string;
        isCover?: boolean;
    };
    /** Target Tietu card metadata when quoting a specific card in Tietu Studio. */
    tietuCard?: {
        cardId: string;
        index: number;
        source: 'template' | 'upload' | 'ai-image';
    };
    /** Source section hint for Tietu text quotes (`shortTitle` | `description`). */
    field?: 'title' | 'digest' | 'body' | 'cover' | 'tietu-title' | 'tietu-desc' | 'tietu-card';
}
export declare const WX_QUOTE_LIMITS: {
    readonly maxItems: 12;
    readonly maxImages: 4;
    readonly maxQuoteChars: 1200;
    readonly maxHtmlChars: 12000;
};
export declare function wxQuoteKindLabel(kind: WxQuoteKind, zh?: boolean): string;
/** Validate and clamp untrusted quote payloads crossing the RPC boundary. */
export declare function normalizeWxQuotes(raw: unknown): WxQuoteItem[];
/**
 * Format staged quotes into structured context instructions for the LLM.
 * Used both in host `agent/pre-step` injection and in composer fallback mode.
 */
export declare function formatWxQuotesContext(quotes: readonly WxQuoteItem[], mode: 'article' | 'tietu', workId: string): string;
//# sourceMappingURL=wx-quote.d.ts.map