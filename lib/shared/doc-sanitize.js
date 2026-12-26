import { defaultTreeAdapter, parseFragment, serializeOuter } from 'parse5';
import { BLOCK_BYTES, DOC_BYTES, DOC_TOOL_NAME, docId, exact, fits, isDocId, isRevision, leaves, leafText, parseProposal, } from './doc.js';
import { cleanClass, componentCss, isCleanClass, isSafeCss, isSafeId, sanitizeCss, scopeBlockCss, standaloneThemeCss, themeOf, } from './doc-theme.js';
export { leaves, leafText };
const encoder = new TextEncoder();
/**
 * The XHTML namespace every element in a stored fragment belongs to.
 * parse5's `NS` enum is not re-exported from its root entry, so the value is
 * spelled here and given the parameter's own type.
 */
const NS = 'http://www.w3.org/1999/xhtml';
const SVG_NS = 'http://www.w3.org/2000/svg';
function check(condition, error = 'invalid') {
    if (!condition)
        throw Error(error);
}
function string(value) {
    check(typeof value === 'string' && !/[\0\p{Cs}]/u.test(value));
    check(fits(value, BLOCK_BYTES), 'too-large');
}
function safeHref(raw) {
    if (/[\u0000-\u0020\u007f]/.test(raw))
        return;
    if (/^#[\w-]{1,64}$/.test(raw))
        return raw;
    try {
        const url = new URL(raw);
        if (url.protocol === 'http:' || url.protocol === 'https:' || url.protocol === 'mailto:')
            return url.href;
    }
    catch { /* Invalid links are unwrapped during HTML import. */ }
}
const HEX_COLOR = /^#?[0-9a-fA-F]{6}$/;
const HIGHLIGHT_COLORS = new Set([
    'yellow', 'green', 'cyan', 'magenta', 'blue', 'red', 'darkBlue', 'darkCyan',
    'darkGreen', 'darkMagenta', 'darkRed', 'darkYellow', 'darkGray', 'lightGray', 'black', 'white',
]);
function same(a, b) {
    if (a.type !== b.type)
        return false;
    if (a.type === 'link' && b.type === 'link')
        return a.href === b.href && a.title === b.title;
    if (a.type === 'color' && b.type === 'color')
        return a.hex === b.hex;
    if (a.type === 'highlight' && b.type === 'highlight')
        return a.color === b.color;
    return true;
}
function append(runs, text, marks) {
    if (!text)
        return;
    const last = runs.at(-1);
    if (last && 'text' in last && last.marks.length === marks.length
        && marks.every(m => last.marks.some(other => same(m, other))))
        last.text += text;
    else
        runs.push({ text, marks });
}
function mark(value) {
    if (exact(value, ['type'])) {
        const { type } = value;
        check(type === 'strong' || type === 'em' || type === 'underline' || type === 'strike' || type === 'code');
        return { type };
    }
    if (exact(value, ['type', 'hex']) && value.type === 'color') {
        check(typeof value.hex === 'string' && HEX_COLOR.test(value.hex));
        const normalized = value.hex.startsWith('#') ? value.hex.slice(1).toUpperCase() : value.hex.toUpperCase();
        return { type: 'color', hex: normalized };
    }
    if (exact(value, ['type', 'color']) && value.type === 'highlight') {
        check(typeof value.color === 'string' && (HIGHLIGHT_COLORS.has(value.color) || HEX_COLOR.test(value.color)));
        return { type: 'highlight', color: value.color };
    }
    check(exact(value, ['type', 'href']) || exact(value, ['type', 'href', 'title']));
    check(value.type === 'link');
    string(value.href);
    const href = safeHref(value.href);
    check(href);
    if (!Object.hasOwn(value, 'title'))
        return { type: 'link', href };
    string(value.title);
    return { type: 'link', href, title: value.title };
}
/** Rebuild a detached body, never persist client-supplied block metadata. */
export function validateBody(value) {
    check(value && typeof value === 'object' && 'kind' in value);
    const ids = new Set();
    let nodes = 0;
    // Bound expansion before materializing HTML (one long link may cover many runs).
    let units = 0;
    function leaf(raw) {
        check((exact(raw, ['id', 'runs']) || exact(raw, ['id', 'runs', 'bg'])) && isDocId(raw.id) && !ids.has(raw.id) && Array.isArray(raw.runs));
        let bg;
        if (Object.hasOwn(raw, 'bg') && raw.bg !== undefined) {
            const rawBg = raw.bg;
            check(typeof rawBg === 'string' && HEX_COLOR.test(rawBg));
            bg = rawBg.startsWith('#') ? rawBg.slice(1).toUpperCase() : rawBg.toUpperCase();
        }
        ids.add(raw.id);
        nodes += raw.runs.length + 1;
        check(nodes <= 50000, 'too-large');
        const runs = [];
        for (const run of raw.runs) {
            if (exact(run, ['break']) && run.break === true)
                runs.push({ break: true });
            else {
                check(exact(run, ['text', 'marks']) && Array.isArray(run.marks) && run.marks.length <= 8);
                string(run.text);
                const marks = Array.from(run.marks, mark);
                check(new Set(marks.map(m => m.type)).size === marks.length);
                const previous = runs.length;
                append(runs, run.text, marks);
                units += run.text.length;
                if (runs.length > previous) {
                    for (const m of marks)
                        if (m.type === 'link')
                            units += m.href.length + (m.title?.length ?? 0);
                }
                check(units <= BLOCK_BYTES, 'too-large');
            }
        }
        return bg !== undefined ? { id: raw.id, runs, bg } : { id: raw.id, runs };
    }
    function fields(...names) {
        const keys = ['kind', ...names];
        check(exact(value, keys) || exact(value, [...keys, 'id', 'revision', 'author', 'updatedAt']));
        return value;
    }
    const { kind } = value;
    let body;
    switch (kind) {
        case 'paragraph':
        case 'quote':
        case 'code':
            body = { kind, leaf: leaf(fields('leaf').leaf) };
            break;
        case 'heading': {
            const { level, leaf: raw } = fields('level', 'leaf');
            check(level === 1 || level === 2 || level === 3 || level === 4 || level === 5 || level === 6);
            body = { kind, level, leaf: leaf(raw) };
            break;
        }
        case 'list': {
            const { ordered, items } = fields('ordered', 'items');
            check(typeof ordered === 'boolean' && Array.isArray(items) && items.length);
            body = { kind, ordered, items: Array.from(items, leaf) };
            break;
        }
        case 'table': {
            const { headers, rows } = fields('headers', 'rows');
            check(typeof headers === 'boolean' && Array.isArray(rows) && rows.length);
            const width = rows[0]?.length;
            body = { kind, headers, rows: Array.from(rows, row => {
                    check(Array.isArray(row) && width && row.length === width);
                    return Array.from(row, leaf);
                }) };
            break;
        }
        case 'image': {
            const { assetId, alt, caption } = fields('assetId', 'alt', 'caption');
            check(isDocId(assetId));
            string(alt);
            body = { kind, assetId, alt, caption: leaf(caption) };
            break;
        }
        case 'html': {
            const { html: raw } = fields('html');
            // A stored fragment is re-validated on every read, so a hand-edited file
            // cannot smuggle markup past the whitelist the writer never saw.
            check(typeof raw === 'string');
            checkFragment(raw);
            body = { kind, html: raw };
            break;
        }
        case 'hr':
            fields();
            body = { kind };
            break;
        case 'opaque': {
            const { ooxmlKind, summary } = fields('ooxmlKind', 'summary');
            check(ooxmlKind === 'chart' || ooxmlKind === 'math' || ooxmlKind === 'smartart'
                || ooxmlKind === 'drawing' || ooxmlKind === 'sdt' || ooxmlKind === 'other');
            string(summary);
            body = { kind, ooxmlKind, summary };
            break;
        }
        case 'slide': {
            const allowedKeys = new Set(['kind', 'slideId', 'index', 'layout', 'bg', 'notes', 'ratio', 'boxes', 'id', 'revision', 'author', 'updatedAt']);
            for (const k of Object.keys(value))
                check(allowedKeys.has(k));
            const { slideId, index, layout, bg, notes, ratio, boxes } = value;
            check(isDocId(slideId) && isRevision(index));
            let cleanLayout;
            if (layout !== undefined) {
                check(typeof layout === 'string' && fits(layout, 128));
                cleanLayout = layout;
            }
            let cleanBg;
            if (bg !== undefined) {
                check(typeof bg === 'string' && HEX_COLOR.test(bg));
                cleanBg = bg.startsWith('#') ? bg.slice(1).toUpperCase() : bg.toUpperCase();
            }
            let cleanNotes;
            if (notes !== undefined) {
                check(typeof notes === 'string' && fits(notes, 8192) && !/[\0\p{Cs}]/u.test(notes));
                cleanNotes = notes;
            }
            let cleanRatio;
            if (ratio !== undefined) {
                check(typeof ratio === 'number' && Number.isFinite(ratio) && ratio >= 0.5 && ratio <= 4);
                cleanRatio = ratio;
            }
            let cleanBoxes;
            if (boxes !== undefined) {
                check(Array.isArray(boxes) && boxes.length <= 120);
                const allowedBoxKeys = new Set(['id', 'x', 'y', 'w', 'h', 'fill', 'border', 'rounded', 'valign', 'blockIds', 'paraMeta']);
                const allowedMetaKeys = new Set(['align', 'bullet', 'fontPt']);
                cleanBoxes = boxes.map(rawBox => {
                    check(rawBox !== null && typeof rawBox === 'object' && !Array.isArray(rawBox));
                    const b = rawBox;
                    for (const k of Object.keys(b))
                        check(allowedBoxKeys.has(k));
                    check(isDocId(b.id));
                    check(typeof b.x === 'number' && Number.isFinite(b.x) && b.x >= -50 && b.x <= 150);
                    check(typeof b.y === 'number' && Number.isFinite(b.y) && b.y >= -50 && b.y <= 150);
                    check(typeof b.w === 'number' && Number.isFinite(b.w) && b.w >= 0 && b.w <= 150);
                    check(typeof b.h === 'number' && Number.isFinite(b.h) && b.h >= 0 && b.h <= 150);
                    check(Array.isArray(b.blockIds) && b.blockIds.length <= 200 && b.blockIds.every(isDocId));
                    const out = {
                        id: b.id,
                        x: b.x,
                        y: b.y,
                        w: b.w,
                        h: b.h,
                        blockIds: [...b.blockIds],
                    };
                    if (b.fill !== undefined) {
                        check(typeof b.fill === 'string' && HEX_COLOR.test(b.fill));
                        out.fill = b.fill.startsWith('#') ? b.fill.slice(1).toUpperCase() : b.fill.toUpperCase();
                    }
                    if (b.border !== undefined) {
                        check(typeof b.border === 'string' && HEX_COLOR.test(b.border));
                        out.border = b.border.startsWith('#') ? b.border.slice(1).toUpperCase() : b.border.toUpperCase();
                    }
                    if (b.rounded !== undefined) {
                        check(typeof b.rounded === 'boolean');
                        out.rounded = b.rounded;
                    }
                    if (b.valign !== undefined) {
                        check(b.valign === 't' || b.valign === 'ctr' || b.valign === 'b');
                        out.valign = b.valign;
                    }
                    if (b.paraMeta !== undefined) {
                        check(Array.isArray(b.paraMeta) && b.paraMeta.length <= 200);
                        out.paraMeta = b.paraMeta.map(rawMeta => {
                            check(rawMeta !== null && typeof rawMeta === 'object' && !Array.isArray(rawMeta));
                            const m = rawMeta;
                            for (const k of Object.keys(m))
                                check(allowedMetaKeys.has(k));
                            const meta = {};
                            if (m.align !== undefined) {
                                check(m.align === 'l' || m.align === 'ctr' || m.align === 'r' || m.align === 'just');
                                meta.align = m.align;
                            }
                            if (m.bullet !== undefined) {
                                check(typeof m.bullet === 'boolean');
                                meta.bullet = m.bullet;
                            }
                            if (m.fontPt !== undefined) {
                                check(typeof m.fontPt === 'number' && Number.isFinite(m.fontPt) && m.fontPt >= 4 && m.fontPt <= 240);
                                meta.fontPt = m.fontPt;
                            }
                            return meta;
                        });
                    }
                    return out;
                });
            }
            body = {
                kind: 'slide',
                slideId,
                index,
                ...(cleanLayout !== undefined ? { layout: cleanLayout } : {}),
                ...(cleanBg !== undefined ? { bg: cleanBg } : {}),
                ...(cleanNotes !== undefined ? { notes: cleanNotes } : {}),
                ...(cleanRatio !== undefined ? { ratio: cleanRatio } : {}),
                ...(cleanBoxes !== undefined ? { boxes: cleanBoxes } : {}),
            };
            break;
        }
        default: throw Error('invalid');
    }
    check(fits(canonical(body), BLOCK_BYTES), 'too-large');
    return body;
}
function escape(text) {
    return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
}
/** Undo the entities a serializer writes, so outline text is escaped exactly once. */
function decode(text) {
    return text.replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&quot;', '"')
        .replaceAll('&nbsp;', '\u00a0').replaceAll('&amp;', '&');
}
const tags = { strong: 'strong', em: 'em', underline: 'u', strike: 's', code: 'code' };
function inline(leaf) {
    return leaf.runs.map(run => {
        if ('break' in run)
            return '<br>';
        return run.marks.reduceRight((text, m) => {
            if (m.type === 'link') {
                const title = m.title === undefined ? '' : ` title="${escape(m.title)}"`;
                return `<a href="${escape(m.href)}"${title} rel="noopener noreferrer">${text}</a>`;
            }
            if (m.type === 'color') {
                return `<span style="color:#${escape(m.hex)}">${text}</span>`;
            }
            if (m.type === 'highlight') {
                const bg = HEX_COLOR.test(m.color) ? (m.color.startsWith('#') ? m.color : `#${m.color}`) : m.color;
                return `<mark style="background:${escape(bg)};padding:0 2px;border-radius:3px">${text}</mark>`;
            }
            return `<${tags[m.type]}>${text}</${tags[m.type]}>`;
        }, escape(run.text));
    }).join('');
}
export const ASSET_SRC_PATTERN = /^asset:([a-f0-9]{64})$/i;
/** Collect every managed image `assetId` referenced by `image` blocks or `asset:<sha256>` inside `html` blocks. */
export function extractManagedAssets(blocks) {
    const seen = new Set();
    for (const body of blocks) {
        if (body.kind === 'image') {
            seen.add(body.assetId);
        }
        else if (body.kind === 'html') {
            for (const m of body.html.matchAll(/\bsrc="asset:([a-f0-9]{64})"/gi)) {
                if (m[1])
                    seen.add(m[1].toLowerCase());
            }
        }
    }
    return [...seen];
}
function resolveHtmlAssets(html, assetUrl, annotate) {
    if (!assetUrl)
        return html;
    return html.replace(/<img\b([^>]*?)\bsrc="asset:([a-f0-9]{64})"([^>]*)>/gi, (full, before, id, after) => {
        const resolved = assetUrl(id.toLowerCase());
        if (!resolved || !/^(?:data:image\/(?:png|jpeg|webp);base64,|blob:)/i.test(resolved))
            return full;
        const dataAttr = annotate && !/\bdata-asset=/.test(before + after) ? ` data-asset="${escape(id.toLowerCase())}"` : '';
        return `<img${before}src="${escape(resolved)}"${dataAttr}${after}>`;
    });
}
function figure(body, src) {
    return `<figure><img src="${escape(src)}" alt="${escape(body.alt)}"><figcaption>${inline(body.caption)}</figcaption></figure>`;
}
function canonical(body) {
    // Account for both alt and caption even when no image bytes are being exported.
    return body.kind === 'image' ? figure(body, '') : serialize(body);
}
function bgAttr(leaf) {
    return leaf.bg ? ` style="background:#${escape(leaf.bg)}"` : '';
}
function serialize(body, assetUrl) {
    switch (body.kind) {
        case 'hr': return '<hr>';
        case 'html': return body.html;
        case 'paragraph': return `<p${bgAttr(body.leaf)}>${inline(body.leaf)}</p>`;
        case 'heading': return `<h${body.level}${bgAttr(body.leaf)}>${inline(body.leaf)}</h${body.level}>`;
        case 'quote': return `<blockquote${bgAttr(body.leaf)}>${inline(body.leaf)}</blockquote>`;
        case 'code': return `<pre><code>${inline(body.leaf)}</code></pre>`;
        case 'list': {
            const tag = body.ordered ? 'ol' : 'ul';
            return `<${tag}>${body.items.map(item => `<li${bgAttr(item)}>${inline(item)}</li>`).join('')}</${tag}>`;
        }
        case 'table':
            return '<table>' + body.rows.map((row, i) => {
                const tag = body.headers && !i ? 'th' : 'td';
                return `<tr>${row.map(cell => `<${tag}${bgAttr(cell)}>${inline(cell)}</${tag}>`).join('')}</tr>`;
            }).join('') + '</table>';
        case 'image': {
            const src = assetUrl?.(body.assetId);
            if (!src || !/^(?:data:image\/(?:png|jpeg|webp);base64,|blob:)/i.test(src)) {
                return `<p>${inline(body.caption) || escape(body.alt)}</p>`;
            }
            return figure(body, src);
        }
        case 'opaque': {
            const labels = {
                chart: '原生图表 (Chart)',
                math: '数学公式 (OMML)',
                smartart: 'SmartArt 图形',
                drawing: '浮动图形',
                sdt: '内容控件',
                other: '原生 OOXML 对象',
            };
            const label = labels[body.ooxmlKind] ?? '原生 OOXML 对象';
            return `<div class="doc-opaque" data-ooxml-kind="${escape(body.ooxmlKind)}"><span class="doc-opaque-tag">${escape(label)}</span><span class="doc-opaque-summary">${escape(body.summary || '只读保护 · 导出 .docx 原样保留')}</span></div>`;
        }
        case 'slide': {
            const layoutTag = body.layout ? `<span class="doc-slide-layout">${escape(body.layout)}</span>` : '';
            const swatch = body.bg ? `<span class="doc-slide-swatch" style="background:#${escape(body.bg)}" title="背景 #${escape(body.bg)}"></span>` : '';
            const notes = body.notes ? `<details class="doc-slide-notes"><summary>演讲者备注</summary><p>${escape(body.notes)}</p></details>` : '';
            return `<div class="doc-slide-header" data-slide-id="${escape(body.slideId)}" data-slide-index="${body.index}"><div class="doc-slide-bar"><span class="doc-slide-num">Slide ${body.index}</span>${layoutTag}${swatch}</div>${notes}</div>`;
        }
    }
}
export function renderBody(body, assetUrl) {
    return serialize(validateBody(body), assetUrl);
}
/**
 * The standalone page, styled for reading.
 *
 * A soft tinted studio backdrop, an elevated paper sheet with an accent ribbon,
 * editorial headings with accent markers, colourful tables, callouts and code
 * blocks — plus the design components from `doc-theme.ts` that a document can
 * opt into by class. The palette follows the document's `theme-*` token through
 * `data-doc-style`. Pure HTML + CSS (no scripts) so it renders identically in a
 * sandboxed iframe and in "Open in browser".
 */
const css = `
:root{
  color-scheme:light;
  --theme-a:#2563eb;--theme-b:#7c3aed;
  --doc-canvas:#f3f5fb;--doc-paper:#ffffff;
  --doc-ink:#141a26;--doc-ink-soft:#44506a;--doc-ink-faint:#66728a;
  --doc-line:#e3e8f1;--doc-wash:#f7f9fc;
  --doc-accent:var(--theme-a);--doc-accent-2:var(--theme-b);
  --doc-accent-soft:color-mix(in srgb,var(--doc-accent) 9%,transparent);
  --doc-heading-font:inherit;
  --doc-shadow:0 1px 2px rgba(15,23,42,.04),0 24px 60px -28px rgba(15,23,42,.22);
}
:root[data-doc-theme="dark"]{
  color-scheme:dark;
  --doc-canvas:#0b0e15;--doc-paper:#141924;
  --doc-ink:#e6e9ef;--doc-ink-soft:#a3adbd;--doc-ink-faint:#768195;
  --doc-line:#252c3a;--doc-wash:#1a2030;
  --doc-accent:color-mix(in srgb,var(--theme-a) 66%,#fff);--doc-accent-2:color-mix(in srgb,var(--theme-b) 66%,#fff);
  --doc-accent-soft:color-mix(in srgb,var(--doc-accent) 13%,transparent);
  --doc-shadow:0 1px 2px rgba(0,0,0,.35),0 26px 60px -26px rgba(0,0,0,.7);
}
@media (prefers-color-scheme:dark){
  :root:not([data-doc-theme]){
    color-scheme:dark;
    --doc-canvas:#0b0e15;--doc-paper:#141924;
    --doc-ink:#e6e9ef;--doc-ink-soft:#a3adbd;--doc-ink-faint:#768195;
    --doc-line:#252c3a;--doc-wash:#1a2030;
    --doc-accent:color-mix(in srgb,var(--theme-a) 66%,#fff);--doc-accent-2:color-mix(in srgb,var(--theme-b) 66%,#fff);
    --doc-accent-soft:color-mix(in srgb,var(--doc-accent) 13%,transparent);
    --doc-shadow:0 1px 2px rgba(0,0,0,.35),0 26px 60px -26px rgba(0,0,0,.7);
  }
}
${standaloneThemeCss()}
*{box-sizing:border-box}
html{background:var(--doc-canvas);scroll-behavior:smooth}
body{
  margin:0;min-height:100vh;color:var(--doc-ink);overflow-wrap:anywhere;
  background:
    radial-gradient(60% 420px at 12% -80px,color-mix(in srgb,var(--doc-accent) 14%,transparent),transparent 72%),
    radial-gradient(55% 380px at 92% -40px,color-mix(in srgb,var(--doc-accent-2) 12%,transparent),transparent 72%),
    var(--doc-canvas);
  font:16px/1.85 -apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Hiragino Sans GB","Microsoft YaHei","Noto Sans SC",sans-serif;
  -webkit-font-smoothing:antialiased;
}
.doc-shell{
  max-width:1160px;margin:0 auto;
  padding:clamp(16px,3.6vw,48px) clamp(12px,3vw,32px) 72px;
}
.doc-toc{display:none}
.doc-sheet{
  position:relative;max-width:min(920px,100%);width:100%;margin:0 auto;
  background:linear-gradient(90deg,var(--doc-accent),var(--doc-accent-2)) top/100% 4px no-repeat,var(--doc-paper);
  border:1px solid var(--doc-line);border-radius:20px;
  padding:clamp(26px,5vw,56px) clamp(20px,5.6vw,62px);
  box-shadow:var(--doc-shadow);
}
.doc-meta{
  display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;
  padding-bottom:14px;margin-bottom:26px;border-bottom:1px dashed var(--doc-line);
  font-size:12.5px;color:var(--doc-ink-faint);
}
.doc-badge{
  display:inline-flex;align-items:center;gap:6px;padding:3px 10px;border-radius:999px;
  background:linear-gradient(135deg,color-mix(in srgb,var(--doc-accent) 14%,transparent),color-mix(in srgb,var(--doc-accent-2) 12%,transparent));
  color:var(--doc-accent);
  font:650 10.5px/1.5 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;letter-spacing:.08em;
}
.doc-badge::before{content:"";width:6px;height:6px;border-radius:50%;background:linear-gradient(135deg,var(--doc-accent),var(--doc-accent-2))}
.doc-toc-inline{
  margin:0 0 26px;padding:10px 14px;border:1px solid var(--doc-line);border-radius:12px;
  background:var(--doc-wash);font-size:13.5px;
}
.doc-toc-inline summary{cursor:pointer;font-weight:650;color:var(--doc-ink-soft);user-select:none}
.doc-toc-links{display:flex;flex-direction:column;gap:4px;margin-top:10px;padding-top:8px;border-top:1px solid var(--doc-line)}
.doc-toc a,.doc-toc-links a{
  display:block;padding:5px 10px;border-radius:8px;border-bottom:0;border-left:2px solid transparent;
  color:var(--doc-ink-soft);text-decoration:none;font-size:13px;line-height:1.45;
  overflow:hidden;text-overflow:ellipsis;white-space:nowrap;
}
.doc-toc a:hover,.doc-toc-links a:hover{color:var(--doc-accent);background:var(--doc-accent-soft);border-left-color:var(--doc-accent)}
.doc-toc a[data-lv="2"],.doc-toc-links a[data-lv="2"]{padding-left:16px}
.doc-toc a[data-lv="3"],.doc-toc-links a[data-lv="3"]{padding-left:28px;font-size:12.5px;color:var(--doc-ink-faint)}
@media (min-width:1100px){
  .doc-shell[data-toc="true"]{
    display:grid;grid-template-columns:232px minmax(0,1fr);
    gap:clamp(22px,3vw,42px);align-items:start;
  }
  .doc-toc{
    display:flex;flex-direction:column;gap:2px;position:sticky;top:28px;
    max-height:calc(100vh - 56px);overflow-y:auto;padding:14px 10px;
    border-radius:16px;background:color-mix(in srgb,var(--doc-paper) 78%,transparent);
    border:1px solid var(--doc-line);backdrop-filter:blur(10px);
    box-shadow:0 12px 30px -24px rgba(15,23,42,.3);
  }
  .doc-toc-label{
    padding:0 10px 8px;margin-bottom:4px;border-bottom:1px solid var(--doc-line);
    font-size:11px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:var(--doc-accent);
  }
  .doc-toc-inline{display:none}
  .doc-shell[data-toc="true"] .doc-sheet{margin:0}
}
.doc-content{min-width:0;overflow-wrap:break-word;overflow-x:auto}
.doc-opaque{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:14px 0;padding:12px 14px;border:1px dashed #9cb7d4;border-radius:10px;background:#f5f8fb;color:#3a526b;font-size:13px;user-select:none}
.doc-opaque-tag{display:inline-flex;align-items:center;padding:2px 8px;border-radius:999px;background:#e8f1fb;color:#185abd;font-size:11.5px;font-weight:650}
.doc-opaque-summary{flex:1;min-width:140px}
:root[data-doc-format="markdown"] .doc-badge{background:#ecfdf5;color:#047857}
:root[data-doc-format="markdown"] .doc-badge::before{background:#047857}
:root[data-doc-format="docx"] .doc-sheet{max-width:794px;border-radius:6px;background:linear-gradient(90deg,#185abd,#2b7cd3) top/100% 4px no-repeat,var(--doc-paper)}
:root[data-doc-format="docx"] .doc-badge{background:#e8f1fb;color:#185abd}
:root[data-doc-format="docx"] .doc-badge::before{background:#185abd}
:root[data-doc-format="pptx"] .doc-shell{max-width:1280px}
:root[data-doc-format="pptx"] .doc-sheet{max-width:1020px;border:0;border-radius:0;padding:0;background:transparent;box-shadow:none}
:root[data-doc-format="pptx"] .doc-meta{margin:0 0 18px;padding:10px 16px;border:1px solid var(--doc-line);border-radius:12px;background:var(--doc-paper);box-shadow:0 1px 2px rgba(15,23,42,.04)}
:root[data-doc-format="pptx"] .doc-badge{background:#fbece8;color:#d24726}
:root[data-doc-format="pptx"] .doc-badge::before{background:#d24726}
:root[data-doc-format="pptx"] .doc-content{display:flex;flex-direction:column;gap:28px;overflow:visible}
.doc-slide-card{display:flex;flex-direction:column;gap:8px;content-visibility:auto;contain-intrinsic-size:auto 540px}
.doc-slide-header{margin:0;padding:2px 4px;border:0;background:transparent;user-select:none}
.doc-slide-bar{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.doc-slide-num{display:inline-flex;align-items:center;padding:2px 9px;border-radius:999px;background:#fbece8;border:1px solid #f0d6cf;font:700 11.5px/1.4 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;color:#d24726;letter-spacing:.04em}
.doc-slide-layout{padding:2px 9px;border-radius:999px;background:var(--doc-paper);border:1px solid var(--doc-line);color:var(--doc-ink-soft);font-size:11.5px;font-weight:600}
.doc-slide-swatch{width:14px;height:14px;border-radius:4px;border:1px solid rgba(15,23,42,.18);display:inline-block}
.doc-slide-stage{position:relative;width:100%;aspect-ratio:var(--slide-ratio,16/9);container-type:inline-size;background:var(--slide-bg,#ffffff);border-radius:10px;border:1px solid rgba(15,23,42,.12);box-shadow:0 2px 6px rgba(15,23,42,.08),0 20px 44px -22px rgba(15,23,42,.32);overflow:hidden;color:var(--slide-ink,#1f2933)}
.doc-slide-stage[data-tone="light"],.doc-slide-box[data-tone="light"]{--slide-ink:#1f2933;--slide-ink-soft:#52606d;--slide-border:#d9e2ec;--slide-accent:#d24726;color:#1f2933}
.doc-slide-stage[data-tone="dark"],.doc-slide-box[data-tone="dark"]{--slide-ink:#f8fafc;--slide-ink-soft:#cbd5e1;--slide-border:#334155;--slide-accent:#38bdf8;color:#f8fafc}
.doc-slide-box{position:absolute;display:flex;flex-direction:column;box-sizing:border-box;padding:.2cqw .45cqw;gap:.18cqw;max-width:100%;overflow-y:auto;overflow-x:hidden;scrollbar-width:thin}
.doc-slide-box.doc-slide-box-card{padding:1.2cqw 1.5cqw}
.doc-slide-box.doc-slide-box-round{border-radius:1.1cqw}
.doc-slide-box.doc-slide-deco{padding:0;pointer-events:none;overflow:hidden}
.doc-slide-box.doc-slide-box-media{padding:0;overflow:hidden}
.doc-slide-box.doc-slide-box-table{padding:0;overflow:auto}
.doc-slide-box.doc-slide-box-table>table{height:100%}
.doc-slide-box.doc-slide-box-media>figure{margin:0;width:100%;height:100%;min-width:0;min-height:0;overflow:hidden;display:flex;flex-direction:column}
.doc-slide-box.doc-slide-box-media>figure img{width:100%;height:100%;min-width:0;min-height:0;max-width:100%;max-height:100%;object-fit:contain;margin:0;border:0;border-radius:.6cqw;box-shadow:none}
.doc-slide-box.doc-slide-box-media>figure figcaption:empty{display:none}
.doc-slide-stage h1,.doc-slide-stage h2,.doc-slide-stage h3,.doc-slide-stage h4,.doc-slide-stage h5,.doc-slide-stage h6,.doc-slide-stage p,.doc-slide-stage blockquote,.doc-slide-stage pre{margin:0;color:inherit;line-height:1.22}
.doc-slide-stage h1,.doc-slide-stage h2{font-weight:700;line-height:1.18;letter-spacing:-.015em}
.doc-slide-stage h1::after,.doc-slide-stage h2::before{content:none;display:none}
.doc-slide-box>h1,.doc-slide-box>h2,.doc-slide-box>h3,.doc-slide-box>h4,.doc-slide-box>h5,.doc-slide-box>h6,.doc-slide-box>p,.doc-slide-box>blockquote,.doc-slide-box>pre{font-size:clamp(6px,calc(var(--pt,16)*0.10417cqw),calc(var(--pt,16)*1.333px))}
.doc-slide-stage [data-bullet="true"]{padding-left:1.3em;position:relative}
.doc-slide-stage [data-bullet="true"]::before{content:"•";position:absolute;left:.35em;color:var(--slide-accent);font-weight:700}
.doc-slide-stage table{width:100%;margin:0;border-collapse:collapse;border-spacing:0;border-radius:.55cqw;overflow:hidden;font-size:clamp(9px,1.25cqw,15px);line-height:1.4;border:1px solid var(--slide-border);box-shadow:none}
.doc-slide-stage th,.doc-slide-stage td{padding:.6cqw .95cqw;border-bottom:1px solid var(--slide-border);color:inherit;vertical-align:middle}
.doc-slide-stage tr:last-child td{border-bottom:0}
.doc-slide-stage[data-tone="dark"] th:not([style*="background"]){background:#1e3a5f;color:#f8fafc}
.doc-slide-stage[data-tone="dark"] tr:hover td{background:rgba(255,255,255,.04)}
.doc-slide-stage .doc-opaque{margin:0;padding:1cqw 1.3cqw;font-size:clamp(10px,1.3cqw,14px);height:100%;align-content:center}
.doc-slide-flow{position:relative;z-index:1;width:100%;height:100%;padding:6% 6.5%;display:flex;flex-direction:column;gap:1.4cqw;overflow:auto}
.doc-slide-flow[data-slide-cover="true"]{justify-content:center}
.doc-slide-flow>h1{font-size:clamp(18px,3.6cqw,44px)}
.doc-slide-flow>h2{font-size:clamp(14px,2.3cqw,28px);color:var(--slide-ink-soft)}
.doc-slide-flow>p{font-size:clamp(11px,1.6cqw,19px)}
.doc-slide-notes{margin:0;padding:7px 12px;border-radius:8px;background:var(--doc-paper);border:1px solid var(--doc-line);font-size:12.5px;color:var(--doc-ink-soft)}
.doc-slide-notes>summary{cursor:pointer;font-weight:600;color:var(--doc-ink-soft);user-select:none}
.doc-slide-notes>p{margin:6px 0 0;white-space:pre-wrap}
.doc-content>*{max-width:100%}
:root:not([data-doc-format="pptx"]) .doc-content>*{content-visibility:auto;contain-intrinsic-size:auto 80px}
.doc-content>:first-child{margin-top:0}
.doc-anchor{display:block;height:0;scroll-margin-top:24px}
.doc-doc-title{margin-top:0}
:where(p){margin:0 0 1.1em}
:where(h1,h2,h3,h4,h5,h6){
  color:var(--doc-ink);font-weight:700;line-height:1.34;letter-spacing:-.016em;
  margin:2em 0 .7em;scroll-margin-top:24px;font-family:var(--doc-heading-font);
}
:where(h1){font-size:clamp(1.8rem,3.4vw,2.35rem);margin-top:0;letter-spacing:-.026em;line-height:1.22}
:where(.doc-content>h1:not([class]):not([style]):not(:has(.num)))::after{
  content:"";display:block;width:56px;height:4px;margin-top:.45em;border-radius:4px;
  background:linear-gradient(90deg,var(--doc-accent),var(--doc-accent-2));
}
:where(h2){font-size:1.42rem;margin-top:2.4em}
:where(.doc-content>h2:not([class]):not([style]):not(:has(.num))){padding-left:.75em;position:relative}
:where(.doc-content>h2:not([class]):not([style]):not(:has(.num)))::before{
  content:"";position:absolute;left:0;top:.2em;bottom:.2em;width:5px;border-radius:5px;
  background:linear-gradient(180deg,var(--doc-accent),var(--doc-accent-2));
}
:where(h3){font-size:1.16rem;margin-top:1.8em;color:color-mix(in srgb,var(--doc-accent) 30%,var(--doc-ink))}
:where(h4){font-size:1.02rem}
:where(h5,h6){font-size:.95rem;color:var(--doc-ink-soft)}
:where(ul,ol){margin:0 0 1.15em;padding-left:1.5em}
:where(li){margin:.4em 0}
:where(ul>li)::marker{color:var(--doc-accent)}
:where(ol>li)::marker{color:var(--doc-accent);font-weight:700;font-variant-numeric:tabular-nums}
:where(blockquote){
  position:relative;margin:1.6em 0;padding:1em 1.3em 1em 1.4em;
  border-left:4px solid var(--doc-accent);border-radius:0 14px 14px 0;
  background:linear-gradient(135deg,var(--doc-accent-soft),color-mix(in srgb,var(--doc-accent-2) 5%,transparent));
  color:var(--doc-ink-soft);
}
:where(blockquote)>:last-child{margin-bottom:0}
:where(a){color:var(--doc-accent);text-decoration:none;border-bottom:1px solid color-mix(in srgb,var(--doc-accent) 35%,transparent)}
:where(a):hover{border-bottom-color:var(--doc-accent)}
:where(strong){font-weight:700}
:where(mark){
  color:inherit;padding:.02em .22em;border-radius:4px;
  background:linear-gradient(180deg,transparent 40%,color-mix(in srgb,var(--doc-accent-2) 26%,transparent) 40%);
}
:where(code){
  padding:.14em .42em;border-radius:6px;color:color-mix(in srgb,var(--doc-accent) 70%,var(--doc-ink));
  background:var(--doc-accent-soft);border:1px solid color-mix(in srgb,var(--doc-accent) 16%,transparent);
  font:.86em/1.55 ui-monospace,SFMono-Regular,"SF Mono",Menlo,Consolas,monospace;overflow-wrap:anywhere;
}
:where(pre){
  position:relative;margin:1.5em 0;padding:1.1rem 1.25rem;max-width:100%;overflow-x:auto;border-radius:14px;
  color:#e2e8f0;background:#0f172a;border:1px solid #1e293b;
  box-shadow:inset 0 1px 0 rgba(255,255,255,.04),0 14px 30px -22px rgba(15,23,42,.6);
  font:13.5px/1.7 ui-monospace,SFMono-Regular,"SF Mono",Menlo,Consolas,monospace;
  white-space:pre-wrap;word-break:break-word;
}
:where(pre code){padding:0;background:none;border:0;font:inherit;color:inherit}
:where(kbd){
  display:inline-block;padding:.05em .45em;border-radius:6px;border:1px solid var(--doc-line);border-bottom-width:2px;
  background:var(--doc-wash);font:.82em/1.5 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;
}
:where(table){
  width:100%;max-width:100%;margin:1.6em 0;border-collapse:separate;border-spacing:0;font-size:.93em;
  border:1px solid var(--doc-line);border-radius:14px;overflow:hidden;
  box-shadow:0 1px 2px rgba(15,23,42,.03),0 10px 24px -20px rgba(15,23,42,.25);
}
:where(caption){caption-side:top;padding:0 0 .6em;text-align:left;font-weight:650;color:var(--doc-ink-soft)}
:where(th,td){padding:.72em 1em;text-align:left;vertical-align:top;border-bottom:1px solid var(--doc-line)}
:where(th+th,td+td){border-left:1px solid color-mix(in srgb,var(--doc-line) 65%,transparent)}
:where(tr:last-child td){border-bottom:0}
:where(th){
  background:linear-gradient(180deg,color-mix(in srgb,var(--doc-accent) 11%,var(--doc-paper)),color-mix(in srgb,var(--doc-accent) 6%,var(--doc-paper)));
  font-weight:680;font-size:.9em;color:color-mix(in srgb,var(--doc-accent) 55%,var(--doc-ink));
}
:where(tr:hover td){background:color-mix(in srgb,var(--doc-accent) 3.5%,transparent)}
tr[style*="background"]>td:not([style*="background"]),tr[style*="background"]>th:not([style*="background"]){background:transparent}
:where(img){display:block;max-width:100%;height:auto;margin:1.8em auto;border-radius:14px;border:1px solid var(--doc-line);
  box-shadow:0 18px 36px -26px rgba(15,23,42,.45)}
:where(svg){max-width:100%;height:auto}
:where(figure){margin:2em 0;text-align:center}
:where(figure img){margin:0 auto}
:where(figcaption){margin-top:.7em;font-size:.86em;line-height:1.6;color:var(--doc-ink-faint)}
:where(details:not(.doc-toc-inline)){
  margin:1.25em 0;padding:.8em 1.1em;border:1px solid var(--doc-line);border-radius:12px;background:var(--doc-wash);
}
:where(details:not(.doc-toc-inline)[open]){background:var(--doc-paper);box-shadow:0 10px 24px -20px rgba(15,23,42,.3)}
:where(details:not(.doc-toc-inline)>summary){cursor:pointer;font-weight:650;color:var(--doc-ink)}
:where(details:not(.doc-toc-inline)>summary)::marker{color:var(--doc-accent)}
:where(dl){margin:0 0 1.15em}
:where(dt){font-weight:650}
:where(dd){margin:0 0 .6em 1.2em;color:var(--doc-ink-soft)}
:where(hr){
  margin:2.6em auto;height:1px;border:0;overflow:visible;text-align:center;
  background:linear-gradient(90deg,transparent,color-mix(in srgb,var(--doc-accent) 35%,var(--doc-line)) 20%,color-mix(in srgb,var(--doc-accent-2) 35%,var(--doc-line)) 80%,transparent);
}
:where(.doc-content>hr:not([class]):not([style]))::after{
  content:"";display:inline-block;position:relative;top:-5px;width:9px;height:9px;transform:rotate(45deg);
  background:linear-gradient(135deg,var(--doc-accent),var(--doc-accent-2));box-shadow:0 0 0 5px var(--doc-paper);
}
:where(progress,meter,input,select,textarea,button){accent-color:var(--doc-accent)}
:where(sub,sup){font-size:.75em;line-height:0}
::selection{background:color-mix(in srgb,var(--doc-accent) 22%,transparent)}
`;
const cssTail = `
@media (max-width:560px){
  .doc-shell{padding:10px 8px 40px}
  .doc-sheet{padding:22px 16px;border-radius:14px}
  body{font-size:15.5px}
  h1{font-size:1.6rem}
  h2{font-size:1.26rem}
  pre{font-size:12.5px;padding:.85rem .95rem}
  th,td{padding:.5em .65em}
  .hero{border-radius:16px}
}
@media print{
  body{background:#fff}
  .doc-shell{max-width:none;padding:0}
  .doc-toc,.doc-toc-inline,.doc-meta{display:none!important}
  .doc-sheet{max-width:none;border:0;border-radius:0;padding:0;box-shadow:none}
  .doc-sheet::before{display:none}
  a{color:inherit;border-bottom:0}
  h2{break-after:avoid}
  pre,blockquote,figure,table,.card,.callout,.stat,.hero{break-inside:avoid}
  *{-webkit-print-color-adjust:exact;print-color-adjust:exact}
}
`;
const officeCss = `${css}${cssTail}`;
const fullCss = `${css}${componentCss()}${cssTail}`;
function annotateBlock(html, block) {
    const withBlock = html.replace(/^<([a-zA-Z][a-zA-Z0-9]*)/, `<$1 data-block="${escape(block.id)}"`);
    switch (block.kind) {
        case 'paragraph':
        case 'heading':
        case 'quote':
        case 'code':
            return withBlock.replace(/^<([a-zA-Z][a-zA-Z0-9]*)/, `<$1 data-leaf="${escape(block.leaf.id)}"`);
        case 'list': {
            let i = 0;
            return withBlock.replace(/<li(\b[^>]*)>/g, (full, attrs) => {
                const leaf = block.items[i++];
                return leaf ? `<li data-leaf="${escape(leaf.id)}"${attrs}>` : full;
            });
        }
        case 'table': {
            const cells = block.rows.flat();
            let i = 0;
            return withBlock.replace(/<(th|td)(\b[^>]*)>/g, (full, tag, attrs) => {
                const leaf = cells[i++];
                return leaf ? `<${tag} data-leaf="${escape(leaf.id)}"${attrs}>` : full;
            });
        }
        case 'image':
            return withBlock
                .replace(/<img /, `<img data-asset="${escape(block.assetId)}" `)
                .replace(/<figcaption>/, `<figcaption data-leaf="${escape(block.caption.id)}">`);
        case 'html':
            return withBlock.replace(/^<([a-zA-Z][a-zA-Z0-9]*)/, `<$1 data-html=""`);
        case 'hr':
            return withBlock;
        case 'opaque':
            return withBlock.replace(/^<([a-zA-Z][a-zA-Z0-9]*)/, `<$1 data-opaque="true"`);
        case 'slide':
            return withBlock.replace(/^<([a-zA-Z][a-zA-Z0-9]*)/, `<$1 data-slide="true"`);
    }
}
function hexLuminance(hex) {
    const clean = hex.startsWith('#') ? hex.slice(1) : hex;
    if (!/^[0-9a-fA-F]{6}$/.test(clean))
        return 1;
    const r = Number.parseInt(clean.slice(0, 2), 16);
    const g = Number.parseInt(clean.slice(2, 4), 16);
    const b = Number.parseInt(clean.slice(4, 6), 16);
    return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
}
const SLIDE_ALIGN_MAP = {
    l: 'left',
    ctr: 'center',
    r: 'right',
    just: 'justify',
};
function decorateSlideBlockHtml(html, meta) {
    if (!meta)
        return html;
    const styles = [];
    if (meta.fontPt !== undefined)
        styles.push(`--pt:${meta.fontPt}`);
    if (meta.align !== undefined)
        styles.push(`text-align:${SLIDE_ALIGN_MAP[meta.align]}`);
    const match = /^<([a-zA-Z][a-zA-Z0-9]*)([^>]*)>/.exec(html);
    if (!match)
        return html;
    const tag = match[1];
    let attrs = match[2] ?? '';
    if (meta.bullet && !/\bdata-bullet=/.test(attrs)) {
        attrs += ' data-bullet="true"';
    }
    if (styles.length > 0) {
        const addition = styles.join(';');
        if (/\bstyle="([^"]*)"/.test(attrs)) {
            attrs = attrs.replace(/\bstyle="([^"]*)"/, (_m, prev) => {
                const sep = prev.trim().length > 0 && !prev.trim().endsWith(';') ? ';' : '';
                return `style="${prev}${sep}${addition}"`;
            });
        }
        else {
            attrs += ` style="${addition}"`;
        }
    }
    return `<${tag}${attrs}>${html.slice(match[0].length)}`;
}
export function renderDocument(doc, title, assetUrl, options) {
    check(doc.blocks.length <= 2000, 'too-large');
    const annotate = options?.annotate === true;
    const trusted = options?.trusted === true;
    let bytes = 0;
    let total = 0;
    let words = 0;
    const toc = [];
    const extraStyles = [];
    const renderedBlocks = doc.blocks.map((block, blockIdx) => {
        const body = trusted ? block : validateBody(block);
        if (body.kind === 'html' && /^<style[\s>]/i.test(body.html)) {
            extraStyles.push(body.html);
            if (!trusted) {
                bytes += encoder.encode(canonical(body)).length;
                check(bytes <= DOC_BYTES, 'too-large');
                total += encoder.encode(body.html).length;
                check(total <= 48 * 1024 * 1024, 'too-large');
            }
            return { block, body, output: '', tocId: undefined, skip: true };
        }
        const base = body.kind === 'image' && trusted ? '' : canonical(body);
        if (!trusted) {
            bytes += encoder.encode(base).length;
            check(bytes <= DOC_BYTES, 'too-large');
        }
        let output = body.kind === 'image'
            ? serialize(body, assetUrl)
            : body.kind === 'html'
                ? resolveHtmlAssets(base, assetUrl, annotate)
                : base;
        if (annotate)
            output = annotateBlock(output, block);
        const plain = body.kind === 'html'
            ? htmlBlockText(body.html)
            : leaves(body).map(leafText).join(' ');
        words += plain.replace(/\s+/g, '').length;
        let tocId;
        if (body.kind === 'slide') {
            tocId = `sec-${toc.length + 1}`;
            const next = doc.blocks[blockIdx + 1];
            const nextHeading = next && next.kind === 'heading' ? leafText(next.leaf).trim() : '';
            const label = nextHeading ? `Slide ${body.index} · ${nextHeading.slice(0, 24)}` : `Slide ${body.index}`;
            toc.push({ id: tocId, level: 1, text: label });
            if (doc.format !== 'pptx')
                output = `<span id="${tocId}" class="doc-anchor"></span>${output}`;
        }
        else if (body.kind === 'heading' && doc.format !== 'pptx' && (body.level === 1 || body.level === 2 || body.level === 3)) {
            const headingText = leafText(body.leaf).trim();
            if (headingText.length > 0) {
                tocId = `sec-${toc.length + 1}`;
                toc.push({ id: tocId, level: body.level, text: headingText });
                output = `<span id="${tocId}" class="doc-anchor"></span>${output}`;
            }
        }
        else if (body.kind === 'html') {
            // A styled heading (`<h2><span class="num">01</span>…</h2>`) is a kept
            // fragment, but it is still a section the outline should list.
            const heading = /^<h([123])[\s>]/.exec(body.html);
            const headingText = heading ? decode(body.html.replace(/<[^>]+>/g, '')).trim() : '';
            if (heading && headingText.length > 0) {
                tocId = `sec-${toc.length + 1}`;
                toc.push({ id: tocId, level: Number(heading[1]), text: headingText });
                output = `<span id="${tocId}" class="doc-anchor"></span>${output}`;
            }
        }
        if (!trusted) {
            total += encoder.encode(output).length;
            check(total <= 48 * 1024 * 1024, 'too-large');
        }
        return { block, body, output, tocId, skip: false };
    });
    const slideCount = doc.format === 'pptx' ? doc.blocks.filter(b => b.kind === 'slide').length : 0;
    let html;
    if (doc.format === 'pptx') {
        const groups = [];
        for (const entry of renderedBlocks) {
            if (entry.skip)
                continue;
            if (entry.body.kind === 'slide') {
                groups.push({ header: { block: entry.block, body: entry.body, tocId: entry.tocId }, items: [] });
            }
            else {
                if (groups.length === 0)
                    groups.push({ items: [] });
                groups.at(-1).items.push({ block: entry.block, body: entry.body, output: entry.output });
            }
        }
        const padNum = (n) => String(n).padStart(2, '0');
        const totalLabel = padNum(Math.max(1, slideCount || groups.length));
        html = groups.map((group, gIdx) => {
            const slide = group.header?.body;
            const slideBlockId = group.header?.block.id ?? `sld-auto-${gIdx + 1}`;
            const slideId = slide?.slideId ?? String(256 + gIdx);
            const slideIndex = slide?.index ?? (gIdx + 1);
            const bgHex = slide?.bg ?? 'FFFFFF';
            const tone = hexLuminance(bgHex) < 0.5 ? 'dark' : 'light';
            const ratio = slide?.ratio ?? 1.7778;
            const layoutTag = slide?.layout ? `<span class="doc-slide-layout">${escape(slide.layout)}</span>` : '';
            const swatch = slide?.bg ? `<span class="doc-slide-swatch" style="background:#${escape(slide.bg)}" title="背景 #${escape(slide.bg)}"></span>` : '';
            const headerAttrs = annotate && group.header
                ? ` data-block="${escape(slideBlockId)}" data-slide="true"`
                : '';
            const anchorHtml = group.header?.tocId ? `<span id="${group.header.tocId}" class="doc-anchor"></span>` : '';
            const itemById = new Map(group.items.map(it => [it.block.id, it]));
            const placed = new Set();
            const boxesHtml = (slide?.boxes ?? []).map(box => {
                const isDeco = box.blockIds.length === 0;
                const singleItem = box.blockIds.length === 1 ? itemById.get(box.blockIds[0]) : undefined;
                const isMedia = singleItem?.body.kind === 'image';
                const isTable = singleItem?.body.kind === 'table';
                const classes = ['doc-slide-box'];
                if (isDeco)
                    classes.push('doc-slide-deco');
                if (box.fill || box.border)
                    classes.push('doc-slide-box-card');
                if (box.rounded)
                    classes.push('doc-slide-box-round');
                if (isMedia)
                    classes.push('doc-slide-box-media');
                if (isTable)
                    classes.push('doc-slide-box-table');
                const clampedW = box.x >= 0 && box.x < 100 ? Math.min(box.w, Math.round((100 - box.x) * 100) / 100) : box.w;
                const maxH = box.y >= 0 && box.y < 100 ? Math.round((100 - box.y) * 100) / 100 : undefined;
                const clampedH = maxH !== undefined ? Math.min(box.h, maxH) : box.h;
                const styleParts = [
                    `left:${box.x}%`,
                    `top:${box.y}%`,
                    `width:${clampedW}%`,
                    isDeco || isMedia || isTable ? `height:${clampedH}%` : `min-height:${clampedH}%`,
                ];
                if (!isDeco && !isMedia && maxH !== undefined) {
                    styleParts.push(`max-height:${maxH}%`);
                }
                if (box.fill)
                    styleParts.push(`background:#${escape(box.fill)}`);
                if (box.border)
                    styleParts.push(`border:1px solid #${escape(box.border)}`);
                if (box.valign) {
                    styleParts.push(`justify-content:${box.valign === 'ctr' ? 'center' : box.valign === 'b' ? 'flex-end' : 'flex-start'}`);
                }
                const toneAttr = box.fill ? ` data-tone="${hexLuminance(box.fill) < 0.5 ? 'dark' : 'light'}"` : '';
                const inner = box.blockIds.map((bid, idx) => {
                    const item = itemById.get(bid);
                    if (!item)
                        return '';
                    placed.add(bid);
                    return decorateSlideBlockHtml(item.output, box.paraMeta?.[idx]);
                }).join('');
                return `<div class="${classes.join(' ')}"${toneAttr} style="${styleParts.join(';')}">${inner}</div>`;
            }).join('');
            const unplaced = group.items.filter(it => !placed.has(it.block.id));
            const isCover = /title|cover|section/i.test(slide?.layout ?? '') && !/two|content|obj/i.test(slide?.layout ?? '');
            const flowHtml = unplaced.length > 0
                ? `<div class="doc-slide-flow" data-slide-cover="${isCover ? 'true' : 'false'}">${unplaced.map(it => it.output).join('')}</div>`
                : '';
            const notesHtml = slide?.notes
                ? `<details class="doc-slide-notes"><summary>演讲者备注</summary><p>${escape(slide.notes)}</p></details>`
                : '';
            const frameAttr = ` data-slide-frame="${escape(slideBlockId)}"`;
            return `<section class="doc-slide-card"${frameAttr}>${anchorHtml}<div class="doc-slide-header"${headerAttrs} data-slide-id="${escape(slideId)}" data-slide-index="${slideIndex}"><div class="doc-slide-bar"><span class="doc-slide-num">${padNum(slideIndex)} / ${totalLabel}</span>${layoutTag}${swatch}</div></div><div class="doc-slide-stage" data-slide-stage="${escape(slideId)}" data-tone="${tone}" style="--slide-bg:#${escape(bgHex)};--slide-ratio:${ratio}">${boxesHtml}${flowHtml}</div>${notesHtml}</section>`;
        }).join('');
    }
    else {
        html = renderedBlocks.filter(e => !e.skip).map(e => e.output).join('');
    }
    const zhDoc = doc.lang.toLowerCase().startsWith('zh');
    const minutes = Math.max(1, Math.ceil(words / 400));
    const first = doc.blocks.find(block => !(block.kind === 'html' && /^<style[\s>]/i.test(block.html)));
    const hasLeadH1 = (first?.kind === 'heading' && first.level === 1 && leafText(first.leaf).trim().length > 0)
        // A cover (`<header class="hero"><h1>…`) already titles the page.
        || (first?.kind === 'html' && /<h1[\s>]/.test(first.html));
    const theme = doc.format === 'html'
        ? themeOf(doc.blocks.map(block => block.kind === 'html' ? block.html : '').join(''))
        : undefined;
    const hasToc = toc.length >= 2;
    const tocLinks = toc.map(item => `<a href="#${item.id}" data-lv="${item.level}">${escape(item.text)}</a>`).join('');
    const tocLabel = doc.format === 'pptx'
        ? (zhDoc ? '幻灯片目录' : 'Slides')
        : (zhDoc ? '目录大纲' : 'Contents');
    const tocSummary = doc.format === 'pptx'
        ? (zhDoc ? `共 ${toc.length} 页幻灯片` : `${toc.length} slides`)
        : (zhDoc ? `目录大纲 · ${toc.length} 节` : `Contents · ${toc.length} sections`);
    const sidebarToc = hasToc
        ? `<nav class="doc-toc" aria-label="${zhDoc ? '文档目录' : 'Table of contents'}"><div class="doc-toc-label">${tocLabel}</div>${tocLinks}</nav>`
        : '';
    const inlineToc = hasToc
        ? `<details class="doc-toc-inline"><summary>${tocSummary}</summary><div class="doc-toc-links">${tocLinks}</div></details>`
        : '';
    const badgeLabel = doc.format === 'docx' ? 'DOCX' : doc.format === 'pptx' ? 'PPTX' : doc.format === 'markdown' ? 'MD' : 'HTML';
    const meta = `<header class="doc-meta"><span class="doc-badge">${badgeLabel}</span><span>${doc.format === 'pptx'
        ? (zhDoc ? `共 ${slideCount} 页 · ${words} 字` : `${slideCount} slides · ${words} chars`)
        : (zhDoc ? `约 ${minutes} 分钟阅读 · ${words} 字` : `${minutes} min read · ${words} chars`)}</span></header>`;
    const leadTitle = doc.format !== 'pptx' && !hasLeadH1 && title.trim().length > 0
        ? `<h1 class="doc-doc-title">${escape(title)}</h1>`
        : '';
    const shell = `<div class="doc-shell" data-toc="${hasToc ? 'true' : 'false'}">${sidebarToc}<article class="doc-sheet">${meta}${leadTitle}${inlineToc}<div class="doc-content">${html}</div></article></div>`;
    const formatAttr = doc.format === 'docx'
        ? ' data-doc-format="docx"'
        : doc.format === 'pptx'
            ? ' data-doc-format="pptx"'
            : doc.format === 'markdown'
                ? ' data-doc-format="markdown"'
                : '';
    const styleSheet = (doc.format === 'pptx' || doc.format === 'docx') ? officeCss : fullCss;
    const result = `<!doctype html><html lang="${escape(doc.lang)}"${theme ? ` data-doc-style="${theme}"` : ''}${formatAttr}><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${escape(title)}</title><style>${styleSheet}</style>${extraStyles.join('')}</head><body>${shell}</body></html>`;
    if (!trusted)
        check(fits(result, 48 * 1024 * 1024), 'too-large');
    return result;
}
/**
 * Tags that are dropped with their whole subtree.
 *
 * This is the *only* denylist, and it holds nothing but executable or
 * embedding content: scripts, stylesheets, frames, plugin hosts, media players,
 * foreign-namespace subtrees, and the document wrapper tags that have no
 * meaning inside a body. Every other standard tag — including form controls —
 * is stored. Their behaviour is removed instead of their markup, by dropping
 * every `on*` handler, `formaction`, `action`, `ping`, and non-http URL, which
 * leaves an inert element that renders exactly as the author drew it.
 */
