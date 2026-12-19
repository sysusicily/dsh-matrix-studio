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
export const DOC_THEMES = {
    azure: ['#2563eb', '#7c3aed'],
    indigo: ['#4f46e5', '#db2777'],
    ocean: ['#0369a1', '#0d9488'],
    emerald: ['#047857', '#65a30d'],
    sunset: ['#ea580c', '#db2777'],
    rose: ['#e11d48', '#f59e0b'],
    violet: ['#7c3aed', '#ec4899'],
    amber: ['#b45309', '#ea580c'],
    graphite: ['#1e293b', '#64748b'],
    ink: ['#9a3412', '#b45309'],
    midnight: ['#38bdf8', '#a78bfa'],
};
/** Semantic tones a component may take. */
const TONES = {
    accent: 'var(--doc-accent)',
    info: '#0284c7',
    success: '#16a34a',
    warning: '#d97706',
    danger: '#dc2626',
    neutral: '#64748b',
    purple: '#7c3aed',
};
const COMPONENTS = ('hero hero-soft eyebrow lead subtitle byline callout callout-title card card-accent '
    + 'grid-2 grid-3 grid-4 stats stat stat-value stat-label stat-delta up down badge tag '
    + 'timeline steps checklist crosslist pull-quote summary-box banner divider num '
    + 'bar-chart bar-item bar-label bar-track bar-fill bar-value '
    + 'table-striped table-accent table-compact kv btn btn-outline icon frame footnote '
    + 'center right muted small accent-text gradient-text columns-2 nowrap').split(' ');
const WIDTHS = Array.from({ length: 20 }, (_, i) => `w-${(i + 1) * 5}`);
/** Every built-in design class token. */
export const DOC_CLASSES = new Set([
    ...COMPONENTS,
    ...Object.keys(TONES).map(tone => `tone-${tone}`),
    ...Object.keys(DOC_THEMES).map(theme => `theme-${theme}`),
    ...WIDTHS,
]);
/** At most this many tokens per element; a longer list is not a design, it is noise. */
const MAX_TOKENS = 12;
const CLASS_TOKEN = /^[a-zA-Z_-][a-zA-Z0-9_-]{0,63}$/;
const RESERVED_CLASS = /^(?:doc-(?:shell|sheet|toc|meta|badge|anchor|content|doc-title)|ms-doc-)/i;
/**
 * Keep safe CSS class tokens, in order, without repeats.
 * Both the built-in design vocabulary and custom author classes (paired with a
 * sanitized `<style>` block) are allowed; internal shell classes are excluded.
 * @param value - an untrusted `class` attribute.
 * @returns the cleaned attribute, or an empty string when nothing survives.
 */
