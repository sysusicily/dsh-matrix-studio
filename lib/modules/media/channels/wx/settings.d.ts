/**
 * Defaults applied when a work is written into the official draft box.
 * These are not secrets. An empty source URL means the draft field stays blank.
 */
export interface WxDraftSettings {
    author: string;
    contentSourceUrl: string;
    openComment: boolean;
    fansOnlyComment: boolean;
    defaultArticleTheme?: string;
    defaultTietuSkin?: string;
    customForbiddenWords?: string[];
    strictCompliance?: boolean;
}
export declare const EMPTY_DRAFT_SETTINGS: WxDraftSettings;
/** Keep an http(s) URL. Anything else becomes empty so the draft field is omitted. */
export declare function normalizeSourceUrl(value: string): string;
/**
 * Fold a partial settings object onto the stored defaults.
 * Keys that are absent stay as they are. An empty author or source URL clears that field.
 * A non-empty source URL that is not http(s) is refused so nothing is stored.
 */
export declare function mergeDraftSettings(current: WxDraftSettings, patch: unknown): {
    ok: true;
    settings: WxDraftSettings;
} | {
    ok: false;
};
/** Read a full settings object. Missing fields fall back to the empty defaults. */
export declare function parseDraftSettings(value: unknown): {
    ok: true;
    settings: WxDraftSettings;
} | {
    ok: false;
};
/** A stored file. Missing or foreign fields fall back to the empty defaults. */
export declare function settingsFromFile(value: unknown): WxDraftSettings;
//# sourceMappingURL=settings.d.ts.map