const blocked = new Set(('script iframe frame frameset object embed applet param noscript template '
    + 'math video audio canvas source track head title link meta base html body '
    + 'foreignobject animate set animatemotion animatetransform feimage').split(' '));
const svgTags = new Set(('svg g path circle ellipse rect line polyline polygon text tspan textpath '
    + 'defs lineargradient radialgradient stop clippath mask pattern marker symbol use desc '
    + 'filter fedropshadow fegaussianblur feoffset femerge femergenode feblend fecolormatrix feflood fecomposite').split(' '));
const svgAttrs = new Set(('viewbox width height x y x1 y1 x2 y2 cx cy r rx ry d points '
    + 'fill fill-opacity fill-rule stroke stroke-width stroke-opacity stroke-linecap stroke-linejoin '
    + 'stroke-dasharray stroke-dashoffset opacity transform offset stop-color stop-opacity '
    + 'gradientunits gradienttransform spreadmethod text-anchor dominant-baseline alignment-baseline '
    + 'font-size font-weight font-family font-style letter-spacing word-spacing writing-mode dx dy rotate '
    + 'preserveaspectratio xmlns xmlns:xlink clip-path clippathunits mask maskunits maskcontentunits '
    + 'patternunits patterntransform patterncontentunits '
    + 'marker-start marker-mid marker-end markerwidth markerheight refx refy orient markerunits '
    + 'filter filterunits stddeviation flood-color flood-opacity in in2 result mode values type k1 k2 k3 k4 operator '
    + 'startoffset textlength lengthadjust shape-rendering color pathlength vector-effect paint-order '
    + 'id class style href xlink:href role aria-label aria-hidden aria-labelledby aria-describedby').split(' '));