export function cleanClass(value) {
    const kept = [];
    for (const token of value.split(/\s+/)) {
        if (CLASS_TOKEN.test(token) && !RESERVED_CLASS.test(token) && !kept.includes(token))
            kept.push(token);
        if (kept.length >= MAX_TOKENS)
            break;
    }
    return kept.join(' ');
}
/** Whether a stored `class` attribute is exactly what {@link cleanClass} would keep. */
export function isCleanClass(value) {
    return value.length > 0 && cleanClass(value) === value;
}
/** Whether an element `id` is safe for styling and in-page links. */
export function isSafeId(value) {
    return /^[a-zA-Z][a-zA-Z0-9_-]{0,63}$/.test(value) && !/^(?:sec-|doc-)/i.test(value);
}
const CSS_CONTROL_G = /[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g;
const CSS_CONTROL = /[\u0000-\u0008\u000b\u000c\u000e-\u001f]/;
const CSS_URL = /url\(\s*(?:"([^"]*)"|'([^']*)'|([^)\s]+))\s*\)/gi;
const SAFE_CSS_URL = /^(?:#[\w-]{1,64}|data:image\/(?:png|jpeg|webp|gif|svg\+xml);base64,[a-zA-Z0-9+/=]+)$/i;
/**
 * Sanitize a stylesheet or inline CSS declaration list.
 *
 * Strips anything that could execute, break out of `<style>`, or phone home
 * over the network (`@import`, `expression()`, `javascript:`, remote `url()`).
 */
export function sanitizeCss(raw, inline = false) {
    if (typeof raw !== 'string' || raw.length === 0)
        return '';
    let css = raw.replace(CSS_CONTROL_G, '')
        .replace(/<\/style/gi, '')
        .replace(/@(?:import|charset|namespace)\b[^;]*(?:;|$)/gi, '')
        .replace(/expression\s*\([^)]*\)/gi, 'none')
        .replace(/(?:behavior|-moz-binding)\s*:[^;]*(?:;|$)/gi, '')
        .replace(/(?:javascript|vbscript)\s*:/gi, '')
        .replace(CSS_URL, (full, a, b, c) => {
        const target = String(a ?? b ?? c ?? '').trim();
        return SAFE_CSS_URL.test(target) ? full : 'none';
    });
    if (inline)
        css = css.replace(/position\s*:\s*fixed\b[^;]*(?:;|$)/gi, '');
    return css.trim();
}
/** Whether a stored CSS string is already clean. */
export function isSafeCss(raw, inline = false) {
    if (typeof raw !== 'string' || CSS_CONTROL.test(raw))
        return false;
    if (/<\/style/i.test(raw))
        return false;
    if (/@(?:import|charset|namespace)\b/i.test(raw))
        return false;
    if (/expression\s*\(|(?:behavior|-moz-binding)\s*:|(?:javascript|vbscript)\s*:/i.test(raw))
        return false;
    if (inline && /position\s*:\s*fixed\b/i.test(raw))
        return false;
    for (const match of raw.matchAll(CSS_URL)) {
        const target = String(match[1] ?? match[2] ?? match[3] ?? '').trim();
        if (!SAFE_CSS_URL.test(target))
            return false;
    }
    return true;
}
const FORBIDDEN_GLOBAL_SELECTOR = /^(?:html|body|:root|\*|\.doc-sheet|\.doc-shell|\.doc-meta|\.doc-toc|\.doc-content)(?:[\s.:#\[>+~]|$)/i;
/**
 * Scope every CSS rule in a local `<style>` fragment under `scopeSelector`
 * (e.g. `[data-block="blk-1"]`), rejecting global selectors that could leak
 * into non-adjusted areas of the document.
 */
export function scopeBlockCss(rawCss, scopeSelector) {
    const cleaned = sanitizeCss(rawCss, false).replace(/\/\*[\s\S]*?\*\//g, '');
    if (!cleaned.trim())
        return { ok: true, css: '' };
    function rewriteBlock(input) {
        let i = 0;
        const len = input.length;
        const parts = [];
        while (i < len) {
            while (i < len && /\s/.test(input[i]))
                i++;
            if (i >= len)
                break;
            const headerStart = i;
            let inStr = null;
            while (i < len) {
                const ch = input[i];
                if (inStr) {
                    if (ch === '\\')
                        i += 2;
                    else {
                        if (ch === inStr)
                            inStr = null;
                        i++;
                    }
                    continue;
                }
                if (ch === '"' || ch === "'") {
                    inStr = ch;
                    i++;
                    continue;
                }
                if (ch === '{' || ch === ';')
                    break;
                i++;
            }
            const header = input.slice(headerStart, i).trim();
            if (i >= len || input[i] === ';') {
                if (header)
                    parts.push(`${header};`);
                i++;
                continue;
            }
            // Find matching '}'
            const bodyStart = i + 1;
            let depth = 1;
            i = bodyStart;
            inStr = null;
            while (i < len && depth > 0) {
                const ch = input[i];
                if (inStr) {
                    if (ch === '\\')
                        i += 2;
                    else {
                        if (ch === inStr)
                            inStr = null;
                        i++;
                    }
                    continue;
                }
                if (ch === '"' || ch === "'") {
                    inStr = ch;
                    i++;
                    continue;
                }
                if (ch === '{')
                    depth++;
                else if (ch === '}')
                    depth--;
                i++;
            }
            if (depth !== 0) {
                return { ok: false, reason: '局部 <style> 中的花括号 { } 未正确闭合，请修复 CSS 语法。' };
            }
            const body = input.slice(bodyStart, i - 1).trim();
            if (header.startsWith('@')) {
                if (/^@(?:media|supports|container)\b/i.test(header)) {
                    const inner = rewriteBlock(body);
                    if (!inner.ok)
                        return inner;
                    parts.push(`${header}{${inner.out}}`);
                }
                else if (/^@(?:-webkit-)?keyframes\b/i.test(header)) {
                    parts.push(`${header}{${body}}`);
                }
                else {
                    return { ok: false, reason: `局部 <style> 不支持全局规则 ${header.split(/\s/)[0]}，请改用普通选择器或行内 style。` };
                }
                continue;
            }
            const selectors = header.split(',').map(s => s.trim()).filter(Boolean);
            const scoped = [];
            for (const sel of selectors) {
                if (FORBIDDEN_GLOBAL_SELECTOR.test(sel)) {
                    return {
                        ok: false,
                        reason: `局部 <style> 禁止覆盖全局选择器「${sel}」（会影响非调整区排版），请改用局部 class 或行内 style。`,
                    };
                }
                if (sel.startsWith(scopeSelector))
                    scoped.push(sel);
                else
                    scoped.push(`${scopeSelector} ${sel}`);
            }
            if (scoped.length > 0)
                parts.push(`${scoped.join(',')}{${body}}`);
        }
        return { ok: true, out: parts.join('\n') };
    }
    const res = rewriteBlock(cleaned);
    if (!res.ok)
        return res;
    return { ok: true, css: res.out };
}
/**
 * The palette one document asks for: the first `theme-*` token in its markup.
 * @param html - concatenated stored fragments.
 */
export function themeOf(html) {
    const match = /class="[^"]*\btheme-([a-z]+)\b/.exec(html);
    const name = match?.[1];
    return name !== undefined && Object.hasOwn(DOC_THEMES, name) ? name : undefined;
}
const SERIF = '"Songti SC","Noto Serif SC","Source Han Serif SC",Georgia,"Times New Roman",serif';
/**
 * Palette rules for the standalone page, keyed off `data-doc-style` on `<html>`.
 * Light values are the palette itself; dark mode lifts both toward white so the
 * accent keeps its contrast on a dark sheet.
 */
export function standaloneThemeCss() {
    const rules = Object.entries(DOC_THEMES).map(([name, [a, b]]) => `:root[data-doc-style="${name}"]{--theme-a:${a};--theme-b:${b}}`);
    rules.push(`:root[data-doc-style="ink"]{--doc-heading-font:${SERIF};--doc-canvas:#f2ede3;--doc-paper:#fffdf8;--doc-line:#e9e1d2;--doc-wash:#faf6ee}`);
    rules.push(`:root[data-doc-style="ink"][data-doc-theme="dark"]{--doc-canvas:#14110d;--doc-paper:#1c1813;--doc-line:#342d22;--doc-wash:#231e17}`);
    // Midnight is a dark page whatever the reader's scheme: it is the design.
    rules.push(':root[data-doc-style="midnight"]{color-scheme:dark;--doc-canvas:#070b14;--doc-paper:#0f1524;'
        + '--doc-ink:#e2e8f0;--doc-ink-soft:#a5b4c8;--doc-ink-faint:#7486a0;--doc-line:#1e2a40;--doc-wash:#141c2e;'
        + '--doc-accent:var(--theme-a);--doc-accent-2:var(--theme-b);'
        + '--doc-shadow:0 1px 2px rgba(0,0,0,.4),0 24px 60px -24px rgba(56,189,248,.25)}');
    return rules.join('\n');
}
/**
 * Palette rules for the editor's paper, which follows the host's colours.
 * `:has()` lets the first `theme-*` token re-colour the whole sheet; mixing with
 * the host ink keeps the accent legible on both light and dark hosts.
 * @param scope - the paper element's selector.
 */
export function scopedThemeCss(scope) {
    const rules = Object.entries(DOC_THEMES).map(([name, [a, b]]) => `${scope}:has(.theme-${name}){--theme-a:color-mix(in srgb,${a} 84%,var(--doc-ink));--theme-b:color-mix(in srgb,${b} 84%,var(--doc-ink))}`);
    rules.push(`${scope}:has(.theme-ink){--doc-heading-font:${SERIF}}`);
    return rules.join('\n');
}
/** Declare one rule with every top-level selector in its list prefixed by the scope. */
function rule(scope, selectors, body) {
    if (!scope)
        return `${selectors}{${body}}`;
    const parts = [];
    let depth = 0;
    let start = 0;
    for (let i = 0; i < selectors.length; i++) {
        const ch = selectors[i];
        if (ch === '(' || ch === '[')
            depth++;
        else if (ch === ')' || ch === ']')
            depth--;
        else if (ch === ',' && depth === 0) {
            parts.push(selectors.slice(start, i).trim());
            start = i + 1;
        }
    }
    parts.push(selectors.slice(start).trim());
    return `${parts.map(part => `${scope}${part}`).join(',')}{${body}}`;
}
const tone = 'var(--tone,var(--doc-accent))';
const grad = 'linear-gradient(135deg,var(--doc-accent),var(--doc-accent-2))';
/**
 * The component sheet, every selector prefixed by `scope` (empty for the
 * standalone page, `".doc-paper .dp-body "` for the editor).
 *
 * Components read only `--doc-*` variables and `--tone`, so the host maps its
 * own tokens once and every component follows.
 */
export function componentCss(scope = '') {
    const r = (selectors, body) => rule(scope, selectors, body);
    const out = [];
    for (const [name, colour] of Object.entries(TONES))
        out.push(r(`.tone-${name}`, `--tone:${colour}`));
    out.push(
    // Hero banner — a cover for the document.
    r('.hero', `position:relative;overflow:hidden;margin:0 0 2.2em;padding:clamp(26px,5vw,50px) clamp(22px,4.6vw,46px);`
        + `border-radius:20px;color:#fff;isolation:isolate;`
        + `background:radial-gradient(120% 140% at 100% 0%,color-mix(in srgb,var(--doc-accent-2) 80%,transparent),transparent 58%),`
        + `radial-gradient(90% 120% at 0% 100%,color-mix(in srgb,var(--doc-accent) 80%,#000),transparent 70%),${grad};`
        + `box-shadow:0 22px 48px -26px color-mix(in srgb,var(--doc-accent) 75%,transparent)`), r('.hero::before', `content:"";position:absolute;z-index:-1;right:-70px;top:-90px;width:280px;height:280px;border-radius:50%;`
        + `background:radial-gradient(circle,rgba(255,255,255,.22),rgba(255,255,255,0) 70%)`), r('.hero::after', `content:"";position:absolute;z-index:-1;left:-40px;bottom:-110px;width:240px;height:240px;border-radius:50%;`
        + `border:36px solid rgba(255,255,255,.07)`), r('.hero :is(h1,h2,h3)', 'color:#fff;border:0;margin:.15em 0 .4em;padding:0;-webkit-text-fill-color:#fff;background:none'), r('.hero :is(h1,h2,h3)::before,.hero :is(h1,h2,h3)::after', 'display:none'), r('.hero h1', 'font-size:clamp(1.8rem,4vw,2.5rem);line-height:1.2'), r('.hero :is(p,li,.lead,.subtitle,.byline)', 'color:rgba(255,255,255,.9)'), r('.hero > :last-child', 'margin-bottom:0'), r('.hero :is(.eyebrow,.badge,.tag)', 'color:#fff;background:rgba(255,255,255,.16);border-color:rgba(255,255,255,.28)'), r('.hero a:not(.btn)', 'color:#fff;border-bottom-color:rgba(255,255,255,.5)'), r('.hero .btn', 'background:#fff;color:var(--doc-accent);-webkit-text-fill-color:var(--doc-accent)'), r('.hero.hero-soft', `color:var(--doc-ink);box-shadow:none;border:1px solid color-mix(in srgb,var(--doc-accent) 18%,var(--doc-line));`
        + `background:radial-gradient(110% 130% at 100% 0%,color-mix(in srgb,var(--doc-accent-2) 16%,transparent),transparent 60%),`
        + `linear-gradient(135deg,color-mix(in srgb,var(--doc-accent) 10%,var(--doc-paper)),var(--doc-paper))`), r('.hero.hero-soft :is(h1,h2,h3)', 'color:var(--doc-ink);-webkit-text-fill-color:var(--doc-ink)'), r('.hero.hero-soft :is(p,li,.lead,.subtitle,.byline)', 'color:var(--doc-ink-soft)'), r('.hero.hero-soft :is(.eyebrow,.badge,.tag)', `color:var(--doc-accent);background:var(--doc-accent-soft);border-color:color-mix(in srgb,var(--doc-accent) 25%,transparent)`), r('.hero.hero-soft::before', `background:radial-gradient(circle,color-mix(in srgb,var(--doc-accent) 14%,transparent),transparent 70%)`), r('.hero.hero-soft::after', `border-color:color-mix(in srgb,var(--doc-accent) 7%,transparent)`), 
    // Type helpers.
    r('.eyebrow', `display:inline-block;margin:0 0 .7em;padding:.22em .8em;border-radius:999px;font-size:.74em;font-weight:700;`
        + `letter-spacing:.14em;text-transform:uppercase;line-height:1.6;color:var(--doc-accent);background:var(--doc-accent-soft);`
        + `border:1px solid color-mix(in srgb,var(--doc-accent) 22%,transparent)`), r('.lead', 'font-size:1.16em;line-height:1.78;color:var(--doc-ink-soft)'), r('.subtitle', 'font-size:1.05em;color:var(--doc-ink-soft)'), r('.byline', 'display:flex;flex-wrap:wrap;align-items:center;gap:.4em 1.3em;font-size:.86em;color:var(--doc-ink-faint)'), r('.center', 'text-align:center'), r('.right', 'text-align:right'), r('.muted', 'color:var(--doc-ink-faint)'), r('.small', 'font-size:.86em'), r('.nowrap', 'white-space:nowrap'), r('.accent-text', 'color:var(--doc-accent)'), r('.gradient-text', `background:linear-gradient(90deg,var(--doc-accent),var(--doc-accent-2));-webkit-background-clip:text;`
        + `background-clip:text;color:transparent;-webkit-text-fill-color:transparent`), r('.columns-2', 'columns:2 260px;column-gap:2.2em'), r('.columns-2 > *', 'break-inside:avoid'), 
    // Callout.
    r('.callout', `position:relative;margin:1.5em 0;padding:1em 1.25em 1em 1.3em;border-radius:14px;`
        + `border:1px solid color-mix(in srgb,${tone} 26%,transparent);border-left:4px solid ${tone};`
        + `background:linear-gradient(135deg,color-mix(in srgb,${tone} 10%,var(--doc-paper)),color-mix(in srgb,${tone} 4%,var(--doc-paper)));`
        + 'color:var(--doc-ink)'), r('.callout > :first-child', 'margin-top:0'), r('.callout > :last-child', 'margin-bottom:0'), r('.callout-title', `display:block;margin:0 0 .35em;font-weight:700;color:${tone}`), 
    // Cards and grids.
    r('.grid-2,.grid-3,.grid-4', 'display:grid;gap:14px;margin:1.5em 0'), r('.grid-2', 'grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr))'), r('.grid-3', 'grid-template-columns:repeat(auto-fit,minmax(min(100%,180px),1fr))'), r('.grid-4', 'grid-template-columns:repeat(auto-fit,minmax(min(100%,140px),1fr))'), r(':is(.grid-2,.grid-3,.grid-4) > *', 'margin:0;min-width:0'), r('.card', `position:relative;margin:1.2em 0;padding:1.15em 1.3em;border-radius:16px;background:var(--doc-paper);`
        + 'border:1px solid var(--doc-line);box-shadow:0 1px 2px rgba(15,23,42,.04),0 14px 30px -22px rgba(15,23,42,.28)'), r('.card[class*="tone-"]', `border-top:3px solid ${tone}`), r('.card.card-accent', `border-color:color-mix(in srgb,${tone} 24%,var(--doc-line));`
        + `background:linear-gradient(160deg,color-mix(in srgb,${tone} 11%,var(--doc-paper)),var(--doc-paper) 70%)`), r('.card > :first-child', 'margin-top:0'), r('.card > :last-child', 'margin-bottom:0'), r('.card :is(h2,h3,h4)', 'margin:.1em 0 .45em;padding:0;border:0;font-size:1.06em'), r('.card :is(h2,h3,h4)::before', 'display:none'), r('.icon', `display:inline-grid;place-items:center;width:2.3em;height:2.3em;margin:0 0 .55em;border-radius:12px;font-size:1.15em;`
        + `line-height:1;background:color-mix(in srgb,${tone} 14%,transparent);color:${tone}`), 
    // Stats.
    r('.stats', 'display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,140px),1fr));gap:12px;margin:1.5em 0'), r('.stats > *', 'min-width:0;overflow-wrap:anywhere'), r('.stat', `margin:0;min-width:0;overflow-wrap:anywhere;padding:1em 1.15em;border-radius:16px;border:1px solid color-mix(in srgb,${tone} 22%,var(--doc-line));`
        + `background:linear-gradient(160deg,color-mix(in srgb,${tone} 12%,var(--doc-paper)),var(--doc-paper) 80%)`), r('.stat > *', 'margin:0'), r('.stat-value', `display:block;font-size:1.9em;font-weight:760;line-height:1.15;letter-spacing:-.025em;color:${tone};`
        + 'font-variant-numeric:tabular-nums;overflow-wrap:anywhere;word-break:break-word'), r('.stat-label', 'display:block;margin-top:.3em;font-size:.84em;color:var(--doc-ink-faint)'), r('.stat-delta', 'display:inline-block;margin-top:.45em;padding:.05em .55em;border-radius:999px;font-size:.76em;font-weight:680;'
        + `color:${tone};background:color-mix(in srgb,${tone} 12%,transparent)`), r('.up', 'color:#16a34a;--tone:#16a34a'), r('.down', 'color:#dc2626;--tone:#dc2626'), r('.stat-delta.up::before', 'content:"▲ ";font-size:.8em'), r('.stat-delta.down::before', 'content:"▼ ";font-size:.8em'), 
    // Badges.
    r('.badge,.tag', `display:inline-flex;align-items:center;gap:.3em;max-width:100%;padding:.08em .65em;margin:0 .15em;font-size:.78em;font-weight:650;`
        + `line-height:1.65;vertical-align:.08em;white-space:normal;word-break:break-word;color:${tone};background:color-mix(in srgb,${tone} 12%,transparent);`
        + `border:1px solid color-mix(in srgb,${tone} 26%,transparent)`), r('.badge', 'border-radius:999px'), r('.tag', 'border-radius:6px'), 
    // Lists.
    r('.timeline,.steps,.checklist,.crosslist', 'list-style:none;padding-left:0;margin:1.5em 0'), r(':is(.timeline,.steps,.checklist,.crosslist) > li::marker', 'content:none'), r('.timeline > li', 'position:relative;margin:0;padding:0 0 1.25em 2em'), r('.timeline > li::before', `content:"";position:absolute;left:.2em;top:.5em;width:.85em;height:.85em;box-sizing:border-box;border-radius:50%;`
        + `background:var(--doc-paper);border:3px solid ${tone};box-shadow:0 0 0 4px color-mix(in srgb,${tone} 14%,transparent)`), r('.timeline > li::after', `content:"";position:absolute;left:.58em;top:1.55em;bottom:.15em;width:2px;border-radius:2px;`
        + `background:linear-gradient(color-mix(in srgb,${tone} 45%,transparent),color-mix(in srgb,var(--doc-line) 80%,transparent))`), r('.timeline > li:last-child', 'padding-bottom:0'), r('.timeline > li:last-child::after', 'display:none'), r('.timeline time,.timeline > li > strong:first-child', `display:block;font-weight:700;color:${tone}`), r('.timeline time', 'font-size:.84em;letter-spacing:.02em'), r('.steps', 'counter-reset:doc-step'), r('.steps > li', 'position:relative;margin:0;padding:.15em 0 1.15em 2.9em;min-height:2.2em;counter-increment:doc-step'), r('.steps > li::before', `content:counter(doc-step);position:absolute;left:0;top:0;width:2.1em;height:2.1em;display:grid;place-items:center;`
        + `border-radius:50%;font-size:.88em;font-weight:750;color:#fff;background:${grad};`
        + 'box-shadow:0 6px 14px -6px color-mix(in srgb,var(--doc-accent) 70%,transparent)'), r('.steps > li::after', `content:"";position:absolute;left:.9em;top:2.05em;bottom:.2em;width:2px;`
        + `background:color-mix(in srgb,var(--doc-accent) 22%,var(--doc-line))`), r('.steps > li:last-child', 'padding-bottom:0'), r('.steps > li:last-child::after', 'display:none'), r('.checklist > li,.crosslist > li', 'position:relative;margin:.45em 0;padding-left:1.95em'), r('.checklist > li::before,.crosslist > li::before', 'position:absolute;left:0;top:.22em;width:1.35em;height:1.35em;display:grid;'
        + 'place-items:center;border-radius:50%;font-size:.8em;font-weight:800;line-height:1'), r('.checklist > li::before', 'content:"✓";color:#fff;background:#16a34a'), r('.crosslist > li::before', 'content:"✕";color:#fff;background:#dc2626'), r('.kv', 'display:grid;grid-template-columns:max-content minmax(0,1fr);gap:.55em 1.5em;margin:1.4em 0;padding:1em 1.2em;'
        + 'border:1px solid var(--doc-line);border-radius:14px;background:var(--doc-wash)'), r('.kv dt', 'margin:0;font-weight:650;color:var(--doc-ink-faint)'), r('.kv dd', 'margin:0;color:var(--doc-ink)'), 
    // Quotes and boxes.
    r('.pull-quote', `position:relative;margin:2em 0;padding:1.3em 1.6em 1.3em 3.4em;border:0;border-radius:18px;font-size:1.14em;`
        + `line-height:1.72;font-weight:520;color:var(--doc-ink);font-family:var(--doc-heading-font,inherit);`
        + `background:linear-gradient(135deg,color-mix(in srgb,var(--doc-accent) 10%,var(--doc-paper)),color-mix(in srgb,var(--doc-accent-2) 8%,var(--doc-paper)))`), r('.pull-quote::before', `content:"\\201C";position:absolute;left:.32em;top:.05em;font:700 3.6em/1 Georgia,serif;`
        + 'color:var(--doc-accent);opacity:.45'), r('.pull-quote > :last-child', 'margin-bottom:0'), r('.pull-quote :is(cite,footer)', 'display:block;margin-top:.7em;font-size:.78em;font-style:normal;font-weight:600;color:var(--doc-ink-faint)'), r('.pull-quote :is(cite,footer)::before', 'content:"— "'), r('.summary-box', `margin:1.6em 0;padding:1.1em 1.35em;border-radius:16px;background:var(--doc-wash);`
        + `border:1.5px dashed color-mix(in srgb,var(--doc-accent) 40%,var(--doc-line))`), r('.summary-box > :first-child', 'margin-top:0'), r('.summary-box > :last-child', 'margin-bottom:0'), r('.banner', `margin:1.6em 0;padding:.9em 1.25em;border-radius:14px;color:#fff;font-weight:600;`
        + `background:linear-gradient(100deg,${tone},color-mix(in srgb,${tone} 55%,var(--doc-accent-2)));`
        + `box-shadow:0 12px 26px -18px ${tone}`), r('.banner > *', 'margin:0;color:#fff'), r('.banner a', 'color:#fff;border-bottom-color:rgba(255,255,255,.6)'), r('.divider', 'display:flex;align-items:center;gap:1em;margin:2.6em 0;font-size:.8em;font-weight:700;letter-spacing:.16em;'
        + 'text-transform:uppercase;color:var(--doc-accent)'), r('.divider::before,.divider::after', 'content:"";flex:1;height:1px;'
        + 'background:linear-gradient(90deg,transparent,color-mix(in srgb,var(--doc-accent) 35%,var(--doc-line)),transparent)'), r('.num', `display:inline-grid;place-items:center;min-width:1.85em;height:1.85em;padding:0 .4em;margin-right:.5em;border-radius:10px;`
        + `font-size:.7em;font-weight:760;letter-spacing:0;color:#fff;-webkit-text-fill-color:#fff;background:${grad};vertical-align:.2em;`
        + 'box-shadow:0 6px 14px -8px color-mix(in srgb,var(--doc-accent) 80%,transparent)'), r('.frame', 'padding:10px;border-radius:18px;background:var(--doc-wash);border:1px solid var(--doc-line)'), r('.frame img', 'margin:0 auto;border:0'), r('.footnote', 'margin-top:2.4em;padding-top:.9em;border-top:1px solid var(--doc-line);font-size:.84em;color:var(--doc-ink-faint)'), 
    // Buttons (links styled as calls to action).
    r('a.btn,a.btn-outline,.btn,.btn-outline', 'display:inline-flex;align-items:center;gap:.4em;margin:.2em .3em .2em 0;padding:.55em 1.2em;'
        + 'border-radius:12px;font-weight:650;font-size:.94em;line-height:1.4;text-decoration:none'), r('a.btn,.btn', `color:#fff;-webkit-text-fill-color:#fff;border:0;background:${grad};`
        + 'box-shadow:0 10px 22px -12px color-mix(in srgb,var(--doc-accent) 85%,transparent)'), r('a.btn-outline,.btn-outline', 'color:var(--doc-accent);border:1.5px solid color-mix(in srgb,var(--doc-accent) 45%,transparent);background:transparent'), 
    // Bar chart.
    r('.bar-chart', 'display:flex;flex-direction:column;gap:.75em;margin:1.5em 0;padding:1.15em 1.3em;border-radius:16px;'
        + 'border:1px solid var(--doc-line);background:var(--doc-paper)'), r('.bar-chart > :is(h3,h4,p,strong)', 'margin:0 0 .2em'), r('.bar-item', 'display:grid;grid-template-columns:minmax(4.5em,9em) minmax(0,1fr) auto;align-items:center;gap:.85em;font-size:.92em'), r('.bar-label', 'color:var(--doc-ink-soft);overflow:hidden;text-overflow:ellipsis;white-space:nowrap'), r('.bar-track', 'display:block;height:.72em;border-radius:999px;overflow:hidden;background:color-mix(in srgb,var(--doc-ink) 8%,transparent)'), r('.bar-fill', `display:block;height:100%;border-radius:inherit;`
        + `background:linear-gradient(90deg,${tone},color-mix(in srgb,${tone} 45%,var(--doc-accent-2)))`), r('.bar-value', 'font-weight:680;font-variant-numeric:tabular-nums;color:var(--doc-ink)'), ...WIDTHS.map(w => r(`.${w}`, `width:${w.slice(2)}%`)), 
    // Table variants.
    r('table.table-striped tbody tr:nth-child(even):not([style*="background"]) td,table.table-striped tr:nth-child(even):not([style*="background"]) td', 'background:color-mix(in srgb,var(--doc-accent) 4.5%,var(--doc-paper))'), r('table.table-accent th', `background:${grad};color:#fff;border-color:transparent`), r('table.table-compact :is(th,td)', 'padding:.4em .7em'));
    return out.join('\n');
}
/**
 * How the model should use the vocabulary, written for the tool description.
 * Short on purpose: one line per component family plus the theme list.
 */
export const DOC_STYLE_GUIDE = [
    '【视觉与排版】支持内置设计组件、自定义 `<style>`、行内 `style`、自定义 `class`/`id` 以及内联 `<svg>` 图表与插画（禁用 `<script>`、`<iframe>`、事件属性与外部图片/CSS URL）：',
    `- 内置配色主题（加在封面或首个元素上）：${Object.keys(DOC_THEMES).map(t => `theme-${t}`).join(' ')}（也可在 <style> 中覆盖 --doc-accent / --doc-accent-2 或自定义专属配色）`,
    '- 封面：<header class="hero theme-ocean"><span class="eyebrow">分类</span><h1>标题</h1><p class="lead">导语</p><p class="byline">作者 · 日期</p></header>；浅色封面加 hero-soft',
    '- 提示框：<div class="callout tone-info"><strong class="callout-title">提示</strong><p>…</p></div>',
    '- 语义色（callout/card/stat/badge/banner/bar-fill/timeline）：tone-accent tone-info tone-success tone-warning tone-danger tone-neutral tone-purple',
    '- 卡片网格：<div class="grid-3"><div class="card tone-success"><div class="icon">🚀</div><h3>…</h3><p>…</p></div>…</div>；grid-2/grid-3/grid-4，card-accent 为渐变底卡片',
    '- 数据卡：<div class="stats"><div class="stat"><span class="stat-value">98%</span><span class="stat-label">满意度</span><span class="stat-delta up">12%</span></div>…</div>（下降用 down）',
    '- 列表：ol.steps 步骤编号、ul.timeline 时间线（li 内先放 <time>）、ul.checklist 打勾清单、ul.crosslist 打叉清单、dl.kv 键值表',
    '- 强调：blockquote.pull-quote 金句（内含 <cite>出处</cite>）、div.summary-box 摘要框、div.banner 彩色横幅、div.divider 分节标题、<span class="num">01</span> 章节编号、span.badge / span.tag 标签',
    '- 图表与图形：可用 <div class="bar-chart"> 条形图（w-5…w-100），也鼓励用内联 <svg> 绘制精致的数据图、流程图、架构图或装饰图标',
    '- 表格与按钮：table-striped 斑马纹、table-accent 彩色表头、table-compact 紧凑；a.btn / a.btn-outline',
    '- 文字与分栏：lead subtitle muted small center right accent-text gradient-text columns-2 footnote',
    '- 自由定制：需要杂志排版、仪表盘、海报、简历、提案书等更丰富视觉时，可直接编写 <style>（支持 Grid/Flex、渐变、毛玻璃、卡片阴影、深色主题等）与行内 style',
    '起草或重写整篇时，请主动设计美观、层次分明、色彩协调的 HTML 页面（搭配封面、卡片、数据指标、提示框、图表或自定义样式），避免单调的白底黑字纯段落。',
].join('\n');
//# sourceMappingURL=doc-theme.js.map