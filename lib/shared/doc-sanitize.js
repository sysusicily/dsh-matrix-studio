import { defaultTreeAdapter, parseFragment, serializeOuter } from 'parse5';
import { BLOCK_BYTES, DOC_BYTES, MAX_RANGES, docId, exact, fits, isDocId, isRevision, leaves, leafText, parseProposal, } from './doc.js';
export { leaves, leafText };
const encoder = new TextEncoder();
/**
 * The XHTML namespace every element in a stored fragment belongs to.
 * parse5's `NS` enum is not re-exported from its root entry, so the value is
 * spelled here and given the parameter's own type.
 */
const NS = 'http://www.w3.org/1999/xhtml';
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
    try {
        const url = new URL(raw);
        if (url.protocol === 'http:' || url.protocol === 'https:' || url.protocol === 'mailto:')
            return url.href;
    }
    catch { /* Invalid links are unwrapped during HTML import. */ }
}
function same(a, b) {
    return a.type === b.type && (a.type !== 'link' || (b.type === 'link' && a.href === b.href && a.title === b.title));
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
        check(exact(raw, ['id', 'runs']) && isDocId(raw.id) && !ids.has(raw.id) && Array.isArray(raw.runs));
        ids.add(raw.id);
        nodes += raw.runs.length + 1;
        check(nodes <= 50000, 'too-large');
        const runs = [];
        for (const run of raw.runs) {
            if (exact(run, ['break']) && run.break === true)
                runs.push({ break: true });
            else {
                check(exact(run, ['text', 'marks']) && Array.isArray(run.marks) && run.marks.length <= 6);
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
        return { id: raw.id, runs };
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
        default: throw Error('invalid');
    }
    check(fits(canonical(body), BLOCK_BYTES), 'too-large');
    return body;
}
function escape(text) {
    return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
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
            return `<${tags[m.type]}>${text}</${tags[m.type]}>`;
        }, escape(run.text));
    }).join('');
}
function figure(body, src) {
    return `<figure><img src="${escape(src)}" alt="${escape(body.alt)}"><figcaption>${inline(body.caption)}</figcaption></figure>`;
}
function canonical(body) {
    // Account for both alt and caption even when no image bytes are being exported.
    return body.kind === 'image' ? figure(body, '') : serialize(body);
}
function serialize(body, assetUrl) {
    switch (body.kind) {
        case 'hr': return '<hr>';
        case 'html': return body.html;
        case 'paragraph': return `<p>${inline(body.leaf)}</p>`;
        case 'heading': return `<h${body.level}>${inline(body.leaf)}</h${body.level}>`;
        case 'quote': return `<blockquote>${inline(body.leaf)}</blockquote>`;
        case 'code': return `<pre><code>${inline(body.leaf)}</code></pre>`;
        case 'list': {
            const tag = body.ordered ? 'ol' : 'ul';
            return `<${tag}>${body.items.map(item => `<li>${inline(item)}</li>`).join('')}</${tag}>`;
        }
        case 'table':
            return '<table>' + body.rows.map((row, i) => {
                const tag = body.headers && !i ? 'th' : 'td';
                return `<tr>${row.map(cell => `<${tag}>${inline(cell)}</${tag}>`).join('')}</tr>`;
            }).join('') + '</table>';
        case 'image': {
            const src = assetUrl?.(body.assetId);
            if (!src || !/^(?:data:image\/(?:png|jpeg|webp);base64,|blob:)/i.test(src)) {
                return `<p>${inline(body.caption) || escape(body.alt)}</p>`;
            }
            return figure(body, src);
        }
    }
}
export function renderBody(body, assetUrl) {
    return serialize(validateBody(body), assetUrl);
}
/**
 * The standalone page, styled for reading.
 *
 * Designed like a modern browser HTML document preview: a soft neutral studio
 * backdrop, an elevated paper sheet with generous editorial margins, subtle
 * metadata header, a responsive outline when headings exist, and refined tables,
 * callouts, and code blocks. Pure HTML + CSS (no scripts) so it renders
 * identically in both a sandboxed iframe and "Open in browser".
 */