const containers = new Set('div article section main header footer aside address nav hgroup'.split(' '));
const structures = new Set('p h1 h2 h3 h4 h5 h6 blockquote pre ul ol table hr'.split(' '));
const formats = new Map([
    ['b', 'strong'], ['strong', 'strong'], ['i', 'em'], ['em', 'em'], ['u', 'underline'], ['ins', 'underline'],
    ['s', 'strike'], ['strike', 'strike'], ['del', 'strike'], ['code', 'code'], ['a', 'link'],
]);
/**
 * Tags the structured block model cannot express, but a document may hold.
 *
 * The block kinds cover what a writer reaches for most; this set is the rest of
 * the standard vocabulary — including `<style>` stylesheets and `<svg>` vector
 * graphics. A subtree containing any of them is kept whole as an `html` block
 * instead of being flattened.
 */
const richInline = new Set(('mark sub sup kbd samp var abbr cite q dfn time small big bdi bdo ruby rt rp '
    + 'wbr span label output meter progress data').split(' '));
const richBlock = new Set(('style svg dl dt dd figure figcaption details summary dialog fieldset legend '
    + 'form input button select option optgroup textarea datalist menu').split(' '));
/**
 * Attributes a stored fragment may carry, per tag plus the global set.
 *
 * Deliberately absent everywhere: `style`, `id`, `data-*`, and every `on*`
 * handler. Markup that reaches a document comes from a model or a clipboard,
 * so presentation is the stylesheet's business and identity is the editor's.
 * `class` is the one presentational hook, and only with tokens from the closed
 * design vocabulary in `doc-theme.ts`: it picks a component the stylesheet
 * already draws, never a rule the author wrote.
 */
