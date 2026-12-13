/**
 * The look a document may ask for.
 *
 * A stored fragment never carries `style`: inline CSS from a model or a
 * clipboard could reach the network (`url()`), overlay the studio
 * (`position:fixed`), or ignore the reader's light/dark theme. What it may
 * carry instead is `class`, restricted to the closed vocabulary below. Every
 * token names a component this package draws itself — a hero banner, a
 * callout, a stat card, a timeline — so a document can be rich and colourful
 * while the stylesheet stays the only thing that decides how it renders.
 *
 * The same component sheet is emitted for the standalone page (export and
 * reading view) and scoped under the editor's paper, so what is written is
 * what is read.
 */
/** Page palettes: accent and its gradient partner, in light mode. */
export declare const DOC_THEMES: {
    readonly azure: readonly ["#2563eb", "#7c3aed"];
    readonly indigo: readonly ["#4f46e5", "#db2777"];
    readonly ocean: readonly ["#0369a1", "#0d9488"];
    readonly emerald: readonly ["#047857", "#65a30d"];
    readonly sunset: readonly ["#ea580c", "#db2777"];
    readonly rose: readonly ["#e11d48", "#f59e0b"];
    readonly violet: readonly ["#7c3aed", "#ec4899"];
    readonly amber: readonly ["#b45309", "#ea580c"];
    readonly graphite: readonly ["#1e293b", "#64748b"];
    readonly ink: readonly ["#9a3412", "#b45309"];
    readonly midnight: readonly ["#38bdf8", "#a78bfa"];
};
export type DocTheme = keyof typeof DOC_THEMES;
/** Every built-in design class token. */
export declare const DOC_CLASSES: ReadonlySet<string>;
/**
 * Keep safe CSS class tokens, in order, without repeats.
 * Both the built-in design vocabulary and custom author classes (paired with a
 * sanitized `<style>` block) are allowed; internal shell classes are excluded.
 * @param value - an untrusted `class` attribute.
 * @returns the cleaned attribute, or an empty string when nothing survives.
 */
export declare function cleanClass(value: string): string;
/** Whether a stored `class` attribute is exactly what {@link cleanClass} would keep. */
export declare function isCleanClass(value: string): boolean;
/** Whether an element `id` is safe for styling and in-page links. */
export declare function isSafeId(value: string): boolean;
/**
 * Sanitize a stylesheet or inline CSS declaration list.
 *
 * Strips anything that could execute, break out of `<style>`, or phone home
 * over the network (`@import`, `expression()`, `javascript:`, remote `url()`).
 */
export declare function sanitizeCss(raw: string, inline?: boolean): string;
/** Whether a stored CSS string is already clean. */
export declare function isSafeCss(raw: string, inline?: boolean): boolean;
/**
 * Scope every CSS rule in a local `<style>` fragment under `scopeSelector`
 * (e.g. `[data-block="blk-1"]`), rejecting global selectors that could leak
 * into non-adjusted areas of the document.
 */
export declare function scopeBlockCss(rawCss: string, scopeSelector: string): {
    ok: true;
    css: string;
} | {
    ok: false;
    reason: string;
};
/**
 * The palette one document asks for: the first `theme-*` token in its markup.
 * @param html - concatenated stored fragments.
 */
export declare function themeOf(html: string): DocTheme | undefined;
/**
 * Palette rules for the standalone page, keyed off `data-doc-style` on `<html>`.
 * Light values are the palette itself; dark mode lifts both toward white so the
 * accent keeps its contrast on a dark sheet.
 */
export declare function standaloneThemeCss(): string;
/**
 * Palette rules for the editor's paper, which follows the host's colours.
 * `:has()` lets the first `theme-*` token re-colour the whole sheet; mixing with
 * the host ink keeps the accent legible on both light and dark hosts.
 * @param scope - the paper element's selector.
 */
export declare function scopedThemeCss(scope: string): string;
/**
 * The component sheet, every selector prefixed by `scope` (empty for the
 * standalone page, `".doc-paper .dp-body "` for the editor).
 *
 * Components read only `--doc-*` variables and `--tone`, so the host maps its
 * own tokens once and every component follows.
 */
export declare function componentCss(scope?: string): string;
/**
 * How the model should use the vocabulary, written for the tool description.
 * Short on purpose: one line per component family plus the theme list.
 */
export declare const DOC_STYLE_GUIDE: string;
//# sourceMappingURL=doc-theme.d.ts.map