const css = `
:root{
  color-scheme:light;
  --doc-canvas:#f4f6fa;--doc-paper:#ffffff;
  --doc-ink:#181c24;--doc-ink-soft:#475569;--doc-ink-faint:#64748b;
  --doc-line:#e2e8f0;--doc-wash:#f8fafc;--doc-accent:#2563eb;
  --doc-accent-soft:rgba(37,99,235,.08);
  --doc-shadow:0 1px 2px rgba(15,23,42,.04),0 18px 42px -24px rgba(15,23,42,.14);
}
:root[data-doc-theme="dark"]{
  color-scheme:dark;
  --doc-canvas:#0d1017;--doc-paper:#161b24;
  --doc-ink:#e5e7eb;--doc-ink-soft:#9ca3af;--doc-ink-faint:#6b7280;
  --doc-line:#262c38;--doc-wash:#1d2330;--doc-accent:#60a5fa;
  --doc-accent-soft:rgba(96,165,250,.12);
  --doc-shadow:0 1px 2px rgba(0,0,0,.35),0 22px 48px -24px rgba(0,0,0,.65);
}
@media (prefers-color-scheme:dark){
  :root:not([data-doc-theme]){
    color-scheme:dark;
    --doc-canvas:#0d1017;--doc-paper:#161b24;
    --doc-ink:#e5e7eb;--doc-ink-soft:#9ca3af;--doc-ink-faint:#6b7280;
    --doc-line:#262c38;--doc-wash:#1d2330;--doc-accent:#60a5fa;
    --doc-accent-soft:rgba(96,165,250,.12);
    --doc-shadow:0 1px 2px rgba(0,0,0,.35),0 22px 48px -24px rgba(0,0,0,.65);
  }
}
*{box-sizing:border-box}
html{
  background:var(--doc-canvas);scroll-behavior:smooth;
}
body{
  margin:0;min-height:100vh;color:var(--doc-ink);overflow-wrap:anywhere;
  background:
    radial-gradient(85% 380px at 50% -60px,var(--doc-accent-soft),transparent 70%),
    var(--doc-canvas);
  font:16px/1.82 -apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Hiragino Sans GB","Microsoft YaHei","Noto Sans SC",sans-serif;
  -webkit-font-smoothing:antialiased;text-rendering:optimizeLegibility;
}
.doc-shell{
  max-width:1120px;margin:0 auto;
  padding:clamp(16px,3.6vw,44px) clamp(12px,3vw,32px) 64px;
}
.doc-toc{display:none}
.doc-sheet{
  max-width:820px;width:100%;margin:0 auto;
  background:var(--doc-paper);border:1px solid var(--doc-line);border-radius:16px;
  padding:clamp(24px,4.8vw,52px) clamp(20px,5.4vw,58px);
  box-shadow:var(--doc-shadow);
}
.doc-meta{
  display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;
  padding-bottom:14px;margin-bottom:22px;border-bottom:1px solid var(--doc-line);
  font-size:12.5px;color:var(--doc-ink-faint);
}
.doc-badge{
  display:inline-flex;align-items:center;padding:2px 8px;border-radius:999px;
  background:var(--doc-accent-soft);color:var(--doc-accent);
  font:600 10.5px/1.5 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;letter-spacing:.06em;
}
.doc-toc-inline{
  margin:0 0 22px;padding:10px 14px;border:1px solid var(--doc-line);border-radius:10px;
  background:var(--doc-wash);font-size:13.5px;
}
.doc-toc-inline summary{
  cursor:pointer;font-weight:600;color:var(--doc-ink-soft);user-select:none;
}
.doc-toc-links{display:flex;flex-direction:column;gap:4px;margin-top:10px;padding-top:8px;border-top:1px solid var(--doc-line)}
.doc-toc a,.doc-toc-links a{
  display:block;padding:4px 8px;border-radius:7px;border-bottom:0;
  color:var(--doc-ink-soft);text-decoration:none;font-size:13px;line-height:1.45;
  overflow:hidden;text-overflow:ellipsis;white-space:nowrap;
}
.doc-toc a:hover,.doc-toc-links a:hover{color:var(--doc-accent);background:var(--doc-accent-soft)}
.doc-toc a[data-lv="2"],.doc-toc-links a[data-lv="2"]{padding-left:14px}
.doc-toc a[data-lv="3"],.doc-toc-links a[data-lv="3"]{padding-left:26px;font-size:12.5px;color:var(--doc-ink-faint)}
@media (min-width:1100px){
  .doc-shell[data-toc="true"]{
    display:grid;grid-template-columns:224px minmax(0,1fr);
    gap:clamp(22px,3vw,42px);align-items:start;
  }
  .doc-toc{
    display:flex;flex-direction:column;gap:2px;position:sticky;top:28px;
    max-height:calc(100vh - 56px);overflow-y:auto;padding:14px 10px;
    border-radius:12px;background:color-mix(in srgb,var(--doc-paper) 75%,transparent);
    border:1px solid var(--doc-line);backdrop-filter:blur(8px);
  }
  .doc-toc-label{
    padding:0 8px 8px;margin-bottom:4px;border-bottom:1px solid var(--doc-line);
    font-size:11px;font-weight:650;letter-spacing:.08em;text-transform:uppercase;color:var(--doc-ink-faint);
  }
  .doc-toc-inline{display:none}
  .doc-shell[data-toc="true"] .doc-sheet{margin:0}
}
.doc-content>:first-child{margin-top:0}
.doc-anchor{display:block;height:0;scroll-margin-top:24px}
.doc-doc-title{margin-top:0}
p{margin:0 0 1.08em}
h1,h2,h3,h4,h5,h6{
  color:var(--doc-ink);font-weight:660;line-height:1.34;letter-spacing:-.014em;
  margin:2em 0 .68em;scroll-margin-top:24px;
}
h1{font-size:clamp(1.68rem,3.2vw,2.15rem);margin-top:0;letter-spacing:-.022em;line-height:1.25}
h2{font-size:1.36rem;padding-bottom:.42rem;border-bottom:1px solid var(--doc-line);margin-top:2.35em}
h3{font-size:1.14rem;margin-top:1.75em}
h4{font-size:1.01rem}
h5,h6{font-size:.95rem;color:var(--doc-ink-soft)}
ul,ol{margin:0 0 1.15em;padding-left:1.45em}
li{margin:.36em 0}
li::marker{color:var(--doc-ink-faint)}
blockquote{
  margin:1.5em 0;padding:.9em 1.2em;border-left:3.5px solid var(--doc-accent);border-radius:0 10px 10px 0;
  background:var(--doc-accent-soft);color:var(--doc-ink-soft);
}
blockquote>:last-child{margin-bottom:0}
a{color:var(--doc-accent);text-decoration:none;border-bottom:1px solid color-mix(in srgb,var(--doc-accent) 35%,transparent)}
a:hover{border-bottom-color:var(--doc-accent)}
strong{font-weight:650}
mark{background:color-mix(in srgb,var(--doc-accent) 18%,transparent);color:inherit;padding:.05em .2em;border-radius:4px}
code{
  padding:.14em .4em;border-radius:6px;background:var(--doc-wash);border:1px solid var(--doc-line);
  font:.875em/1.55 ui-monospace,SFMono-Regular,"SF Mono",Menlo,Consolas,monospace;overflow-wrap:anywhere;
}
pre{
  margin:1.4em 0;padding:1rem 1.2rem;overflow-x:auto;border:1px solid var(--doc-line);border-radius:12px;
  background:var(--doc-wash);font:13.5px/1.68 ui-monospace,SFMono-Regular,"SF Mono",Menlo,Consolas,monospace;
  white-space:pre-wrap;word-break:break-word;
}
pre code{padding:0;background:none;border:0;font:inherit}
table{
  width:100%;margin:1.55em 0;border-collapse:separate;border-spacing:0;font-size:.93em;
  border:1px solid var(--doc-line);border-radius:10px;overflow:hidden;
  box-shadow:0 1px 2px rgba(15,23,42,.03);
}
th,td{padding:.68em .95em;text-align:left;vertical-align:top;border-bottom:1px solid var(--doc-line)}
th+th,td+td{border-left:1px solid color-mix(in srgb,var(--doc-line) 65%,transparent)}
tr:last-child td{border-bottom:0}
th{background:var(--doc-wash);font-weight:620;font-size:.9em;color:var(--doc-ink-soft)}
tr:hover td{background:color-mix(in srgb,var(--doc-wash) 70%,transparent)}
img{display:block;max-width:100%;height:auto;margin:1.8em auto;border-radius:10px;border:1px solid var(--doc-line)}
figure{margin:1.9em 0;text-align:center}
figure img{margin:0 auto}
figcaption{margin-top:.65em;font-size:.88em;line-height:1.6;color:var(--doc-ink-faint)}
details:not(.doc-toc-inline){
  margin:1.25em 0;padding:.75em 1.05em;border:1px solid var(--doc-line);border-radius:10px;background:var(--doc-wash);
}
details:not(.doc-toc-inline)>summary{cursor:pointer;font-weight:600;color:var(--doc-ink)}
hr{
  margin:2.4em auto;height:1px;border:0;
  background:linear-gradient(90deg,transparent,var(--doc-line) 18%,var(--doc-line) 82%,transparent);
}
sub,sup{font-size:.75em;line-height:0}
::selection{background:color-mix(in srgb,var(--doc-accent) 22%,transparent)}
@media (max-width:560px){
  .doc-shell{padding:10px 8px 40px}
  .doc-sheet{padding:20px 16px;border-radius:12px}
  body{font-size:15.5px}
  h1{font-size:1.54rem}
  h2{font-size:1.24rem}
  pre{font-size:12.5px;padding:.8rem .9rem}
  th,td{padding:.5em .65em}
}
@media print{
  body{background:#fff}
  .doc-shell{max-width:none;padding:0}
  .doc-toc,.doc-toc-inline,.doc-meta{display:none!important}
  .doc-sheet{max-width:none;border:0;border-radius:0;padding:0;box-shadow:none}
  a{color:inherit;border-bottom:0}
  h2{break-after:avoid}
  pre,blockquote,figure,table{break-inside:avoid}
}
`;
export function renderDocument(doc, title, assetUrl) {
    check(doc.blocks.length <= 2000, 'too-large');
    let bytes = 0;
    let total = 0;
    let words = 0;
    const toc = [];
    const html = doc.blocks.map(block => {
        const body = validateBody(block);
        const base = canonical(body);
        bytes += encoder.encode(base).length;
        check(bytes <= DOC_BYTES, 'too-large');
        let output = body.kind === 'image' ? serialize(body, assetUrl) : base;
        const plain = body.kind === 'html'
            ? body.html.replace(/<[^>]+>/g, ' ')
            : leaves(body).map(leafText).join(' ');
        words += plain.replace(/\s+/g, '').length;
        if (body.kind === 'heading' && (body.level === 1 || body.level === 2 || body.level === 3)) {
            const headingText = leafText(body.leaf).trim();
            if (headingText.length > 0) {
                const id = `sec-${toc.length + 1}`;
                toc.push({ id, level: body.level, text: headingText });
                output = `<span id="${id}" class="doc-anchor"></span>${output}`;
            }
        }
        total += encoder.encode(output).length;
        check(total <= 48 * 1024 * 1024, 'too-large');
        return output;
    }).join('');
    const zhDoc = doc.lang.toLowerCase().startsWith('zh');
    const minutes = Math.max(1, Math.ceil(words / 400));
    const first = doc.blocks[0];
    const hasLeadH1 = first?.kind === 'heading' && first.level === 1 && leafText(first.leaf).trim().length > 0;
    const hasToc = toc.length >= 2;
    const tocLinks = toc.map(item => `<a href="#${item.id}" data-lv="${item.level}">${escape(item.text)}</a>`).join('');
    const sidebarToc = hasToc
        ? `<nav class="doc-toc" aria-label="${zhDoc ? '文档目录' : 'Table of contents'}"><div class="doc-toc-label">${zhDoc ? '目录大纲' : 'Contents'}</div>${tocLinks}</nav>`
        : '';
    const inlineToc = hasToc
        ? `<details class="doc-toc-inline"><summary>${zhDoc ? `目录大纲 · ${toc.length} 节` : `Contents · ${toc.length} sections`}</summary><div class="doc-toc-links">${tocLinks}</div></details>`
        : '';
    const meta = `<header class="doc-meta"><span class="doc-badge">HTML</span><span>${zhDoc ? `约 ${minutes} 分钟阅读 · ${words} 字` : `${minutes} min read · ${words} chars`}</span></header>`;
    const leadTitle = !hasLeadH1 && title.trim().length > 0
        ? `<h1 class="doc-doc-title">${escape(title)}</h1>`
        : '';
    const shell = `<div class="doc-shell" data-toc="${hasToc ? 'true' : 'false'}">${sidebarToc}<article class="doc-sheet">${meta}${leadTitle}${inlineToc}<div class="doc-content">${html}</div></article></div>`;
    const result = `<!doctype html><html lang="${escape(doc.lang)}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${escape(title)}</title><style>${css}</style></head><body>${shell}</body></html>`;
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
const blocked = new Set(('script style iframe frame frameset object embed applet param noscript template '
    + 'svg math video audio canvas source track head title link meta base html body').split(' '));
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
 * the standard vocabulary. A subtree containing any of them is kept whole as an
 * `html` block instead of being flattened, which is what makes "any standard
 * tag" true without pretending the structured model can address character
 * offsets inside, say, a definition list or a set of form controls.
 */
const richInline = new Set(('mark sub sup kbd samp var abbr cite q dfn time small big bdi bdo ruby rt rp '
    + 'wbr span label output meter progress data').split(' '));
const richBlock = new Set(('dl dt dd figure figcaption details summary dialog fieldset legend '
    + 'form input button select option optgroup textarea datalist dialog menu').split(' '));
/**
 * Attributes a stored fragment may carry, per tag plus the global set.
 *
 * Deliberately absent everywhere: `style`, `class`, `id`, `data-*`, and every
 * `on*` handler. Markup that reaches a document comes from a model or a
 * clipboard, so presentation is the stylesheet's business and identity is the
 * editor's — neither is a claim an author's HTML may make.
 */
const globalAttrs = new Set('lang dir title role aria-label aria-hidden'.split(' '));
const tagAttrs = new Map([
    ['a', new Set('href rel target hreflang type'.split(' '))],
    ['ol', new Set('start reversed type'.split(' '))],
    ['ul', new Set(['type'])],
    ['li', new Set(['value'])],
    ['td', new Set('colspan rowspan headers abbr scope'.split(' '))],
    ['th', new Set('colspan rowspan headers abbr scope'.split(' '))],
    ['col', new Set(['span'])],
    ['colgroup', new Set(['span'])],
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
    ['table', new Set(['summary'])],
    ['menu', new Set(['type'])],
]);
/** Whether one tag may appear in a stored fragment at all. */
function isAllowedTag(tag) {
    return !blocked.has(tag) && !tag.includes('-');
}
/**
 * Attributes that are never stored, whatever tag they appear on.
 *
 * `on*` is handled by pattern; the rest are the ways an inert-looking element
 * regains behaviour — navigation targets, request bodies, and inline documents.
 */
const deniedAttrs = new Set(('style action formaction enctype method ping srcdoc srcset sizes '
    + 'autofocus formtarget formmethod contenteditable draggable').split(' '));
/** Whether one attribute may appear on one tag, with a value this package accepts. */
function isAllowedAttr(tag, name, value) {
    if (name.startsWith('on') || deniedAttrs.has(name))
        return false;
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
        return /^(?:data:image\/(?:png|jpeg|webp|gif);base64,|blob:)/i.test(value);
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
    check(root !== undefined && 'tagName' in root && isAllowedTag(root.tagName), 'invalid');
    let count = 0;
    function visit(node, depth) {
        check(depth <= 48 && ++count <= 20000, 'too-large');
        if ('value' in node) {
            check(!/[\0\p{Cs}]/u.test(node.value));
            return;
        }
        if (!('tagName' in node))
            return;
        const tag = node.tagName;
        check(isAllowedTag(tag));
        for (const { name, value } of node.attrs) {
            check(isAllowedAttr(tag, name.toLowerCase(), value), 'invalid');
        }
        // A fragment nested inside itself would let one block hide another.
        check(tag !== 'html' && tag !== 'body', 'invalid');
        for (const child of node.childNodes)
            visit(child, depth + 1);
    }
    visit(root, 0);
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
    function copy(nodes, parent, depth) {
        check(depth <= 48, 'too-large');
        for (const node of nodes) {
            if ('value' in node) {
                if (!/[\0\p{Cs}]/u.test(node.value)) {
                    defaultTreeAdapter.appendChild(parent, defaultTreeAdapter.createTextNode(node.value));
                }
                continue;
            }
            if (!('tagName' in node))
                continue;
            const tag = node.tagName;
            // An active subtree is dropped whole: its words are not content.
            if (blocked.has(tag) || tag === 'html' || tag === 'body')
                continue;
            // An unknown wrapper is unwrapped, so a `<custom-tag>` keeps its text.
            if (!isAllowedTag(tag)) {
                copy(node.childNodes, parent, depth + 1);
                continue;
            }
            const el = defaultTreeAdapter.createElement(tag, NS, []);
            let linked = false;
            for (const { name, value } of node.attrs) {
                const key = name.toLowerCase();
                if (!isAllowedAttr(tag, key, value))
                    continue;
                const href = key === 'href' || key === 'cite' ? safeHref(value) : undefined;
                if (href !== undefined) {
                    el.attrs.push({ name: key, value: href });
                    linked = true;
                }
                else if (key !== 'href' && key !== 'cite')
                    el.attrs.push({ name: key, value });
            }
            if (tag === 'a' && linked)
                el.attrs.push({ name: 'rel', value: 'noopener noreferrer' });
            defaultTreeAdapter.appendChild(parent, el);
            copy(node.childNodes, el, depth + 1);
        }
    }
    copy(tree.childNodes, out, 0);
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
    else if (type)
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
        if (richInline.has(tag) || richBlock.has(tag))
            return true;
        if (!isAllowedTag(tag))
            return true;
        if (hasRich(node.childNodes, depth + 1))
            return true;
    }
    return false;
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
    if (richBlock.has(el.tagName) || hasRich(el.childNodes))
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
function boundary(text, offset) {
    if (offset === 0 || offset === text.length)
        return true;
    if (typeof Intl.Segmenter !== 'function')
        return /^[\x20-\x7e]+$/.test(text);
    return new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(text).containing(offset)?.index === offset;
}
/** The document snapshot is informational: only touched blocks and epoch must still match. */
export function validateSelection(doc, s) {
    check(exact(s, ['id', 'workId', 'epoch', 'revisionSnapshot', 'ranges', 'images', 'createdAt']));
    check(isDocId(s.id) && isRevision(s.epoch) && isRevision(s.revisionSnapshot) && typeof s.createdAt === 'string');
    check(s.workId === doc.workId && s.epoch === doc.epoch && s.revisionSnapshot <= doc.revision, 'stale');
    check(Array.isArray(s.ranges) && Array.isArray(s.images) && (s.ranges.length || s.images.length));
    check(s.ranges.length <= MAX_RANGES && s.images.length <= 4, 'too-large');
    const blocks = new Map(doc.blocks.map(block => [block.id, block]));
    const ids = new Set();
    const seen = [];
    let units = 0;
    for (const a of s.ranges) {
        const keys = ['rangeId', 'blockId', 'leafId', 'baseRevision', 'start', 'end', 'quote'];
        check(exact(a, keys) || exact(a, [...keys, 'html']));
        check(isDocId(a.rangeId) && !ids.has(a.rangeId) && isDocId(a.blockId) && isDocId(a.leafId)
            && isRevision(a.baseRevision) && Number.isSafeInteger(a.start) && Number.isSafeInteger(a.end)
            && a.start >= 0 && a.end > a.start && typeof a.quote === 'string');
        units += a.quote.length;
        check(units <= 4000, 'too-large');
        check(a.quote.trim());
        if (a.html !== undefined)
            string(a.html);
        const block = blocks.get(a.blockId);
        check(block && block.revision === a.baseRevision, 'stale');
        const leaf = leaves(block).find(l => l.id === a.leafId);
        check(leaf, 'stale');
        const text = leafText(leaf);
        check(a.end <= text.length && text.slice(a.start, a.end) === a.quote, 'stale');
        check(boundary(text, a.start) && boundary(text, a.end));
        check(!seen.some(b => a.blockId === b.blockId && a.leafId === b.leafId && a.start < b.end && b.start < a.end));
        ids.add(a.rangeId);
        seen.push(a);
    }
    const ordinals = new Set();
    const imageBlocks = new Set();
    for (const image of s.images) {
        check(exact(image, ['refId', 'ordinal', 'blockId', 'baseRevision', 'assetId', 'sha256', 'mime', 'width', 'height', 'alt']));
        check(isDocId(image.refId) && !ids.has(image.refId) && isDocId(image.blockId) && !imageBlocks.has(image.blockId)
            && isRevision(image.ordinal) && image.ordinal <= 4 && !ordinals.has(image.ordinal)
            && isRevision(image.baseRevision) && isDocId(image.assetId) && typeof image.sha256 === 'string'
            && /^[a-f0-9]{64}$/i.test(image.sha256) && ['image/png', 'image/jpeg', 'image/webp'].includes(image.mime)
            && isRevision(image.width) && isRevision(image.height));
        check(image.width * image.height <= 24000000, 'too-large');
        string(image.alt);
        const block = blocks.get(image.blockId);
        check(block?.kind === 'image' && block.revision === image.baseRevision && block.assetId === image.assetId
            && block.alt === image.alt, 'stale');
        // Content-addressed stores expose the digest as the ID; opaque stores verify bytes in the host.
        if (/^[a-f0-9]{64}$/.test(block.assetId))
            check(block.assetId === image.sha256, 'stale');
        ids.add(image.refId);
        imageBlocks.add(image.blockId);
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
    check(proposal?.kind === 'ranges' && proposal.edits.length === s.ranges.length);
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
        const leaf = leaves(change.body).find(l => l.id === a.leafId);
        splice(leaf, a, edit.replacementText);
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
//# sourceMappingURL=doc-sanitize.js.map