const globalAttrs = new Set('lang dir title role aria-label aria-hidden hidden'.split(' '));
const tagAttrs = new Map([
    ['a', new Set('href rel target hreflang type'.split(' '))],
    ['ol', new Set('start reversed type'.split(' '))],
    ['ul', new Set(['type'])],
    ['li', new Set(['value'])],
    ['td', new Set('colspan rowspan headers abbr scope align valign width height'.split(' '))],
    ['th', new Set('colspan rowspan headers abbr scope align valign width height'.split(' '))],
    ['tr', new Set('align valign'.split(' '))],
    ['col', new Set('span width'.split(' '))],
    ['colgroup', new Set('span width'.split(' '))],
    ['time', new Set(['datetime'])],
    ['data', new Set(['value'])],
    ['blockquote', new Set(['cite'])],
    ['q', new Set('cite'.split(' '))],
    ['ins', new Set('cite datetime'.split(' '))],
    ['del', new Set('cite datetime'.split(' '))],
    ['details', new Set(['open'])],
    ['dialog', new Set(['open'])],
    ['img', new Set('src alt width height loading'.split(' '))],
    ['input', new Set('type name value placeholder checked disabled readonly required min max step pattern list size'.split(' '))],
    ['button', new Set('type name value disabled'.split(' '))],
    ['select', new Set('name multiple disabled required size'.split(' '))],
    ['option', new Set('value label selected disabled'.split(' '))],
    ['optgroup', new Set(['label'])],
    ['textarea', new Set('name placeholder rows cols disabled readonly required maxlength'.split(' '))],
    ['label', new Set(['for'])],
    ['output', new Set(['for', 'name'])],
    ['meter', new Set('value min max low high optimum'.split(' '))],
    ['progress', new Set('value max'.split(' '))],
    ['form', new Set('name'.split(' '))],
    ['fieldset', new Set('name disabled'.split(' '))],
    ['table', new Set('summary width cellpadding cellspacing border'.split(' '))],
    ['menu', new Set(['type'])],
]);
/** Whether one tag may appear in a stored fragment at all. */
function isAllowedTag(tag, inSvg = false) {
    const lower = tag.toLowerCase();
    if (inSvg)
        return svgTags.has(lower) || lower === 'title';
    return !blocked.has(lower) && !lower.includes('-');
}
/**
 * Attributes that are never stored, whatever tag they appear on.
 *
 * `on*` is handled by pattern; the rest are the ways an inert-looking element
 * regains behaviour — navigation targets, request bodies, and inline documents.
 */
const deniedAttrs = new Set(('action formaction enctype method ping srcdoc srcset sizes '
    + 'autofocus formtarget formmethod contenteditable draggable').split(' '));
/** Whether one attribute may appear on one tag, with a value this package accepts. */
function isAllowedAttr(tag, name, value, inSvg = false) {
    if (name.startsWith('on') || deniedAttrs.has(name))
        return false;
    if (name === 'class')
        return isCleanClass(value);
    if (name === 'id')
        return isSafeId(value);
    if (name === 'style')
        return value.length > 0 && isSafeCss(value, true);
    if (inSvg) {
        if (!svgAttrs.has(name))
            return false;
        if (name === 'href' || name === 'xlink:href')
            return /^#[\w-]{1,64}$/.test(value);
        return !/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(value);
    }
    const allowed = tagAttrs.get(tag);
    if (!globalAttrs.has(name) && !(allowed?.has(name) === true))
        return false;
    if (name === 'href' || name === 'cite')
        return safeHref(value) !== undefined;
    if (name === 'rel')
        return /^[a-z ]+$/i.test(value);
    if (name === 'target')
        return value === '_blank' || value === '_self';
    if (name === 'for')
        return /^[\w-]{1,64}$/.test(value);
    if (name === 'type')
        return /^[a-z0-9/-]{1,40}$/i.test(value);
    // A remote image would be fetched the moment the document opens, telling a
    // third party who is reading what. Only bytes this profile already holds load.
    if (name === 'src')
        return /^(?:data:image\/(?:png|jpeg|webp|gif);base64,|blob:|asset:[a-f0-9]{64}$)/i.test(value);
    return !/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(value);
}
/**
 * Assert that one HTML string is a single element this package may store.
 * Walks the parsed tree without rebuilding, so validating a document on read
 * costs one parse rather than one parse and one serialize per block.
 * @param html - the fragment as stored.
 * @throws `invalid` when the fragment is not exactly one safe element.
 */
export function checkFragment(html) {
    check(typeof html === 'string' && fits(html, BLOCK_BYTES), 'too-large');
    const tree = parseFragment(html);
    const roots = tree.childNodes.filter(node => 'tagName' in node || node.nodeName === '#text');
    check(roots.length === 1, 'invalid');
    const [root] = roots;
    check(root !== undefined && 'tagName' in root && isAllowedTag(root.tagName, root.tagName.toLowerCase() === 'svg'), 'invalid');
    let count = 0;
    function visit(node, depth, inSvg, inStyle) {
        check(depth <= 48 && ++count <= 20000, 'too-large');
        if ('value' in node) {
            check(!/[\0\p{Cs}]/u.test(node.value));
            if (inStyle)
                check(isSafeCss(node.value), 'invalid');
            return;
        }
        if (!('tagName' in node))
            return;
        const tag = node.tagName;
        const lower = tag.toLowerCase();
        const nextSvg = inSvg || lower === 'svg' || node.namespaceURI === SVG_NS;
        check(isAllowedTag(tag, nextSvg));
        for (const { name, value } of node.attrs) {
            check(isAllowedAttr(lower, name.toLowerCase(), value, nextSvg), 'invalid');
        }
        // A fragment nested inside itself would let one block hide another.
        check(lower !== 'html' && lower !== 'body', 'invalid');
        for (const child of node.childNodes)
            visit(child, depth + 1, nextSvg, lower === 'style');
    }
    visit(root, 0, false, false);
}
/** Serialize one parsed node back to HTML. */
function outer(node) {
    return 'tagName' in node ? serializeOuter(node) : ('value' in node ? escape(node.value) : '');
}
/**
 * Rebuild one HTML fragment against the content whitelist.
 *
 * Active subtrees are dropped whole; an unknown wrapper is unwrapped so its
 * words survive; a disallowed attribute is removed rather than the element. The
 * result is exactly one element — a `<div>` wrapper when the input had several —
 * because one stored block renders as one element.
 * @param html - untrusted fragment.
 * @returns the sanitized single-element fragment.
 */
export function sanitizeFragment(html) {
    check(typeof html === 'string' && fits(html, BLOCK_BYTES * 2), 'too-large');
    let elements = 0;
    const tree = parseFragment(html, { treeAdapter: {
            ...defaultTreeAdapter,
            createElement(...args) {
                check(++elements <= 20000, 'too-large');
                return defaultTreeAdapter.createElement(...args);
            },
        } });
    const out = defaultTreeAdapter.createElement('div', NS, []);
    function copy(nodes, parent, depth, inSvg, inStyle) {
        check(depth <= 48, 'too-large');
        for (const node of nodes) {
            if ('value' in node) {
                if (!/[\0\p{Cs}]/u.test(node.value)) {
                    const text = inStyle ? sanitizeCss(node.value) : node.value;
                    if (text.length > 0 || !inStyle) {
                        defaultTreeAdapter.appendChild(parent, defaultTreeAdapter.createTextNode(text));
                    }
                }
                continue;
            }
            if (!('tagName' in node))
                continue;
            const tag = node.tagName;
            const lower = tag.toLowerCase();
            const nextSvg = inSvg || lower === 'svg' || node.namespaceURI === SVG_NS;
            // An active subtree is dropped whole: its words are not content.
            if (blocked.has(lower) || lower === 'html' || lower === 'body')
                continue;
            if (nextSvg && !isAllowedTag(tag, true))
                continue;
            // An unknown HTML wrapper is unwrapped, so a `<custom-tag>` keeps its text.
            if (!nextSvg && !isAllowedTag(tag, false)) {
                copy(node.childNodes, parent, depth + 1, false, false);
                continue;
            }
            const el = defaultTreeAdapter.createElement(tag, nextSvg ? SVG_NS : NS, []);
            let linked = false;
            for (const { name, value } of node.attrs) {
                const key = name.toLowerCase();
                if (key === 'class') {
                    const kept = cleanClass(value);
                    if (kept && !el.attrs.some(a => a.name === 'class'))
                        el.attrs.push({ name: 'class', value: kept });
                    continue;
                }
                if (key === 'style') {
                    const kept = sanitizeCss(value, true);
                    if (kept && !el.attrs.some(a => a.name === 'style'))
                        el.attrs.push({ name: 'style', value: kept });
                    continue;
                }
                if (!isAllowedAttr(lower, key, value, nextSvg))
                    continue;
                if (!nextSvg && (key === 'href' || key === 'cite')) {
                    const href = safeHref(value);
                    if (href !== undefined) {
                        el.attrs.push({ name: key, value: href });
                        linked = true;
                    }
                }
                else {
                    el.attrs.push({ name: nextSvg ? name : key, value });
                }
            }
            if (!nextSvg && lower === 'a' && linked && !el.attrs.some(a => a.name === 'rel')) {
                el.attrs.push({ name: 'rel', value: 'noopener noreferrer' });
            }
            defaultTreeAdapter.appendChild(parent, el);
            copy(node.childNodes, el, depth + 1, nextSvg, lower === 'style');
        }
    }
    copy(tree.childNodes, out, 0, false, false);
    const children = defaultTreeAdapter.getChildNodes(out);
    const serialized = children.map(node => outer(node)).join('');
    check(fits(serialized, BLOCK_BYTES), 'too-large');
    // A single element and nothing else is already the shape a block renders as;
    // anything more is wrapped so the fragment still counts as one element.
    const single = children.length === 1 && children[0] !== undefined && 'tagName' in children[0];
    return single ? serialized : `<div>${serialized}</div>`;
}
function attr(el, name) {
    return el.attrs.find(a => a.name === name)?.value;
}
function inlineMark(el) {
    const type = formats.get(el.tagName);
    if (type === 'link') {
        const href = safeHref(attr(el, 'href') ?? '');
        const title = attr(el, 'title');
        if (href)
            return title === undefined ? { type, href } : { type, href, title };
    }
    else if (type === 'strong' || type === 'em' || type === 'underline' || type === 'strike' || type === 'code')
        return { type };
}
function readLeaf(nodes, pre = false) {
    const runs = [];
    function visit(node, marks) {
        if ('value' in node)
            return append(runs, node.value, marks);
        if (!('tagName' in node) || blocked.has(node.tagName))
            return;
        const tag = node.tagName;
        check(tag !== 'table' && tag !== 'ul' && tag !== 'ol');
        if (tag === 'br') {
            runs.push({ break: true });
            return;
        }
        if (tag === 'img') {
            append(runs, attr(node, 'alt') ?? '', marks);
            return;
        }
        if (runs.length && (tag === 'div' || tag === 'p'))
            runs.push({ break: true });
        const next = pre && tag === 'code' ? undefined : inlineMark(node);
        const nested = next && !marks.some(m => m.type === next.type) ? [...marks, next] : marks;
        for (const child of node.childNodes)
            visit(child, nested);
    }
    for (const node of nodes)
        visit(node, []);
    return { id: docId(), runs };
}
/** Inline elements the structured paragraph model can express as marks. */
const inlineTags = new Set('b strong i em u ins s strike del code a br img span'.split(' '));
function children(el) {
    return el.childNodes.filter((n) => 'tagName' in n && !blocked.has(n.tagName));
}
/**
 * Whether a subtree uses markup the structured blocks cannot express.
 *
 * Checked before a block is flattened: a paragraph holding `<mark>` or a
 * definition list would otherwise lose the author's markup on the way in, so
 * the whole element is kept as one sanitized `html` block instead.
 */
function hasRich(nodes, depth = 0) {
    if (depth > 48)
        return true;
    for (const node of nodes) {
        if (!('tagName' in node))
            continue;
        const tag = node.tagName;
        if (blocked.has(tag))
            continue;
        if (richInline.has(tag) || richBlock.has(tag) || styled(node))
            return true;
        if (!isAllowedTag(tag))
            return true;
        if (hasRich(node.childNodes, depth + 1))
            return true;
    }
    return false;
}
/** Whether an element carries styling or identity that structured blocks cannot hold. */
function styled(el) {
    const cls = attr(el, 'class');
    if (cls !== undefined && cleanClass(cls).length > 0)
        return true;
    const style = attr(el, 'style');
    if (style !== undefined && sanitizeCss(style, true).length > 0)
        return true;
    const id = attr(el, 'id');
    return id !== undefined && isSafeId(id);
}
/** One element kept whole, because the structured model cannot hold it. */
function fragment(el) {
    const html = sanitizeFragment(serializeOuter(el));
    return validateBody({ kind: 'html', html });
}
function structure(el) {
    const tag = el.tagName;
    if (tag === 'hr')
        return { kind: 'hr' };
    if (tag === 'ol' || tag === 'ul') {
        const items = children(el).map(li => {
            check(li.tagName === 'li');
            return readLeaf(li.childNodes);
        });
        return { kind: 'list', ordered: tag === 'ol', items };
    }
    if (tag === 'table') {
        const rows = children(el).flatMap(section => {
            if (section.tagName === 'tr')
                return [section];
            check(['thead', 'tbody', 'tfoot'].includes(section.tagName));
            return children(section);
        });
        const headers = !!rows.length && children(rows[0])[0]?.tagName === 'th';
        return { kind: 'table', headers, rows: rows.map((tr, i) => {
                check(tr.tagName === 'tr');
                return children(tr).map(cell => {
                    check(cell.tagName === (headers && !i ? 'th' : 'td'));
                    check(['rowspan', 'colspan'].every(k => (attr(cell, k) ?? '1') === '1'));
                    return readLeaf(cell.childNodes);
                });
            }) };
    }
    const leaf = readLeaf(el.childNodes, tag === 'pre');
    const heading = /^h([1-6])$/.exec(tag);
    if (heading !== null) {
        return { kind: 'heading', level: Number(heading[1]), leaf };
    }
    return { kind: tag === 'pre' ? 'code' : tag === 'blockquote' ? 'quote' : 'paragraph', leaf };
}
/**
 * One element as a body, structured when the model can hold it and kept whole
 * when it cannot.
 *
 * The structured path is what gives per-block revisions and character-anchored
 * edits, so it is preferred; a span or table the model cannot represent falls
 * back to a sanitized fragment rather than losing markup or failing the import.
 */
function bodyOf(el) {
    if (richBlock.has(el.tagName) || styled(el) || hasRich(el.childNodes))
        return fragment(el);
    try {
        // Validate here, not in the caller: a table the structured model cannot hold
        // (ragged rows, a nested list) must fall back to a fragment, and its own
        // validation is what rejects it.
        return validateBody(structure(el));
    }
    catch (error) {
        // Only a shape the model cannot express falls back. A size limit is the
        // caller's business: silently re-encoding an oversized table as a fragment
        // would turn "too large" into "stored anyway".
        if (!(error instanceof Error) || error.message !== 'invalid')
            throw error;
        return fragment(el);
    }
}
/** Untrusted HTML cannot mint asset references or import persistent IDs. */
export function parseHtml(html) {
    check(typeof html === 'string');
    check(fits(html, DOC_BYTES), 'too-large');
    let elements = 0;
    const tree = parseFragment(html, { treeAdapter: {
            ...defaultTreeAdapter,
            createElement(...args) {
                check(++elements <= 100000, 'too-large');
                return defaultTreeAdapter.createElement(...args);
            },
            onItemPush(item) {
                let depth = 0;
                for (let p = item.parentNode; p && 'parentNode' in p; p = p.parentNode)
                    check(++depth <= 64, 'too-large');
            },
        } });
    let count = 0;
    function inspect(nodes, depth) {
        check(depth <= 64, 'too-large');
        for (const n of nodes) {
            check(++count <= 100000, 'too-large');
            if ('childNodes' in n)
                inspect(n.childNodes, depth + 1);
        }
    }
    inspect(tree.childNodes, 0);
    const blocks = [];
    let bytes = 0;
    function push(raw) {
        const body = validateBody(raw);
        bytes += encoder.encode(canonical(body)).length;
        check(blocks.length < 2000 && bytes <= DOC_BYTES, 'too-large');
        blocks.push(body);
    }
    function walk(nodes) {
        let pending = [];
        function flush() {
            if (!pending.length)
                return;
            if (hasRich(pending)) {
                // Loose inline markup with a badge or a `<mark>` would lose it as a
                // plain paragraph; wrap it so it is kept whole like any other fragment.
                const html = sanitizeFragment(`<p>${pending.map(outer).join('')}</p>`);
                pending = [];
                if (html.replace(/<[^>]+>/g, '').trim())
                    push({ kind: 'html', html });
                return;
            }
            const leaf = readLeaf(pending);
            if (leafText(leaf).trim() || leaf.runs.some(r => 'break' in r))
                push({ kind: 'paragraph', leaf });
            pending = [];
        }
        for (const node of nodes) {
            if ('tagName' in node) {
                if (blocked.has(node.tagName))
                    continue;
                // A block-level element becomes one block, whether the model can hold it
                // structured (`p`, `ul`, `table`) or only as a kept fragment (`dl`).
                if (structures.has(node.tagName) || richBlock.has(node.tagName)) {
                    flush();
                    push(bodyOf(node));
                    continue;
                }
                if (containers.has(node.tagName)) {
                    flush();
                    // A wrapper that names a component (a hero, a card grid, a callout)
                    // is the design itself, so it is kept whole. One too large for a
                    // single block still keeps its words by being unwrapped.
                    if (styled(node)) {
                        try {
                            push(fragment(node));
                            continue;
                        }
                        catch (error) {
                            if (!(error instanceof Error) || error.message !== 'too-large')
                                throw error;
                        }
                    }
                    walk(node.childNodes);
                    continue;
                }
                // A block element the list does not name (a custom tag, a stray `form`
                // body) keeps its children rather than swallowing them as inline text.
                if (!inlineTags.has(node.tagName) && !richInline.has(node.tagName)) {
                    flush();
                    walk(node.childNodes);
                    continue;
                }
            }
            pending.push(node);
        }
        flush();
    }
    walk(tree.childNodes);
    return blocks;
}
/** Format validation errors as a direct self-repair instruction for the agent. */
export function formatHtmlValidationFeedback(errors, tool = DOC_TOOL_NAME) {
    const list = errors.map((item, i) => `${i + 1}. ${item}`).join('\n');
    return `【HTML 预校验未通过，未写入文档】请根据以下问题自动修复后立即重新调用「${tool}」提交，不要直接向用户输出报错或 HTML 源码：\n${list}`;
}
/**
 * Pre-validate an HTML document proposal before returning success to the model.
 *
 * Collects all structural, CSS, escaping, and renderability issues at once so
 * the agent receives concrete diagnostics and can auto-repair in a single retry.
 */
export function validateDocHtml(html) {
    if (typeof html !== 'string' || html.trim().length === 0) {
        const errors = ['html 内容为空，请提供完整的 HTML 正文。'];
        return { ok: false, errors, reason: formatHtmlValidationFeedback(errors) };
    }
    const errors = [];
    const openStyles = (html.match(/<style(?:\s[^>]*)?>/gi) ?? []).length;
    const closeStyles = (html.match(/<\/style\s*>/gi) ?? []).length;
    if (openStyles !== closeStyles) {
        errors.push(`存在未闭合的 <style> 标签（开始 ${openStyles} 个，闭合 ${closeStyles} 个），会导致后续页面内容无法渲染，请补全 </style>。`);
    }
    const openSvgs = (html.match(/<svg(?:\s[^>]*)?(?<!\/)>/gi) ?? []).length;
    const closeSvgs = (html.match(/<\/svg\s*>/gi) ?? []).length;
    if (openSvgs !== closeSvgs) {
        errors.push(`存在未闭合的 <svg> 标签（开始 ${openSvgs} 个，闭合 ${closeSvgs} 个），请补全 </svg>。`);
    }
    let styleIndex = 0;
    for (const match of html.matchAll(/<style(?:\s[^>]*)?>([\s\S]*?)<\/style\s*>/gi)) {
        styleIndex++;
        const body = (match[1] ?? '')
            .replace(/\/\*[\s\S]*?\*\//g, '')
            .replace(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g, '');
        let depth = 0;
        let negative = false;
        for (const ch of body) {
            if (ch === '{')
                depth++;
            else if (ch === '}') {
                depth--;
                if (depth < 0) {
                    negative = true;
                    break;
                }
            }
        }
        if (negative) {
            errors.push(`第 ${styleIndex} 个 <style> 块中存在多余的闭合花括号 }，会导致后续样式失效，请修复 CSS 语法。`);
        }
        else if (depth !== 0) {
            errors.push(`第 ${styleIndex} 个 <style> 块中花括号 { } 未配对（缺少 ${depth} 个 }），会导致部分样式失效，请修复 CSS 语法。`);
        }
    }
    const withoutCode = html
        .replace(/<pre(?:\s[^>]*)?>[\s\S]*?<\/pre\s*>/gi, '')
        .replace(/<code(?:\s[^>]*)?>[\s\S]*?<\/code\s*>/gi, '');
    const escapedTag = /&lt;\/?(?:div|section|header|article|footer|main|aside|table|style|svg|span|p|mark|strong|em|h[1-6]|ul|ol|li|blockquote|figure)\b[^&\n]{0,60}/i.exec(withoutCode);
    if (escapedTag !== null) {
        errors.push(`正文检测到被错误转义的 HTML 标签片段（${escapedTag[0]}…），会被渲染为原始代码文本；请直接输出未转义的 HTML 标签。`);
    }
    let bodies;
    try {
        bodies = parseHtml(html);
    }
    catch (error) {
        const code = error instanceof Error ? error.message : 'invalid';
        if (code === 'too-large') {
            errors.push('HTML 内容或单个顶层块超过大小限制（单块上限 100KB），请拆分为多个顶层区块或精简内容。');
        }
        else {
            errors.push('HTML 结构无效，无法通过解析校验，请检查标签嵌套与属性。');
        }
    }
    if (bodies !== undefined) {
        const visible = bodies.filter(b => !(b.kind === 'html' && /^<style[\s>]/i.test(b.html)));
        if (visible.length === 0) {
            errors.push('清洗后没有可渲染的可见内容，请检查是否缺少正文或使用了不支持的标签。');
        }
        else {
            try {
                const preview = {
                    schemaVersion: 1, workId: 'validate', format: 'html', lang: 'zh-CN', revision: 1, epoch: 1, updatedAt: '',
                    blocks: bodies.map((body, i) => ({ ...body, id: `v${i}`, revision: 1, author: 'agent', updatedAt: '' })),
                };
                renderDocument(preview, '');
            }
            catch {
                errors.push('HTML 预渲染校验失败，请检查标签与样式是否合法。');
            }
        }
    }
    if (errors.length > 0) {
        return { ok: false, errors, reason: formatHtmlValidationFeedback(errors) };
    }
    return { ok: true, blocks: bodies.length };
}
/** Plain-text representation of a structured table block for whole-table quoting. */
export function tableBlockText(block) {
    return block.rows.map(row => row.map(leafText).join(' | ')).join('\n');
}
/** Visible text of a stored HTML fragment, skipping `<style>` declarations. */
export function htmlBlockText(html) {
    const tree = parseFragment(html);
    const parts = [];
    function walk(nodes) {
        for (const node of nodes) {
            if ('value' in node) {
                parts.push(node.value);
                continue;
            }
            if (!('tagName' in node))
                continue;
            const tag = node.tagName.toLowerCase();
            if (tag === 'style' || tag === 'script')
                continue;
            if (tag === 'br') {
                parts.push('\n');
                continue;
            }
            walk(node.childNodes);
        }
    }
    walk(tree.childNodes);
    return parts.join('');
}
/** Replace UTF-16 range `[start, end)` in visible text nodes of a stored HTML fragment. */
function spliceHtmlText(html, start, end, replacement) {
    const tree = parseFragment(html);
    const hostSlices = collectHtmlHostSlices(tree, start, end);
    check(hostSlices.length > 0, 'invalid');
    if (hostSlices.length === 1) {
        const slice = hostSlices[0];
        const asBreaks = slice.host.tagName.toLowerCase() !== 'pre' && (slice.hasBr || replacement.includes('\n'));
        spliceNodesIntoHost(slice.host, slice.gaps, replacementNodes(replacement, asBreaks));
    }
    else {
        // Spanning multiple distinct text containers (cards, list items, paragraphs)
        // is only safe when the replacement provides one non-empty line per container
        // so no container is hollowed out into an empty shell.
        const lines = replacement.split('\n');
        check(lines.length === hostSlices.length && lines.every(line => line.trim().length > 0), 'invalid');
        for (let i = 0; i < hostSlices.length; i++) {
            const slice = hostSlices[i];
            spliceNodesIntoHost(slice.host, slice.gaps, replacementNodes(lines[i], false));
        }
    }
    const roots = tree.childNodes.filter(node => 'tagName' in node || node.nodeName === '#text');
    return roots.map(node => outer(node)).join('');
}
function boundary(text, offset) {
    if (offset === 0 || offset === text.length)
        return true;
    if (typeof Intl.Segmenter !== 'function')
        return /^[\x20-\x7e]+$/.test(text);
    return new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(text).containing(offset)?.index === offset;
}
function validateElementLocator(raw) {
    check(exact(raw, ['path', 'tag']));
    check(Array.isArray(raw.path) && raw.path.length <= 64
        && raw.path.every(n => typeof n === 'number' && Number.isSafeInteger(n) && n >= 0 && n <= 10000));
    check(typeof raw.tag === 'string' && /^[a-z][a-z0-9-]{0,31}$/i.test(raw.tag));
}
function validateTableLocator(raw) {
    check(raw !== null && typeof raw === 'object' && !Array.isArray(raw));
    const obj = raw;
    const allowed = new Set(['scope', 'rowIndex', 'colIndex', 'rowCount', 'colCount', 'tablePath']);
    for (const k of Object.keys(obj))
        check(allowed.has(k));
    check(obj.scope === 'cell' || obj.scope === 'row' || obj.scope === 'col' || obj.scope === 'table');
    for (const field of ['rowIndex', 'colIndex', 'rowCount', 'colCount']) {
        if (obj[field] !== undefined) {
            check(typeof obj[field] === 'number' && Number.isSafeInteger(obj[field]) && obj[field] >= 0 && obj[field] <= 10000);
        }
    }
    if (obj.tablePath !== undefined) {
        check(Array.isArray(obj.tablePath) && obj.tablePath.length <= 64
            && obj.tablePath.every(n => typeof n === 'number' && Number.isSafeInteger(n) && n >= 0 && n <= 10000));
    }
}
function validateInteractiveLocator(raw) {
    check(raw !== null && typeof raw === 'object' && !Array.isArray(raw));
    const obj = raw;
    const allowed = new Set(['selector', 'tag', 'kind', 'outerHtml']);
    for (const k of Object.keys(obj))
        check(allowed.has(k));
    check(typeof obj.selector === 'string' && obj.selector.trim().length > 0 && fits(obj.selector, 1024) && !/[\0\p{Cs}]/u.test(obj.selector));
    check(typeof obj.tag === 'string' && /^[a-z][a-z0-9-]{0,31}$/i.test(obj.tag));
    if (obj.kind !== undefined)
        check(typeof obj.kind === 'string' && /^[a-z0-9-]{1,32}$/i.test(obj.kind));
    if (obj.outerHtml !== undefined) {
        check(typeof obj.outerHtml === 'string' && fits(obj.outerHtml, 16384) && !/[\0\p{Cs}]/u.test(obj.outerHtml));
    }
}
/** The document snapshot is informational: only touched blocks and epoch must still match. */
export function validateSelection(doc, s) {
    check(exact(s, ['id', 'workId', 'epoch', 'revisionSnapshot', 'ranges', 'images', 'createdAt']));
    check(isDocId(s.id) && isRevision(s.epoch) && isRevision(s.revisionSnapshot) && typeof s.createdAt === 'string');
    check(s.workId === doc.workId && s.epoch === doc.epoch && s.revisionSnapshot <= doc.revision, 'stale');
    check(Array.isArray(s.ranges) && Array.isArray(s.images) && (s.ranges.length || s.images.length));
    check(s.images.length <= 4, 'too-large');
    const blocks = new Map(doc.blocks.map(block => [block.id, block]));
    const ids = new Set();
    const seen = [];
    const allowedAnchorKeys = new Set(['rangeId', 'blockId', 'leafId', 'baseRevision', 'start', 'end', 'quote', 'html', 'domPath', 'table', 'interactive']);
    const requiredAnchorKeys = ['rangeId', 'blockId', 'leafId', 'baseRevision', 'start', 'end', 'quote'];
    for (const a of s.ranges) {
        check(a !== null && typeof a === 'object' && !Array.isArray(a));
        for (const k of Object.keys(a))
            check(allowedAnchorKeys.has(k));
        for (const k of requiredAnchorKeys)
            check(Object.hasOwn(a, k));
        check(isDocId(a.rangeId) && !ids.has(a.rangeId) && isDocId(a.blockId) && isDocId(a.leafId)
            && isRevision(a.baseRevision) && Number.isSafeInteger(a.start) && Number.isSafeInteger(a.end)
            && a.start >= 0 && a.end > a.start && typeof a.quote === 'string');
        check(a.quote.trim());
        if (a.html !== undefined)
            string(a.html);
        if (a.domPath !== undefined)
            validateElementLocator(a.domPath);
        if (a.table !== undefined)
            validateTableLocator(a.table);
        if (a.interactive !== undefined) {
            validateInteractiveLocator(a.interactive);
            check(doc.rawHtml !== undefined, 'invalid');
            check(a.baseRevision === doc.revision, 'stale');
            check(a.start === 0 && a.end === a.quote.length, 'stale');
            ids.add(a.rangeId);
            seen.push(a);
            continue;
        }
        const block = blocks.get(a.blockId);
        check(block && block.revision === a.baseRevision, 'stale');
        check(block.kind !== 'opaque' && block.kind !== 'slide', 'invalid');
        if (block.kind === 'html') {
            check(a.leafId === block.id, 'stale');
            if (a.table && (a.table.scope === 'row' || a.table.scope === 'col' || a.table.scope === 'cell')) {
                // Table row/col/cell anchors use logical grid coordinates rather than contiguous text offsets.
                check(a.start === 0 && a.end === a.quote.length, 'stale');
            }
            else {
                const text = htmlBlockText(block.html);
                if (!text.trim() && /<svg[\s>]/i.test(block.html)) {
                    check(a.start === 0 && a.end === a.quote.length, 'stale');
                }
                else {
                    check(a.end <= text.length && text.slice(a.start, a.end) === a.quote, 'stale');
                    check(boundary(text, a.start) && boundary(text, a.end));
                }
            }
        }
        else if (block.kind === 'table' && a.leafId === block.id) {
            if (a.table && (a.table.scope === 'row' || a.table.scope === 'col' || a.table.scope === 'cell')) {
                check(a.start === 0 && a.end === a.quote.length, 'stale');
            }
            else {
                const text = tableBlockText(block);
                check(a.start === 0 && a.end === text.length && a.quote === text, 'stale');
            }
        }
        else {
            const leaf = leaves(block).find(l => l.id === a.leafId);
            check(leaf, 'stale');
            const text = leafText(leaf);
            check(a.end <= text.length && text.slice(a.start, a.end) === a.quote, 'stale');
            check(boundary(text, a.start) && boundary(text, a.end));
        }
        const overlaps = seen.some(b => {
            if (a.blockId !== b.blockId || a.leafId !== b.leafId)
                return false;
            // Distinct table rows or distinct table columns in the same table do not overlap if they target different indices.
            if (a.table && b.table && a.table.scope === b.table.scope) {
                if (a.table.scope === 'row' && a.table.rowIndex !== b.table.rowIndex)
                    return false;
                if (a.table.scope === 'col' && a.table.colIndex !== b.table.colIndex)
                    return false;
            }
            return a.start < b.end && b.start < a.end;
        });
        check(!overlaps);
        ids.add(a.rangeId);
        seen.push(a);
    }
    const ordinals = new Set();
    const imageKeys = new Set();
    const allowedImageKeys = new Set(['refId', 'ordinal', 'blockId', 'baseRevision', 'assetId', 'sha256', 'mime', 'width', 'height', 'alt', 'domPath']);
    const requiredImageKeys = ['refId', 'ordinal', 'blockId', 'baseRevision', 'assetId', 'sha256', 'mime', 'width', 'height', 'alt'];
    for (const image of s.images) {
        check(image !== null && typeof image === 'object' && !Array.isArray(image));
        for (const k of Object.keys(image))
            check(allowedImageKeys.has(k));
        for (const k of requiredImageKeys)
            check(Object.hasOwn(image, k));
        if (image.domPath !== undefined)
            validateElementLocator(image.domPath);
        const imageKey = image.domPath ? `${image.blockId}:${image.domPath.path.join('.')}` : image.blockId;
        check(isDocId(image.refId) && !ids.has(image.refId) && isDocId(image.blockId) && !imageKeys.has(imageKey)
            && isRevision(image.ordinal) && image.ordinal <= 4 && !ordinals.has(image.ordinal)
            && isRevision(image.baseRevision) && isDocId(image.assetId) && typeof image.sha256 === 'string'
            && /^[a-f0-9]{64}$/i.test(image.sha256) && ['image/png', 'image/jpeg', 'image/webp'].includes(image.mime)
            && isRevision(image.width) && isRevision(image.height));
        check(image.width * image.height <= 24000000, 'too-large');
        string(image.alt);
        const block = blocks.get(image.blockId);
        if (block?.kind === 'html') {
            const validAsset = image.assetId === block.id || /^[a-f0-9]{64}$/i.test(image.assetId);
            check(block.revision === image.baseRevision && validAsset && /<img[\s>]/i.test(block.html), 'stale');
        }
        else {
            check(block?.kind === 'image' && block.revision === image.baseRevision && block.assetId === image.assetId
                && block.alt === image.alt, 'stale');
            // Content-addressed stores expose the digest as the ID; opaque stores verify bytes in the host.
            if (/^[a-f0-9]{64}$/.test(block.assetId))
                check(block.assetId === image.sha256, 'stale');
        }
        ids.add(image.refId);
        imageKeys.add(imageKey);
        ordinals.add(image.ordinal);
    }
}
function splice(leaf, { start, end }, replacement) {
    const before = [];
    const after = [];
    let common;
    let offset = 0;
    for (const run of leaf.runs) {
        const next = offset + ('text' in run ? run.text.length : 1);
        if (next <= start)
            before.push(run);
        else if (offset >= end)
            after.push(run);
        else if ('text' in run) {
            if (offset < start)
                append(before, run.text.slice(0, start - offset), run.marks);
            if (next > end)
                append(after, run.text.slice(end - offset), run.marks);
            common = common === undefined ? run.marks : common.filter(m => run.marks.some(other => same(m, other)));
        }
        offset = next;
    }
    append(before, replacement, common ?? []);
    leaf.runs = before.concat(after);
}
export function applyRanges(doc, s, p) {
    validateSelection(doc, s);
    const proposal = parseProposal(p);
    check(proposal && 'kind' in proposal && proposal.kind === 'ranges' && proposal.edits.length === s.ranges.length);
    const edits = new Map(proposal.edits.map(e => [e.rangeId, e]));
    const changes = new Map();
    // Across leaves the order is immaterial. Descending offsets keep earlier anchors stable.
    for (const a of [...s.ranges].sort((a, b) => b.start - a.start)) {
        const edit = edits.get(a.rangeId);
        check(edit);
        check(edit.baseRevision === a.baseRevision, 'stale');
        let change = changes.get(a.blockId);
        if (!change) {
            const block = doc.blocks.find(b => b.id === a.blockId);
            change = { blockId: block.id, baseRevision: block.revision, body: validateBody(block) };
            changes.set(a.blockId, change);
        }
        if (change.body.kind === 'html') {
            change.body = { kind: 'html', html: spliceHtmlText(change.body.html, a.start, a.end, edit.replacementText) };
        }
        else {
            const leaf = leaves(change.body).find(l => l.id === a.leafId);
            check(leaf, 'invalid');
            splice(leaf, a, edit.replacementText);
        }
    }
    const result = [];
    let bytes = 0;
    for (const block of doc.blocks) {
        const change = changes.get(block.id);
        if (change)
            result.push({ ...change, body: validateBody(change.body) });
        bytes += encoder.encode(canonical(change?.body ?? block)).length;
        check(bytes <= DOC_BYTES, 'too-large');
    }
    return result;
}
/** Scope all `<style>` tags inside a local HTML fragment to `[data-block="<blockId>"]`. */
export function scopeBlockHtmlStyles(html, blockId) {
    const safeId = blockId.replace(/["\\]/g, '');
    const scopeSelector = `[data-block="${safeId}"]`;
    let failureReason;
    const scoped = html.replace(/<style(?:\s[^>]*)?>([\s\S]*?)<\/style\s*>/gi, (_full, body) => {
        const res = scopeBlockCss(body, scopeSelector);
        if (!res.ok) {
            failureReason = res.reason;
            return '';
        }
        return res.css ? `<style>${res.css}</style>` : '';
    });
    if (failureReason)
        return { ok: false, reason: failureReason };
    return { ok: true, html: scoped };
}
function elementChildren(node) {
    return node.childNodes.filter((n) => 'tagName' in n);
}
/**
 * Phrasing tags that live inside one text container, and the tags that own a
 * single run of text. A selection is "same level" when every word sits in one
 * of these containers — one paragraph, heading, cell, or a box of only inline
 * children — and not across two cards or two headings.
 *
 * Keep both sets in sync with `doc-selection.ts`.
 */
const INLINE_TAGS = new Set(('a abbr b bdi bdo br cite code data del dfn em i img ins kbd mark q s samp '
    + 'small span strong sub sup time u var wbr').split(' '));
const TEXT_HOST_TAGS = new Set(('p h1 h2 h3 h4 h5 h6 li td th figcaption dt dd blockquote pre caption '
    + 'button label summary legend').split(' '));
function isPhrasingElement(el) {
    return elementChildren(el).every(child => INLINE_TAGS.has(child.tagName.toLowerCase()));
}
/** The element whose visible text is one flat run, for a text node inside a stored fragment. */
function textHostElement(node) {
    const parent = node.parentNode;
    if (!parent || !('tagName' in parent))
        return;
    const tag = parent.tagName.toLowerCase();
    if (tag === 'style' || tag === 'script')
        return;
    let cur = parent;
    while (INLINE_TAGS.has(cur.tagName.toLowerCase())) {
        const outer = cur.parentNode;
        if (!outer || !('tagName' in outer))
            break;
        const outerTag = outer.tagName.toLowerCase();
        if (outerTag === 'style' || outerTag === 'script')
            return;
        if (INLINE_TAGS.has(outerTag) || TEXT_HOST_TAGS.has(outerTag) || isPhrasingElement(outer)) {
            cur = outer;
            continue;
        }
        break;
    }
    const curTag = cur.tagName.toLowerCase();
    if (INLINE_TAGS.has(curTag) || TEXT_HOST_TAGS.has(curTag) || isPhrasingElement(cur))
        return cur;
}
function nodeParent(node) {
    const parent = node.parentNode;
    if (!parent?.childNodes)
        return;
    return parent;
}
function detachNode(node) {
    const parent = nodeParent(node);
    if (!parent)
        return;
    const at = parent.childNodes.indexOf(node);
    if (at >= 0)
        parent.childNodes.splice(at, 1);
}
function replacementNodes(text, asBreaks) {
    if (!asBreaks)
        return text.length > 0 ? [defaultTreeAdapter.createTextNode(text)] : [];
    const parts = text.split('\n');
    const nodes = [];
    parts.forEach((part, i) => {
        if (i > 0)
            nodes.push(defaultTreeAdapter.createElement('br', NS, []));
        if (part.length > 0)
            nodes.push(defaultTreeAdapter.createTextNode(part));
    });
    return nodes;
}
function isEmptyInline(el) {
    const tag = el.tagName.toLowerCase();
    if (!INLINE_TAGS.has(tag) || tag === 'br' || tag === 'img')
        return false;
    return !el.childNodes.some(child => ('value' in child && child.value.length > 0) || 'tagName' in child);
}
function pruneEmptyInlines(el) {
    for (const child of [...elementChildren(el)]) {
        pruneEmptyInlines(child);
        if (isEmptyInline(child))
            detachNode(child);
    }
}
/**
 * Replace visible text `[start, end)` when it all belongs to one text container.
 *
 * Inline marks inside that container (a `<strong>` inside a paragraph) are
 * allowed. Text that crosses two containers (two cards, a heading and a
 * paragraph) is refused, because a plain-text splice would hollow one of them.
 * A newline in the replacement becomes a `<br>`, except inside `<pre>`.
 */
function spliceSameLevelHtml(html, start, end, replacement) {
    const tree = parseFragment(html);
    const gaps = [];
    let offset = 0;
    function walk(nodes) {
        for (const node of nodes) {
            if ('value' in node) {
                const len = node.value.length;
                const next = offset + len;
                if (next > start && offset < end) {
                    const sliceStart = Math.max(0, start - offset);
                    const sliceEnd = Math.min(len, end - offset);
                    gaps.push({
                        kind: 'text',
                        node,
                        prefix: node.value.slice(0, sliceStart),
                        suffix: node.value.slice(sliceEnd),
                        blank: node.value.trim().length === 0,
                    });
                }
                offset = next;
                continue;
            }
            if (!('tagName' in node))
                continue;
            const tag = node.tagName.toLowerCase();
            if (tag === 'style' || tag === 'script')
                continue;
            if (tag === 'br') {
                if (offset >= start && offset < end)
                    gaps.push({ kind: 'br', node });
                offset += 1;
                continue;
            }
            walk(node.childNodes);
        }
    }
    walk(tree.childNodes);
    const hosts = new Set();
    for (const gap of gaps) {
        if (gap.kind !== 'text' || gap.blank)
            continue;
        const host = textHostElement(gap.node);
        check(host, 'invalid');
        hosts.add(host);
    }
    check(hosts.size === 1, 'invalid');
    const host = [...hosts][0];
    const carrier = gaps.find((gap) => gap.kind === 'text' && !gap.blank);
    check(carrier, 'invalid');
    const middle = replacementNodes(replacement, host.tagName.toLowerCase() !== 'pre');
    for (const gap of gaps) {
        if (gap.kind === 'br') {
            detachNode(gap.node);
            continue;
        }
        const parent = nodeParent(gap.node);
        check(parent, 'invalid');
        const at = parent.childNodes.indexOf(gap.node);
        check(at >= 0, 'invalid');
        const next = [];
        if (gap.prefix)
            next.push(defaultTreeAdapter.createTextNode(gap.prefix));
        if (gap === carrier)
            next.push(...middle);
        if (gap.suffix)
            next.push(defaultTreeAdapter.createTextNode(gap.suffix));
        for (const n of next)
            n.parentNode = parent;
        parent.childNodes.splice(at, 1, ...next);
    }
    pruneEmptyInlines(host);
    if (isEmptyInline(host))
        detachNode(host);
    const roots = tree.childNodes.filter(node => 'tagName' in node || node.nodeName === '#text');
    return roots.map(node => outer(node)).join('');
}
/** Replace one same-level text anchor and return the block change a human save can commit. */
export function manualTextChange(doc, anchor, replacement) {
    check(typeof replacement === 'string' && !/[\0\p{Cs}]/u.test(replacement));
    const block = doc.blocks.find(b => b.id === anchor.blockId);
    check(block && block.revision === anchor.baseRevision, 'stale');
    const body = validateBody(block);
    if (body.kind === 'html') {
        check(anchor.leafId === block.id, 'stale');
        const text = htmlBlockText(body.html);
        check(anchor.start >= 0 && anchor.end <= text.length && text.slice(anchor.start, anchor.end) === anchor.quote, 'stale');
        check(boundary(text, anchor.start) && boundary(text, anchor.end));
        const html = spliceSameLevelHtml(body.html, anchor.start, anchor.end, replacement);
        return [{ blockId: block.id, baseRevision: block.revision, body: validateBody({ kind: 'html', html }) }];
    }
    check(body.kind !== 'hr' && body.kind !== 'opaque', 'invalid');
    const leaf = leaves(body).find(l => l.id === anchor.leafId);
    check(leaf, 'stale');
    const text = leafText(leaf);
    check(anchor.start >= 0 && anchor.end <= text.length && text.slice(anchor.start, anchor.end) === anchor.quote, 'stale');
    check(boundary(text, anchor.start) && boundary(text, anchor.end));
    if (body.kind === 'code')
        splice(leaf, anchor, replacement);
    else
        spliceWithBreaks(leaf, anchor, replacement);
    return [{ blockId: block.id, baseRevision: block.revision, body: validateBody(body) }];
}
/** Like `splice`, but a newline in the replacement becomes a break run. */
function spliceWithBreaks(leaf, anchor, replacement) {
    const before = [];
    const after = [];
    let common;
    let offset = 0;
    for (const run of leaf.runs) {
        const next = offset + ('text' in run ? run.text.length : 1);
        if (next <= anchor.start)
            before.push(run);
        else if (offset >= anchor.end)
            after.push(run);
        else if ('text' in run) {
            if (offset < anchor.start)
                append(before, run.text.slice(0, anchor.start - offset), run.marks);
            if (next > anchor.end)
                append(after, run.text.slice(anchor.end - offset), run.marks);
            common = common === undefined ? run.marks : common.filter(m => run.marks.some(other => same(m, other)));
        }
        offset = next;
    }
    replacement.split('\n').forEach((part, i) => {
        if (i > 0)
            before.push({ break: true });
        append(before, part, common ?? []);
    });
    leaf.runs = before.concat(after);
}
/** Find a descendant element inside `root` by deterministic child-element index path. */
export function findElementByPath(root, path) {
    let current = root;
    for (const idx of path) {
        const kids = elementChildren(current);
        const next = kids[idx];
        if (!next)
            return undefined;
        current = next;
    }
    return current;
}
/** Replace only the subtree at `locator` inside `blockHtml`, leaving all sibling nodes byte-untouched. */
export function replaceSubtreeByPath(blockHtml, locator, replacementHtml, blockId) {
    const scoped = scopeBlockHtmlStyles(replacementHtml, blockId);
    if (!scoped.ok)
        return scoped;
    let cleanReplacement;
    try {
        cleanReplacement = sanitizeFragment(scoped.html);
    }
    catch (err) {
        return { ok: false, reason: `局部替换 HTML 清洗失败：${err instanceof Error ? err.message : 'invalid'}` };
    }
    if (locator.path.length === 0) {
        try {
            checkFragment(cleanReplacement);
            return { ok: true, html: cleanReplacement };
        }
        catch {
            return { ok: false, reason: '替换后的顶层块 HTML 结构无效，请检查标签闭合与属性。' };
        }
    }
    const tree = parseFragment(blockHtml);
    const roots = elementChildren(tree);
    const root = roots[0];
    if (!root)
        return { ok: false, reason: '原区块 HTML 无法解析。' };
    const target = findElementByPath(root, locator.path);
    if (!target || target.tagName.toLowerCase() !== locator.tag.toLowerCase()) {
        return { ok: false, reason: `目标子树定位失败（期望 <${locator.tag}>），原区块结构可能已变化。` };
    }
    const parent = target.parentNode;
    if (!parent || !('childNodes' in parent))
        return { ok: false, reason: '目标节点缺少父容器。' };
    const repTree = parseFragment(cleanReplacement);
    const newNodes = repTree.childNodes.filter(n => 'tagName' in n || n.nodeName === '#text');
    if (newNodes.length === 0)
        return { ok: false, reason: '替换后的局部 HTML 为空。' };
    for (const n of newNodes)
        n.parentNode = parent;
    const at = parent.childNodes.indexOf(target);
    if (at < 0)
        return { ok: false, reason: '目标节点不在父容器中。' };
    parent.childNodes.splice(at, 1, ...newNodes);
    const serialized = outer(root);
    try {
        checkFragment(serialized);
        return { ok: true, html: serialized };
    }
    catch (err) {
        const code = err instanceof Error ? err.message : 'invalid';
        return { ok: false, reason: code === 'too-large' ? '替换后该区块超出 100KB 大小限制，请精简内容。' : '替换后区块 HTML 结构校验未通过。' };
    }
}
/** Replace the `src` (and optional `alt`) of a targeted `<img>` inside a rich HTML block with a managed `asset:<id>` reference. */
export function replaceImageByPath(blockHtml, locator, assetId, alt) {
    const tree = parseFragment(blockHtml);
    const root = elementChildren(tree)[0];
    if (!root)
        return { ok: false, reason: '原图片所在区块无法解析。' };
    let img;
    if (locator) {
        const found = findElementByPath(root, locator.path);
        if (found && found.tagName.toLowerCase() === 'img')
            img = found;
    }
    else {
        const stack = [root];
        while (stack.length) {
            const el = stack.shift();
            if (el.tagName.toLowerCase() === 'img') {
                img = el;
                break;
            }
            stack.push(...elementChildren(el));
        }
    }
    if (!img)
        return { ok: false, reason: '未在目标区块中定位到要替换的 <img> 元素。' };
    const setAttr = (name, value) => {
        const existing = img.attrs.find(a => a.name.toLowerCase() === name);
        if (existing)
            existing.value = value;
        else
            img.attrs.push({ name, value });
    };
    setAttr('src', `asset:${assetId}`);
    if (alt !== undefined)
        setAttr('alt', alt);
    const serialized = outer(root);
    try {
        checkFragment(serialized);
        return { ok: true, html: serialized };
    }
    catch {
        return { ok: false, reason: '图片替换后区块 HTML 校验失败。' };
    }
}
/** Expand a `<table>` (including `colspan` / `rowspan`) into a 2D logical grid matrix. */
export function buildHtmlTableGrid(tableEl) {
    const rows = [];
    for (const child of elementChildren(tableEl)) {
        const tag = child.tagName.toLowerCase();
        if (tag === 'tr')
            rows.push(child);
        else if (tag === 'thead' || tag === 'tbody' || tag === 'tfoot') {
            for (const tr of elementChildren(child)) {
                if (tr.tagName.toLowerCase() === 'tr')
                    rows.push(tr);
            }
        }
    }
    const grid = Array.from({ length: rows.length }, () => []);
    let colCount = 0;
    for (let r = 0; r < rows.length; r++) {
        const tr = rows[r];
        let c = 0;
        for (const cell of elementChildren(tr)) {
            const tag = cell.tagName.toLowerCase();
            if (tag !== 'th' && tag !== 'td')
                continue;
            while (grid[r][c] !== undefined)
                c++;
            const colspan = Math.max(1, Number.parseInt(attr(cell, 'colspan') ?? '1', 10) || 1);
            const rowspan = Math.max(1, Number.parseInt(attr(cell, 'rowspan') ?? '1', 10) || 1);
            const entry = { cell, originRow: r, originCol: c, colspan, rowspan };
            for (let dr = 0; dr < rowspan; dr++) {
                if (!grid[r + dr])
                    grid[r + dr] = [];
                for (let dc = 0; dc < colspan; dc++) {
                    grid[r + dr][c + dc] = entry;
                }
            }
            c += colspan;
            if (c > colCount)
                colCount = c;
        }
    }
    return { rows, grid, colCount };
}
function locateTableElement(root, tablePath) {
    if (tablePath && tablePath.length > 0) {
        const el = findElementByPath(root, tablePath);
        return el?.tagName.toLowerCase() === 'table' ? el : undefined;
    }
    if (root.tagName.toLowerCase() === 'table')
        return root;
    const stack = [root];
    while (stack.length) {
        const el = stack.shift();
        if (el.tagName.toLowerCase() === 'table')
            return el;
        stack.push(...elementChildren(el));
    }
    return undefined;
}
function parseRowElement(rowHtml) {
    const trimmed = rowHtml.trim();
    const explicitTr = /^<tr[\s>]/i.test(trimmed);
    const wrapped = explicitTr ? `<table><tbody>${trimmed}</tbody></table>` : `<table><tbody><tr>${trimmed}</tr></tbody></table>`;
    const tree = parseFragment(wrapped);
    const table = elementChildren(tree)[0];
    if (!table)
        return null;
    const { rows } = buildHtmlTableGrid(table);
    const tr = rows[0];
    if (!tr)
        return null;
    const cells = elementChildren(tr).filter(el => el.tagName.toLowerCase() === 'th' || el.tagName.toLowerCase() === 'td');
    return { tr, cells, explicitTr };
}
function rowLogicalWidth(cells) {
    let width = 0;
    for (const cell of cells) {
        width += Math.max(1, Number.parseInt(attr(cell, 'colspan') ?? '1', 10) || 1);
    }
    return width;
}
/** Replace one row in a structured `table` block or a rich HTML `<table>`, checking column alignment. */
export function replaceTableRow(body, locator, replacementRowHtml, blockId) {
    const rowIndex = locator.rowIndex;
    if (rowIndex === undefined || rowIndex < 0)
        return { ok: false, reason: '缺少有效的目标行索引 rowIndex。' };
    const scoped = scopeBlockHtmlStyles(replacementRowHtml, blockId);
    if (!scoped.ok)
        return scoped;
    const baseHtml = body.kind === 'html' ? body.html : serialize(body);
    const tree = parseFragment(baseHtml);
    const root = elementChildren(tree)[0];
    if (!root)
        return { ok: false, reason: '表格区块 HTML 无法解析。' };
    const table = locateTableElement(root, locator.tablePath);
    if (!table)
        return { ok: false, reason: '未在目标区块中定位到 <table> 元素。' };
    const { rows } = buildHtmlTableGrid(table);
    const oldRow = rows[rowIndex];
    if (!oldRow)
        return { ok: false, reason: `目标第 ${rowIndex + 1} 行超出表格行数（共 ${rows.length} 行）。` };
    const oldCells = elementChildren(oldRow).filter(el => el.tagName.toLowerCase() === 'th' || el.tagName.toLowerCase() === 'td');
    const expectedWidth = rowLogicalWidth(oldCells);
    const parsedRow = parseRowElement(scoped.html);
    if (!parsedRow || parsedRow.cells.length === 0) {
        return { ok: false, reason: '替换行 HTML 中未找到有效的 <td>/<th> 单元格，请输出完整的 <tr>...</tr>。' };
    }
    const actualWidth = rowLogicalWidth(parsedRow.cells);
    if (actualWidth !== expectedWidth) {
        return {
            ok: false,
            reason: `表格行宽不匹配：原第 ${rowIndex + 1} 行共有 ${expectedWidth} 列，提交的新行有 ${actualWidth} 列（会导致表格错位跑版），请补齐或调整列数后重新提交。`,
        };
    }
    // Sanitize the full `<tr>` inside a table wrapper so `<tr>` attributes (`style`/`class`) and `<td>`/`<th>` are preserved.
    const wrappedClean = sanitizeFragment(`<table><tbody>${outer(parsedRow.tr)}</tbody></table>`);
    const cleanTree = parseFragment(wrappedClean);
    const cleanTable = elementChildren(cleanTree)[0];
    const cleanRow = cleanTable ? buildHtmlTableGrid(cleanTable).rows[0] : undefined;
    if (!cleanRow)
        return { ok: false, reason: '清洗后的表格行无效。' };
    // Preserve original `<tr>` attributes if caller didn't supply a styled `<tr>`.
    if (!parsedRow.explicitTr || cleanRow.attrs.length === 0) {
        cleanRow.attrs = oldRow.attrs.map(a => ({ ...a }));
    }
    const parent = oldRow.parentNode;
    const at = parent.childNodes.indexOf(oldRow);
    cleanRow.parentNode = parent;
    parent.childNodes.splice(at, 1, cleanRow);
    const nextHtml = outer(root);
    try {
        if (body.kind === 'table' && !styled(root) && !hasRich(root.childNodes)) {
            const parsed = parseHtml(nextHtml);
            if (parsed.length === 1)
                return { ok: true, body: validateBody(parsed[0]) };
        }
        checkFragment(nextHtml);
        return { ok: true, body: validateBody({ kind: 'html', html: nextHtml }) };
    }
    catch (err) {
        return { ok: false, reason: `表格行替换后校验失败：${err instanceof Error ? err.message : 'invalid'}` };
    }
}
/** Replace one logical column in a structured `table` block or a rich HTML `<table>`, preserving all other columns. */
export function replaceTableCol(body, locator, cells, blockId) {
    const colIndex = locator.colIndex;
    if (colIndex === undefined || colIndex < 0)
        return { ok: false, reason: '缺少有效的目标列索引 colIndex。' };
    const baseHtml = body.kind === 'html' ? body.html : serialize(body);
    const tree = parseFragment(baseHtml);
    const root = elementChildren(tree)[0];
    if (!root)
        return { ok: false, reason: '表格区块 HTML 无法解析。' };
    const table = locateTableElement(root, locator.tablePath);
    if (!table)
        return { ok: false, reason: '未在目标区块中定位到 <table> 元素。' };
    const { grid, colCount } = buildHtmlTableGrid(table);
    if (colIndex >= colCount) {
        return { ok: false, reason: `目标第 ${colIndex + 1} 列超出表格列数（共 ${colCount} 列）。` };
    }
    // Collect unique cells occupying `colIndex` in top-to-bottom order.
    const colCells = [];
    const seen = new Set();
    for (let r = 0; r < grid.length; r++) {
        const entry = grid[r]?.[colIndex];
        if (entry && !seen.has(entry.cell)) {
            seen.add(entry.cell);
            colCells.push(entry.cell);
        }
    }
    if (cells.length !== colCells.length) {
        return {
            ok: false,
            reason: `表格列单元格数量不匹配：原第 ${colIndex + 1} 列共有 ${colCells.length} 个单元格，但提交的 cells 数组有 ${cells.length} 项。请提供恰好 ${colCells.length} 项（按从上到下顺序对应每一行）。`,
        };
    }
    for (let i = 0; i < colCells.length; i++) {
        const targetCell = colCells[i];
        const raw = cells[i];
        const scoped = scopeBlockHtmlStyles(raw, blockId);
        if (!scoped.ok)
            return scoped;
        // Allow either full `<td>...</td>` or inner HTML/text for each cell.
        const trimmed = scoped.html.trim();
        let innerHtml = trimmed;
        const cellWrapMatch = /^<(?:th|td)(?:\s[^>]*)?>([\s\S]*)<\/(?:th|td)\s*>$/i.exec(trimmed);
        if (cellWrapMatch)
            innerHtml = cellWrapMatch[1] ?? '';
        const cleanCellWrap = sanitizeFragment(`<div>${innerHtml}</div>`);
        const cleanDiv = elementChildren(parseFragment(cleanCellWrap))[0];
        if (!cleanDiv)
            return { ok: false, reason: `第 ${i + 1} 个单元格内容清洗失败。` };
        for (const child of cleanDiv.childNodes)
            child.parentNode = targetCell;
        targetCell.childNodes = cleanDiv.childNodes;
    }
    const nextHtml = outer(root);
    try {
        if (body.kind === 'table' && !styled(root) && !hasRich(root.childNodes)) {
            const parsed = parseHtml(nextHtml);
            if (parsed.length === 1)
                return { ok: true, body: validateBody(parsed[0]) };
        }
        checkFragment(nextHtml);
        return { ok: true, body: validateBody({ kind: 'html', html: nextHtml }) };
    }
    catch (err) {
        return { ok: false, reason: `表格列替换后校验失败：${err instanceof Error ? err.message : 'invalid'}` };
    }
}
function resolveLooseTextHost(node) {
    const strict = textHostElement(node);
    if (strict)
        return strict;
    const parent = node.parentNode;
    if (parent && 'tagName' in parent) {
        const tag = parent.tagName.toLowerCase();
        if (tag !== 'style' && tag !== 'script')
            return parent;
    }
    return undefined;
}
function collectHtmlHostSlices(tree, start, end) {
    const rawGaps = [];
    let offset = 0;
    function walk(nodes) {
        for (const node of nodes) {
            if ('value' in node) {
                const len = node.value.length;
                const next = offset + len;
                if (next > start && offset < end) {
                    const sliceStart = Math.max(0, start - offset);
                    const sliceEnd = Math.min(len, end - offset);
                    const selected = node.value.slice(sliceStart, sliceEnd);
                    const host = resolveLooseTextHost(node);
                    if (host) {
                        rawGaps.push({
                            kind: 'text',
                            node,
                            prefix: node.value.slice(0, sliceStart),
                            suffix: node.value.slice(sliceEnd),
                            selected,
                            blank: selected.trim().length === 0,
                            host,
                        });
                    }
                }
                offset = next;
                continue;
            }
            if (!('tagName' in node))
                continue;
            const tag = node.tagName.toLowerCase();
            if (tag === 'style' || tag === 'script')
                continue;
            if (tag === 'br') {
                if (offset >= start && offset < end) {
                    const host = resolveLooseTextHost(node);
                    if (host)
                        rawGaps.push({ kind: 'br', node, host });
                }
                offset += 1;
                continue;
            }
            walk(node.childNodes);
        }
    }
    walk(tree.childNodes);
    const byHost = new Map();
    const hostOrder = [];
    for (const gap of rawGaps) {
        if (gap.kind === 'text' && !gap.blank && !byHost.has(gap.host)) {
            byHost.set(gap.host, []);
            hostOrder.push(gap.host);
        }
    }
    for (const gap of rawGaps) {
        const list = byHost.get(gap.host);
        if (list)
            list.push(gap);
    }
    return hostOrder.map(host => {
        const all = byHost.get(host);
        const firstNonBlank = all.findIndex(g => g.kind === 'text' && !g.blank);
        let lastNonBlank = all.length - 1;
        while (lastNonBlank > firstNonBlank && !(all[lastNonBlank].kind === 'text' && !all[lastNonBlank].blank)) {
            lastNonBlank--;
        }
        const gaps = all.slice(firstNonBlank, lastNonBlank + 1);
        let selectedText = '';
        let hasBr = false;
        for (const gap of gaps) {
            if (gap.kind === 'br') {
                selectedText += '\n';
                hasBr = true;
            }
            else {
                selectedText += gap.selected;
            }
        }
        return { host, gaps, selectedText, hasBr };
    });
}
function ancestorChainWithin(node, bound) {
    const chain = [];
    let cur = node.parentNode;
    while (cur && typeof cur === 'object' && 'tagName' in cur) {
        const el = cur;
        chain.push(el);
        if (el === bound)
            break;
        cur = el.parentNode;
    }
    return chain;
}
function lowestCommonAncestorWithin(nodes, bound) {
    if (nodes.length === 0)
        return bound;
    let common = ancestorChainWithin(nodes[0], bound).reverse();
    for (let i = 1; i < nodes.length; i++) {
        const next = ancestorChainWithin(nodes[i], bound).reverse();
        let k = 0;
        while (k < common.length && k < next.length && common[k] === next[k])
            k++;
        common = common.slice(0, k);
    }
    return common.at(-1) ?? bound;
}
function directChildAncestor(node, container) {
    let cur = node;
    while (cur) {
        if (cur.parentNode === container)
            return cur;
        const parent = cur.parentNode;
        if (!parent || !('tagName' in parent))
            return undefined;
        cur = parent;
    }
    return undefined;
}
function hasVisibleContentBefore(subtreeRoot, target) {
    let found = false;
    let hasContent = false;
    function walk(nodes) {
        for (const node of nodes) {
            if (found)
                return;
            if (node === target) {
                found = true;
                return;
            }
            if ('value' in node) {
                if (node.value.length > 0)
                    hasContent = true;
                continue;
            }
            if (!('tagName' in node))
                continue;
            const tag = node.tagName.toLowerCase();
            if (tag === 'img' || tag === 'br' || tag === 'svg') {
                hasContent = true;
                continue;
            }
            walk(node.childNodes);
        }
    }
    walk(subtreeRoot.childNodes);
    return hasContent;
}
function spliceNodesIntoHost(host, hostGaps, repNodes) {
    const nonBlank = hostGaps.filter((g) => g.kind === 'text' && !g.blank);
    if (nonBlank.length === 0)
        return;
    const carrier = nonBlank[0];
    const sharedParent = nonBlank.every(g => g.node.parentNode === carrier.node.parentNode);
    for (const gap of hostGaps) {
        if (gap.kind === 'br')
            detachNode(gap.node);
    }
    const trimTextGap = (gap, insertNodes) => {
        const parent = nodeParent(gap.node);
        check(parent, 'invalid');
        const at = parent.childNodes.indexOf(gap.node);
        check(at >= 0, 'invalid');
        const next = [];
        if (gap.prefix)
            next.push(defaultTreeAdapter.createTextNode(gap.prefix));
        if (insertNodes)
            next.push(...insertNodes);
        if (gap.suffix)
            next.push(defaultTreeAdapter.createTextNode(gap.suffix));
        for (const n of next)
            n.parentNode = parent;
        parent.childNodes.splice(at, 1, ...next);
    };
    if (sharedParent) {
        for (const gap of hostGaps) {
            if (gap.kind !== 'text')
                continue;
            trimTextGap(gap, gap === carrier ? repNodes : undefined);
        }
    }
    else {
        const lca = lowestCommonAncestorWithin(nonBlank.map(g => g.node), host);
        if (carrier.node.parentNode === lca) {
            for (const gap of hostGaps) {
                if (gap.kind !== 'text')
                    continue;
                trimTextGap(gap, gap === carrier ? repNodes : undefined);
            }
        }
        else {
            const branch = directChildAncestor(carrier.node, lca);
            const insertAfterBranch = Boolean(branch && 'tagName' in branch
                && (carrier.prefix.length > 0 || hasVisibleContentBefore(branch, carrier.node)));
            for (const gap of hostGaps) {
                if (gap.kind !== 'text')
                    continue;
                trimTextGap(gap);
            }
            if (branch) {
                const at = lca.childNodes.indexOf(branch);
                if (at >= 0) {
                    for (const n of repNodes)
                        n.parentNode = lca;
                    lca.childNodes.splice(insertAfterBranch ? at + 1 : at, 0, ...repNodes);
                }
            }
        }
    }
    pruneEmptyInlines(host);
    if (isEmptyInline(host))
        detachNode(host);
}
function convertNewlinesToBreaksInFragment(nodes) {
    const out = [];
    for (const node of nodes) {
        if ('value' in node) {
            if (node.value.includes('\n')) {
                out.push(...replacementNodes(node.value, true));
            }
            else {
                out.push(node);
            }
            continue;
        }
        if ('tagName' in node) {
            const tag = node.tagName.toLowerCase();
            if (tag !== 'pre' && tag !== 'style' && tag !== 'script') {
                const nextChildren = convertNewlinesToBreaksInFragment(node.childNodes);
                for (const c of nextChildren)
                    c.parentNode = node;
                node.childNodes = nextChildren;
            }
        }
        out.push(node);
    }
    return out;
}
const BLOCK_CONTAINER_TAGS = new Set(['ul', 'ol', 'div', 'section', 'article', 'dl', 'tbody', 'thead', 'tfoot', 'tr']);
const BLOCK_TEXT_WRAPPER_TAGS = new Set([
    'p', 'li', 'div', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'td', 'th', 'dt', 'dd', 'blockquote', 'figcaption',
]);
const INLINE_STYLE_PROPS = new Set([
    'color', 'background', 'background-color', 'font-size', 'font-weight', 'font-style',
    'font-family', 'text-decoration', 'text-decoration-color', 'text-decoration-line',
    'text-decoration-style', 'text-decoration-thickness', 'letter-spacing', 'opacity',
]);
function filterInlineTextCss(styleValue) {
    if (!styleValue)
        return '';
    const kept = [];
    for (const decl of styleValue.split(';')) {
        const colon = decl.indexOf(':');
        if (colon <= 0)
            continue;
        const prop = decl.slice(0, colon).trim().toLowerCase();
        const val = decl.slice(colon + 1).trim();
        if (val && INLINE_STYLE_PROPS.has(prop))
            kept.push(`${prop}:${val}`);
    }
    return kept.join(';');
}
function wrapInnerWithStyle(innerHtml, outerStyle, itemStyle) {
    const parts = [filterInlineTextCss(outerStyle), filterInlineTextCss(itemStyle)].filter(Boolean);
    if (parts.length === 0)
        return innerHtml;
    return `<span style="${escape(parts.join(';'))}">${innerHtml}</span>`;
}
function unwrapBlockItemHtml(el, inheritedStyle) {
    const inner = el.childNodes.map(outer).join('');
    return wrapInnerWithStyle(inner, inheritedStyle, attr(el, 'style'));
}
function isWhitespaceTextNode(node) {
    return 'value' in node && node.value.trim().length === 0;
}
function splitNodesByLineBreaks(nodes) {
    const buckets = [];
    let current = '';
    const flush = () => {
        const trimmed = current.trim();
        if (trimmed.length > 0)
            buckets.push(trimmed);
        current = '';
    };
    for (const node of nodes) {
        if ('value' in node) {
            if (node.value.includes('\n')) {
                const parts = node.value.split('\n');
                for (let i = 0; i < parts.length; i++) {
                    if (i > 0)
                        flush();
                    current += escape(parts[i]);
                }
            }
            else {
                current += escape(node.value);
            }
            continue;
        }
        if ('tagName' in node && node.tagName.toLowerCase() === 'br') {
            flush();
            continue;
        }
        current += outer(node);
    }
    flush();
    return buckets;
}
function wrapHtmlWithElements(wrappers, innerHtml) {
    let html = innerHtml;
    for (let i = wrappers.length - 1; i >= 0; i--) {
        const el = wrappers[i];
        const attrs = el.attrs.map(a => ` ${a.name}="${escape(a.value)}"`).join('');
        html = `<${el.tagName}${attrs}>${html}</${el.tagName}>`;
    }
    return html;
}
function splitHtmlForHosts(nodes, hostSlices) {
    const count = hostSlices.length;
    const sig = nodes.filter(n => !isWhitespaceTextNode(n));
    if (sig.length === 0)
        return undefined;
    // Strategy 1: Single block container (e.g. `<ul><li>...</li>...</ul>` or `<div><p>...</p>...</div>`) wrapping N items.
    if (sig.length === 1 && 'tagName' in sig[0]) {
        const container = sig[0];
        const tag = container.tagName.toLowerCase();
        if (BLOCK_CONTAINER_TAGS.has(tag)) {
            const innerSig = container.childNodes.filter(n => !isWhitespaceTextNode(n));
            if (innerSig.length === count && innerSig.every((n) => 'tagName' in n)) {
                const containerStyle = attr(container, 'style');
                return innerSig.map(el => unwrapBlockItemHtml(el, containerStyle));
            }
        }
    }
    // Strategy 2: N sibling block items (e.g. `<li>...</li><li>...</li>` or `<p>...</p><p>...</p>`).
    if (sig.length === count && sig.every((n) => 'tagName' in n && BLOCK_TEXT_WRAPPER_TAGS.has(n.tagName.toLowerCase()))) {
        return sig.map(el => unwrapBlockItemHtml(el));
    }
    // Strategy 3: Inline HTML separated by `\n` or `<br>` into N non-empty lines
    // (e.g. `<span style="color:#6b7280">项1</span>\n<span style="color:#6b7280">项2</span>`).
    const topLines = splitNodesByLineBreaks(nodes);
    if (topLines.length === count)
        return topLines;
    // Strategy 4: Single (possibly nested) inline wrapper around multi-line or concatenated text
    // (e.g. `<span style="color:#6b7280">项1\n项2\n项3</span>` or minified `<span style="...">项1项2项3</span>`).
    if (sig.length === 1 && 'tagName' in sig[0]) {
        const wrappers = [];
        let cur = sig[0];
        while (INLINE_TAGS.has(cur.tagName.toLowerCase()) && cur.tagName.toLowerCase() !== 'br' && cur.tagName.toLowerCase() !== 'img') {
            wrappers.push(cur);
            const innerSig = cur.childNodes.filter(n => !isWhitespaceTextNode(n));
            if (innerSig.length === 1 && 'tagName' in innerSig[0] && INLINE_TAGS.has(innerSig[0].tagName.toLowerCase())
                && innerSig[0].tagName.toLowerCase() !== 'br' && innerSig[0].tagName.toLowerCase() !== 'img') {
                cur = innerSig[0];
                continue;
            }
            break;
        }
        if (wrappers.length > 0) {
            const innerNodes = wrappers.at(-1).childNodes;
            const innerLines = splitNodesByLineBreaks(innerNodes);
            if (innerLines.length === count) {
                return innerLines.map(line => wrapHtmlWithElements(wrappers, line));
            }
            // Minified HTML fallback: if the model wrapped the exact concatenated text with no newlines.
            if (innerNodes.every(n => 'value' in n)) {
                const plainInner = normalizeViewText(innerNodes.map(n => ('value' in n ? n.value : '')).join(''));
                const concatTight = normalizeViewText(hostSlices.map(s => s.selectedText.trim()).join(''));
                const concatSpaced = normalizeViewText(hostSlices.map(s => s.selectedText.trim()).join(' '));
                if (plainInner.length > 0 && (plainInner === concatTight || plainInner === concatSpaced)) {
                    return hostSlices.map(s => wrapHtmlWithElements(wrappers, escape(s.selectedText.trim())));
                }
            }
        }
    }
    // Strategy 5: N sibling inline elements without separator (e.g. `<span>项1</span><span>项2</span><span>项3</span>`).
    if (sig.length === count && sig.every((n) => 'tagName' in n)) {
        return sig.map(el => outer(el));
    }
    return undefined;
}
function parseCleanInlineNodes(html, preserveNewlinesAsBr) {
    const frag = parseFragment(html);
    const hasBr = /<br\b/i.test(html);
    const nodes = frag.childNodes;
    return preserveNewlinesAsBr && !hasBr ? convertNewlinesToBreaksInFragment(nodes) : nodes;
}
function leafRangeHasBreak(leaf, anchor) {
    let offset = 0;
    for (const run of leaf.runs) {
        const next = offset + ('text' in run ? run.text.length : 1);
        if (next > anchor.start && offset < anchor.end && 'break' in run)
            return true;
        offset = next;
    }
    return false;
}
/** Sanitize and scope an inline HTML fragment for splicing into a text range. */
export function prepareInlineHtmlFragment(inlineHtml, blockId) {
    const scoped = scopeBlockHtmlStyles(inlineHtml, blockId);
    if (!scoped.ok)
        return scoped;
    try {
        const cleanWrap = sanitizeFragment(`<div>${scoped.html}</div>`);
        const container = elementChildren(parseFragment(cleanWrap))[0];
        if (!container)
            return { ok: false, reason: '行内 HTML 片段清洗后为空。' };
        const sig = container.childNodes.filter(n => !isWhitespaceTextNode(n));
        if (sig.length === 1 && 'tagName' in sig[0] && BLOCK_TEXT_WRAPPER_TAGS.has(sig[0].tagName.toLowerCase())) {
            return { ok: true, html: unwrapBlockItemHtml(sig[0]) };
        }
        return { ok: true, html: container.childNodes.map(outer).join('') };
    }
    catch (err) {
        return { ok: false, reason: `行内样式替换失败：${err instanceof Error ? err.message : 'invalid'}` };
    }
}
/** Splice a placeholder slot into one leaf of a structured block, returning the slot mapping. */
export function spliceStructuredLeafInlineSlot(body, anchor, cleanInlineHtml) {
    const leaf = leaves(body).find(l => l.id === anchor.leafId);
    if (!leaf)
        return { ok: false, reason: '未找到目标文本叶子节点。' };
    const hadBreak = body.kind !== 'code' && leafRangeHasBreak(leaf, anchor);
    const finalInlineHtml = hadBreak && !/<br\b/i.test(cleanInlineHtml) && cleanInlineHtml.includes('\n')
        ? parseCleanInlineNodes(cleanInlineHtml, true).map(outer).join('')
        : cleanInlineHtml;
    const marker = `__MS_INLINE_SLOT_${docId().replace(/-/g, '')}__`;
    splice(leaf, anchor, marker);
    return { ok: true, marker, html: finalInlineHtml };
}
/** Finalize a structured block with one or more spliced inline-HTML slots into a validated HTML block. */
export function finalizeStructuredInlineSlots(body, slots) {
    try {
        let nextHtml = serialize(body);
        for (const [marker, html] of slots) {
            nextHtml = nextHtml.replace(marker, () => html);
        }
        checkFragment(nextHtml);
        return { ok: true, body: validateBody({ kind: 'html', html: nextHtml }) };
    }
    catch (err) {
        return { ok: false, reason: `行内样式替换失败：${err instanceof Error ? err.message : 'invalid'}` };
    }
}
/**
 * Upgrade a selected text range inside a structured paragraph/heading/quote/list/table
 * or HTML block by splicing sanitized inline HTML at `[start, end)`.
 */
export function spliceTextAsInlineHtml(body, anchor, inlineHtml, blockId) {
    const scoped = scopeBlockHtmlStyles(inlineHtml, blockId);
    if (!scoped.ok)
        return scoped;
    try {
        if (body.kind === 'html') {
            const cleanWrap = sanitizeFragment(`<div>${scoped.html}</div>`);
            const container = elementChildren(parseFragment(cleanWrap))[0];
            if (!container)
                return { ok: false, reason: '行内样式替换失败：提交的 HTML 片段为空。' };
            // Separate any scoped `<style>` blocks so they attach to the block root without interfering with text host matching.
            const styleNodes = [];
            const contentNodes = [];
            for (const child of container.childNodes) {
                if ('tagName' in child && child.tagName.toLowerCase() === 'style')
                    styleNodes.push(child);
                else
                    contentNodes.push(child);
            }
            const tree = parseFragment(body.html);
            const hostSlices = collectHtmlHostSlices(tree, anchor.start, anchor.end);
            if (hostSlices.length === 0) {
                return { ok: false, reason: '行内样式替换失败：未在目标 HTML 区块中定位到选区对应的文本节点。' };
            }
            if (hostSlices.length === 1) {
                const slice = hostSlices[0];
                const sig = contentNodes.filter(n => !isWhitespaceTextNode(n));
                const singleHtml = sig.length === 1 && 'tagName' in sig[0] && BLOCK_TEXT_WRAPPER_TAGS.has(sig[0].tagName.toLowerCase())
                    ? unwrapBlockItemHtml(sig[0])
                    : contentNodes.map(outer).join('');
                const preserveBreaks = slice.host.tagName.toLowerCase() !== 'pre' && slice.hasBr;
                spliceNodesIntoHost(slice.host, slice.gaps, parseCleanInlineNodes(singleHtml, preserveBreaks));
            }
            else {
                const perHostHtml = splitHtmlForHosts(contentNodes, hostSlices);
                if (!perHostHtml) {
                    return {
                        ok: false,
                        reason: `行内样式替换失败：当前选区跨越了 ${hostSlices.length} 个独立元素（如列表项/段落/卡片），无法用单段内容合并替换。请按原有的 ${hostSlices.length} 条逐行输出（每条之间用换行或 <br> 分隔，例如 <span style="...">第1条</span>\\n<span style="...">第2条</span>），以保留原有结构。`,
                    };
                }
                for (let i = 0; i < hostSlices.length; i++) {
                    const slice = hostSlices[i];
                    const preserveBreaks = slice.host.tagName.toLowerCase() !== 'pre' && slice.hasBr;
                    spliceNodesIntoHost(slice.host, slice.gaps, parseCleanInlineNodes(perHostHtml[i], preserveBreaks));
                }
            }
            if (styleNodes.length > 0) {
                const rootEl = elementChildren(tree)[0];
                if (rootEl) {
                    for (const st of styleNodes)
                        st.parentNode = rootEl;
                    rootEl.childNodes.unshift(...styleNodes);
                }
            }
            const roots = tree.childNodes.filter(node => 'tagName' in node || node.nodeName === '#text');
            const nextHtml = roots.map(node => outer(node)).join('');
            checkFragment(nextHtml);
            return { ok: true, body: validateBody({ kind: 'html', html: nextHtml }) };
        }
        const prepared = prepareInlineHtmlFragment(inlineHtml, blockId);
        if (!prepared.ok)
            return prepared;
        const cloned = structuredClone(body);
        const slot = spliceStructuredLeafInlineSlot(cloned, anchor, prepared.html);
        if (!slot.ok)
            return slot;
        return finalizeStructuredInlineSlots(cloned, new Map([[slot.marker, slot.html]]));
    }
    catch (err) {
        return { ok: false, reason: `行内样式替换失败：${err instanceof Error ? err.message : 'invalid'}` };
    }
}
function normalizeViewText(text) {
    return text.replace(/\s+/g, ' ').trim();
}
function bodyViewText(body) {
    if (body.kind === 'html') {
        if (/^<style[\s>]/i.test(body.html))
            return '';
        return normalizeViewText(htmlBlockText(body.html));
    }
    return normalizeViewText(leaves(body).map(leafText).join(' '));
}
/**
 * Verify that a fallback whole-document regeneration (`mode: "regenerate"`)
 * did not drop or alter non-adjusted regions' rendered text or managed images.
 */
export function verifyNonAdjustedPreserved(oldDoc, newBodies, editedBlockIds) {
    const newCorpus = normalizeViewText(newBodies.map(bodyViewText).filter(Boolean).join(' '));
    const newAssets = new Set(extractManagedAssets(newBodies));
    const missingTexts = [];
    const missingAssets = [];
    for (const block of oldDoc.blocks) {
        if (editedBlockIds.has(block.id))
            continue;
        const text = bodyViewText(block);
        if (text.length >= 2 && !newCorpus.includes(text)) {
            missingTexts.push(text.slice(0, 60));
        }
        for (const assetId of extractManagedAssets([block])) {
            if (!newAssets.has(assetId))
                missingAssets.push(assetId);
        }
    }
    if (missingTexts.length === 0 && missingAssets.length === 0) {
        return { ok: true };
    }
    const details = [];
    if (missingTexts.length > 0) {
        const preview = missingTexts.slice(0, 5).map(t => `「${t}${t.length >= 60 ? '…' : ''}」`).join('、');
        details.push(`非调整区有 ${missingTexts.length} 处正文内容丢失或被擅自改写：${preview}`);
    }
    if (missingAssets.length > 0) {
        details.push(`非调整区有 ${missingAssets.length} 张既有图片资产丢失（请使用 <img src="asset:${missingAssets[0]}"> 保留原图）`);
    }
    return {
        ok: false,
        missingTexts,
        missingAssets,
        reason: `【非调整区视图保全校验未通过，未写入文档】整篇重生成不得丢失或修改非调整区内容：\n${details.map((d, i) => `${i + 1}. ${d}`).join('\n')}\n请原样保留上述非调整区内容后重新调用 matrix_studio_edit_doc。`,
    };
}
//# sourceMappingURL=doc-sanitize.js.map