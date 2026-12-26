import { createHash, randomUUID } from 'node:crypto';
import { access, mkdir, open, readFile, readdir, rename, rm, stat } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { isDeepStrictEqual } from 'node:util';
import { Script } from 'node:vm';
import { channelCreatable } from '../modules/index.js';
import { docFormats } from '../modules/office/channels/doc/adapters.js';
import { DOC_BYTES, docId, fits, isDocId, leafText, parseProposal, selectionTargets, } from '../shared/doc.js';
import { parseDocxProposalResult } from '../shared/docx-proposal.js';
import { parsePptxProposalResult } from '../shared/pptx-proposal.js';
import { bodiesToMarkdown, inlineRuns, markdownToBodies } from '../shared/doc-markdown.js';
import { parseMarkdownProposalResult } from '../shared/markdown-proposal.js';
import { applyRanges, extractManagedAssets, finalizeStructuredInlineSlots, htmlBlockText, leaves, parseHtml, prepareInlineHtmlFragment, renderDocument, replaceImageByPath, replaceSubtreeByPath, replaceTableCol, replaceTableRow, sanitizeFragment, scopeBlockHtmlStyles, spliceStructuredLeafInlineSlot, spliceTextAsInlineHtml, validateBody, validateDocHtml, validateSelection, verifyNonAdjustedPreserved, } from '../shared/doc-sanitize.js';
import { hasInteractiveScript, prepareImportedHtml } from '../shared/doc-import.js';
import { inspectRawHtmlSlice } from '../shared/doc-raw.js';
import { assertWorkId, newWork, parseWork, withDocFormat, withSession, withTitle, WorkStoreError } from '../shared/work.js';
import { DocAssets } from './doc-assets.js';
import { createBlankDocx, createBlankDocxParts, DOCX_MIME, newParaId } from './docx/docx-template.js';
import { applyStyleToParagraph, applyStyleToTableCells, DocxError, ensureParaIds, findParagraphById, findTableById, indexParagraphsById, insertBlocksInBody, paragraphFlatText, parseXmlStrict, replaceBodyWithBlocks, replaceImageInParagraph, replaceParagraphText, serializeXml, spliceParagraphText, unpackDocx, unpackDocxAsync, updateTableCells, validateAndPackDocx, validateAndPackDocxAsync, } from './docx/docx-ooxml.js';
import { projectDocx } from './docx/docx-project.js';
import { buildSlideXml, createBlankPptx, createBlankPptxParts, layoutIndexFor } from './pptx/pptx-template.js';
import { A_NS, addSlidesBatchToDeck, addSlideToDeck, applyStyleToPptxParagraph, applyStyleToPptxShape, applyStyleToPptxTableCells, deleteSlideFromDeck, directChildren as pptxChildren, duplicateSlideInDeck, findPicByShapeId, findShapeById, findTableByShapeId, firstDirectChild as pptxFirstChild, getShapeParagraphs, listSlides, P_NS, parseXmlStrict as parsePptxXml, PptxError, registerPptxImage, relsPathFor, reorderSlidesInDeck, drawingParagraphFlatText, replaceDrawingParagraphText, replacePptxImage, serializeXml as serializePptxXml, setSlideBackground, setSlideNotes, spliceDrawingParagraphText, unpackPptx, unpackPptxAsync, updatePptxTableCells, validateAndPackPptx, validateAndPackPptxAsync, } from './pptx/pptx-ooxml.js';
import { projectPptx } from './pptx/pptx-project.js';
const PPTX_MIME = 'application/vnd.openxmlformats-officedocument.presentationml.presentation';
class FailureError extends WorkStoreError {
    status;
    ids;
    constructor(status, ids = []) {
        super(status);
        this.status = status;
        this.ids = ids;
    }
}
function check(ok, status = 'invalid', ids) {
    if (!ok)
        throw new FailureError(status, ids);
}
function failure(error) {
    if (error instanceof FailureError)
        return error;
    if (error?.code === 'ENOENT')
        return new FailureError('missing');
    const message = error instanceof Error ? error.message : error;
    if (message === 'stale' || message === 'invalid' || message === 'too-large' || message === 'missing') {
        return new FailureError(message);
    }
    return new FailureError(error instanceof TypeError || error instanceof WorkStoreError ? 'invalid' : 'io-error');
}
function key(value) {
    check(typeof value === 'string' && /^[a-zA-Z0-9_-]{1,128}$/.test(value));
    return value;
}
function positive(n) {
    return Number.isSafeInteger(n) && n > 0;
}
function digest(data) {
    return createHash('sha256').update(data).digest('hex');
}
async function exists(file) {
    try {
        await access(file);
        return true;
    }
    catch (error) {
        if (error.code === 'ENOENT')
            return false;
        throw error;
    }
}
async function atomicNoDirSync(file, data) {
    const dir = dirname(file);
    await mkdir(dir, { recursive: true });
    const tmp = join(dir, `.${randomUUID()}.tmp`);
    try {
        const handle = await open(tmp, 'wx', 0o600);
        try {
            await handle.writeFile(data);
            await handle.sync();
        }
        finally {
            await handle.close();
        }
        await rename(tmp, file);
    }
    finally {
        await rm(tmp, { force: true });
    }
}
async function syncDir(dir) {
    if (process.platform !== 'win32') {
        const directory = await open(dir, 'r');
        try {
            await directory.sync();
        }
        finally {
            await directory.close();
        }
    }
}
async function atomic(file, data) {
    await atomicNoDirSync(file, data);
    await syncDir(dirname(file));
}
// A separate OS-backed lock per work, outside the tree removed on deletion.
// SQLite only holds the lock; no user content is stored there. A dead host
// releases it automatically. Never synchronously block the event loop on BUSY.
const pending = new Map();
async function locked(path, run) {
    const prior = pending.get(path);
    let release;
    const done = new Promise(resolve => { release = resolve; });
    pending.set(path, done);
    try {
        await prior;
        await mkdir(dirname(path), { recursive: true });
        const { DatabaseSync } = await import('node:sqlite');
        const db = new DatabaseSync(path);
        try {
            for (let attempt = 0;; attempt++) {
                try {
                    db.exec('BEGIN IMMEDIATE');
                    break;
                }
                catch (error) {
                    if (error.errcode !== 5 || attempt >= 500)
                        throw error;
                    await delay(20);
                }
            }
            return await run();
        }
        finally {
            db.close();
        }
    }
    finally {
        release();
        if (pending.get(path) === done)
            pending.delete(path);
    }
}
function validateInteractiveHtml(html) {
    if (!html.trim())
        return { ok: false, reason: '交互式 HTML 内容为空。' };
    if (!fits(html, DOC_BYTES))
        return { ok: false, reason: `交互式 HTML 超出大小限制（上限 ${Math.floor(DOC_BYTES / (1024 * 1024))}MB）。` };
    const openStyles = (html.match(/<style(?:\s[^>]*)?>/gi) ?? []).length;
    const closeStyles = (html.match(/<\/style\s*>/gi) ?? []).length;
    if (openStyles !== closeStyles) {
        return { ok: false, reason: `存在未闭合的 <style> 标签（开始 ${openStyles} 个，闭合 ${closeStyles} 个），请修复后重试。` };
    }
    const openScripts = (html.match(/<script(?:\s[^>]*)?>/gi) ?? []).length;
    const closeScripts = (html.match(/<\/script\s*>/gi) ?? []).length;
    if (openScripts !== closeScripts) {
        return { ok: false, reason: `存在未闭合的 <script> 标签（开始 ${openScripts} 个，闭合 ${closeScripts} 个），请修复后重试。` };
    }
    const openSvgs = (html.match(/<svg(?:\s[^>]*)?(?<!\/)>/gi) ?? []).length;
    const closeSvgs = (html.match(/<\/svg\s*>/gi) ?? []).length;
    if (openSvgs !== closeSvgs) {
        return { ok: false, reason: `存在未闭合的 <svg> 标签（开始 ${openSvgs} 个，闭合 ${closeSvgs} 个），请修复后重试。` };
    }
    let styleIndex = 0;
    for (const match of html.matchAll(/<style(?:\s[^>]*)?>([\s\S]*?)<\/style\s*>/gi)) {
        styleIndex++;
        const body = (match[1] ?? '')
            .replace(/\/\*[\s\S]*?\*\//g, '')
            .replace(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g, '');
        let depth = 0;
        for (const ch of body) {
            if (ch === '{')
                depth++;
            else if (ch === '}') {
                depth--;
                if (depth < 0)
                    return { ok: false, reason: `第 ${styleIndex} 个 <style> 块存在多余闭合花括号 }，请修复 CSS 语法。` };
            }
        }
        if (depth !== 0) {
            return { ok: false, reason: `第 ${styleIndex} 个 <style> 块花括号未配对（缺少 ${depth} 个 }），请修复 CSS 语法。` };
        }
    }
    const scriptRe = /<script([^>]*)>([\s\S]*?)<\/script\s*>/gi;
    let scriptIndex = 0;
    for (const match of html.matchAll(scriptRe)) {
        scriptIndex++;
        const attrs = match[1] ?? '';
        const code = match[2] ?? '';
        if (/\bsrc\s*=/i.test(attrs) || !code.trim())
            continue;
        const typeMatch = /\btype\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i.exec(attrs);
        const mime = (typeMatch?.[1] ?? typeMatch?.[2] ?? typeMatch?.[3] ?? '').trim().toLowerCase();
        if (mime && mime !== 'text/javascript' && mime !== 'application/javascript' && mime !== 'text/ecmascript' && mime !== 'application/ecmascript') {
            continue;
        }
        const offset = (match.index ?? 0) + match[0].indexOf('>') + 1;
        const baseLine = html.slice(0, offset).split('\n').length;
        try {
            new Script(code, { filename: `inline-script-${scriptIndex}.js`, lineOffset: baseLine - 1 });
        }
        catch (err) {
            const msg = err instanceof Error ? err.message : String(err);
            return {
                ok: false,
                reason: `【HTML 预校验未通过，未写入文档】第 ${scriptIndex} 个内联 <script>（起始 L${baseLine}）存在 JavaScript 语法错误：${msg}。请修复语法后重新调用工具。`,
            };
        }
    }
    return { ok: true };
}
function findMatchLines(source, needle) {
    const lines = [];
    let idx = 0;
    while (idx < source.length) {
        const hit = source.indexOf(needle, idx);
        if (hit < 0)
            break;
        lines.push(source.slice(0, hit).split('\n').length);
        idx = hit + needle.length;
        if (lines.length >= 10)
            break;
    }
    return lines;
}
function bodyOf({ id, revision, author, updatedAt, ...body }) {
    return validateBody(body);
}
function rebuild(bodies, author, updatedAt) {
    if (!bodies.length)
        bodies = [{ kind: 'paragraph', leaf: { id: docId(), runs: [] } }];
    return bodies.map(input => {
        const body = structuredClone(validateBody(input));
        for (const leaf of leaves(body))
            leaf.id = docId();
        return { ...body, id: docId(), revision: 1, author, updatedAt };
    });
}
function validateBlocks(blocks) {
    check(blocks.length);
    check(blocks.length <= 2000, 'too-large');
    const ids = new Set();
    for (const block of blocks) {
        check(positive(block.revision) && ['human', 'agent', 'import'].includes(block.author));
        const body = bodyOf(block);
        check(isDeepStrictEqual(block, { ...body, id: block.id, revision: block.revision, author: block.author, updatedAt: block.updatedAt }));
        for (const { id } of [block, ...leaves(body)]) {
            check(isDocId(id) && !ids.has(id));
            ids.add(id);
        }
    }
}
function base(doc, epoch, revision, exact = true) {
    check(positive(epoch) && positive(revision));
    check(doc.epoch === epoch && (exact ? revision === doc.revision : revision <= doc.revision), 'stale');
}
function editBlocks(doc, changes, author) {
    check(Array.isArray(changes));
    check(changes.length <= 2000, 'too-large');
    const index = new Map(doc.blocks.map(b => [b.id, b]));
    const seen = new Set();
    const updatedAt = new Date().toISOString();
    for (const { blockId, baseRevision, body } of changes) {
        check(!seen.has(key(blockId)) && positive(baseRevision));
        seen.add(blockId);
        const old = index.get(blockId);
        check(old, 'missing', [blockId]);
        check(old.revision === baseRevision, 'stale', [blockId]);
        const clean = validateBody(body);
        if (!isDeepStrictEqual(bodyOf(old), clean)) {
            index.set(blockId, { ...clean, id: blockId, revision: baseRevision + 1, author, updatedAt });
        }
    }
    return [...index.values()];
}
const MAX_DOC_CACHE = 32;
const MAX_PARTS_CACHE_DOCS = 3;
const MAX_PARTS_CACHE_BYTES = 64 * 1024 * 1024;
export class DocStore {
    worksDir;
    readWork;
    turns = new Map();
    /** Latest unconsumed selection turn per session, injected silently by pre-step. */
    pendingTurns = new Map();
    /** Latest active frozen turn per session, so tool calls do not need to echo requestId. */
    activeTurns = new Map();
    /** In-process sessionId -> workId index so turns & multi-step tool calls avoid scanning worksDir. */
    sessionToWorkId = new Map();
    /** Bounded LRU cache of latest HEAD + DocDocument, validated by HEAD.json mtime/size. */
    docCache = new Map();
    /** Bounded LRU cache of unpacked binary OOXML parts for hot documents. */
    partsCache = new Map();
    partsCacheBytes = 0;
    constructor(worksDir, readWork) {
        this.worksDir = worksDir;
        this.readWork = readWork;
    }
    putDocCache(id, entry) {
        this.docCache.delete(id);
        if (this.docCache.size >= MAX_DOC_CACHE) {
            const oldest = this.docCache.keys().next().value;
            if (oldest !== undefined)
                this.docCache.delete(oldest);
        }
        this.docCache.set(id, entry);
    }
    putPartsCache(id, revision, format, parts) {
        let total = 0;
        for (const buf of Object.values(parts))
            total += buf.byteLength;
        const existing = this.partsCache.get(id);
        if (existing) {
            this.partsCacheBytes -= existing.bytes;
            this.partsCache.delete(id);
        }
        if (total > MAX_PARTS_CACHE_BYTES)
            return;
        while (this.partsCache.size >= MAX_PARTS_CACHE_DOCS || this.partsCacheBytes + total > MAX_PARTS_CACHE_BYTES) {
            const oldest = this.partsCache.keys().next().value;
            if (oldest === undefined)
                break;
            const evicted = this.partsCache.get(oldest);
            if (evicted)
                this.partsCacheBytes -= evicted.bytes;
            this.partsCache.delete(oldest);
        }
        this.partsCache.set(id, { revision, format, bytes: total, parts: { ...parts } });
        this.partsCacheBytes += total;
    }
    getPartsCache(id, revision, format) {
        const hit = this.partsCache.get(id);
        if (!hit || hit.revision !== revision || hit.format !== format)
            return undefined;
        // Refresh LRU position and return shallow copy so callers can mutate keys safely
        this.partsCache.delete(id);
        this.partsCache.set(id, hit);
        return { ...hit.parts };
    }
    evictCaches(id) {
        this.docCache.delete(id);
        const hit = this.partsCache.get(id);
        if (hit) {
            this.partsCacheBytes -= hit.bytes;
            this.partsCache.delete(id);
        }
    }
    /** Expose cache metrics for unit tests & diagnostics. */
    cacheStats() {
        return { docCacheSize: this.docCache.size, partsCacheSize: this.partsCache.size, partsCacheBytes: this.partsCacheBytes };
    }
    get works() {
        if (!this.worksDir)
            throw new WorkStoreError('no-profile');
        return this.worksDir;
    }
    get root() { return join(dirname(this.works), 'documents'); }
    dir(id) { return join(this.root, assertWorkId(id)); }
    assets(id) { return new DocAssets(this.dir(id)); }
    workFile(id) { return join(this.works, `${assertWorkId(id)}.json`); }
    version(id, entry) {
        check(positive(entry.revision));
        return join(this.dir(id), 'versions', `${entry.revision}-${key(entry.opId)}`);
    }
    async exclusive(id, run) {
        const root = this.root;
        try {
            check(typeof id === 'string');
            return await locked(join(root, '.locks', assertWorkId(id)), run);
        }
        catch (error) {
            throw failure(error);
        }
    }
    /** Lock-free snapshot read on immutable atomic-renamed files (retries once on transient ENOENT). */
    async readOnly(id, run) {
        const works = this.works;
        try {
            check(typeof id === 'string');
            const workId = assertWorkId(id);
            const attempt = async () => {
                const work = await this.readWork(works, workId);
                check(work.channel === 'doc' && !work.blocks.length);
                return run(work);
            };
            try {
                return await attempt();
            }
            catch (err) {
                if (err?.code === 'ENOENT') {
                    return await attempt();
                }
                throw err;
            }
        }
        catch (error) {
            throw failure(error);
        }
    }
    async isDocCacheFresh(id, cached) {
        const headPath = join(this.dir(id), 'HEAD.json');
        const latestEntry = cached.head.history[cached.head.revision - 1];
        if (!latestEntry)
            return false;
        const verPath = `${this.version(id, latestEntry)}.json`;
        const [headInfo, verInfo] = await Promise.all([
            stat(headPath).catch(() => undefined),
            stat(verPath).catch(() => undefined),
        ]);
        return Boolean(headInfo && verInfo
            && cached.mtimeMs === headInfo.mtimeMs && cached.size === headInfo.size
            && cached.versionMtimeMs === verInfo.mtimeMs && cached.versionSize === verInfo.size);
    }
    async recordDocCache(id, head, doc) {
        const headPath = join(this.dir(id), 'HEAD.json');
        const latestEntry = head.history[head.revision - 1];
        if (!latestEntry) {
            this.docCache.delete(id);
            return;
        }
        const verPath = `${this.version(id, latestEntry)}.json`;
        const [headInfo, verInfo] = await Promise.all([
            stat(headPath).catch(() => undefined),
            stat(verPath).catch(() => undefined),
        ]);
        if (headInfo && verInfo) {
            this.putDocCache(id, {
                mtimeMs: headInfo.mtimeMs,
                size: headInfo.size,
                versionMtimeMs: verInfo.mtimeMs,
                versionSize: verInfo.size,
                head: structuredClone(head),
                doc,
            });
        }
        else {
            this.docCache.delete(id);
        }
    }
    async readHeadAndLatest(work) {
        const cached = this.docCache.get(work.id);
        if (cached && await this.isDocCacheFresh(work.id, cached)) {
            this.docCache.delete(work.id);
            this.docCache.set(work.id, cached);
            return { head: cached.head, doc: cached.doc };
        }
        const head = await this.head(work.id);
        const doc = await this.snapshot(work, head);
        await this.recordDocCache(work.id, head, doc);
        return { head, doc };
    }
    async access(id, run) {
        return this.exclusive(id, async () => {
            const work = await this.readWork(this.works, id);
            check(work.channel === 'doc' && !work.blocks.length);
            return run(work);
        });
    }
    async head(id) {
        const { checksum, ...head } = JSON.parse(await readFile(join(this.dir(id), 'HEAD.json'), 'utf8'));
        check(head.schemaVersion === 1 && head.workId === id && checksum === digest(JSON.stringify(head)), 'io-error');
        check(positive(head.revision) && head.history.length === head.revision && head.history.at(-1).epoch === head.epoch, 'io-error');
        return head;
    }
    async publish(head) {
        const checksum = digest(JSON.stringify(head));
        await atomic(join(this.dir(head.workId), 'HEAD.json'), JSON.stringify({ ...head, checksum }));
    }
    async snapshot(work, head, revision = head.revision) {
        check(positive(revision) && revision <= head.revision, 'missing');
        const entry = head.history[revision - 1];
        let first = revision - 1;
        while (first > 0 && !head.history[first].full)
            first--;
        check(revision - first <= 20, 'io-error');
        let blocks = [];
        let rawHtml;
        for (let i = first; i < revision; i++) {
            const item = head.history[i];
            const text = await readFile(`${this.version(work.id, item)}.json`, 'utf8');
            check(digest(text) === item.hash, 'io-error');
            const data = JSON.parse(text);
            check(data.schemaVersion === 1 && data.workId === work.id && data.revision === i + 1 &&
                data.parent === (head.history[i - 1]?.hash ?? null) && data.opId === item.opId &&
                data.epoch === item.epoch && item.full === !data.order, 'io-error');
            if (data.order) {
                const byId = new Map([...blocks, ...data.blocks].map(b => [b.id, b]));
                blocks = data.order.map(id => {
                    const b = byId.get(id);
                    check(b, 'io-error');
                    return b;
                });
                if (data.rawHtml === null)
                    rawHtml = undefined;
                else if (data.rawHtml !== undefined)
                    rawHtml = data.rawHtml;
            }
            else {
                blocks = data.blocks;
                rawHtml = data.rawHtml ?? undefined;
            }
        }
        if (rawHtml !== undefined)
            check(typeof rawHtml === 'string' && fits(rawHtml, DOC_BYTES), 'io-error');
        const format = head.format ?? 'html';
        const doc = {
            schemaVersion: 1, workId: work.id, format, lang: 'zh-CN',
            revision, epoch: entry.epoch, updatedAt: entry.updatedAt, blocks,
            ...(rawHtml !== undefined && { rawHtml }),
        };
        if (format === 'html') {
            const html = `${this.version(work.id, entry)}.html`;
            if (!await exists(html))
                await atomic(html, await this.project(doc, work.title));
        }
        else if (format === 'markdown') {
            const md = `${this.version(work.id, entry)}.md`;
            if (!await exists(md))
                await atomic(md, await this.projectMarkdown(doc));
        }
        else if (format === 'pptx' && doc.blocks.some(b => b.kind === 'slide' && b.boxes === undefined)) {
            try {
                const pptxBytes = new Uint8Array(await readFile(`${this.version(work.id, entry)}.pptx`));
                const hydrated = await projectPptx(pptxBytes);
                const slideMeta = new Map();
                for (const b of hydrated) {
                    if (b.kind === 'slide')
                        slideMeta.set(b.slideId, { ratio: b.ratio, boxes: b.boxes });
                }
                doc.blocks = doc.blocks.map(b => {
                    if (b.kind !== 'slide' || b.boxes !== undefined)
                        return b;
                    const meta = slideMeta.get(b.slideId);
                    if (!meta)
                        return b;
                    return {
                        ...b,
                        ...(meta.ratio !== undefined ? { ratio: meta.ratio } : {}),
                        ...(meta.boxes !== undefined ? { boxes: meta.boxes } : {}),
                    };
                });
            }
            catch { /* Legacy snapshots without a .pptx file fall back to flow slide cards. */ }
        }
        return doc;
    }
    async project(doc, title, embed = false) {
        if (doc.rawHtml !== undefined)
            return doc.rawHtml;
        const urls = new Map();
        const assets = this.assets(doc.workId);
        for (const assetId of extractManagedAssets(doc.blocks)) {
            if (urls.has(assetId))
                continue;
            const asset = await assets.read(assetId);
            check(asset.assetId === assetId);
            urls.set(assetId, embed ? await assets.url(assetId) : `blob:managed/${assetId}.webp`);
        }
        const html = renderDocument(doc, title, id => urls.get(id));
        // The shared renderer rejects relative URLs on untrusted input. Only
        // translate controlled, digest-addressed image sources in the disk view.
        return embed ? html : html.replace(/<img([^>]*?) src="blob:managed\/([a-f0-9]{64})\.webp"/g, '<img$1 src="../assets/$2.webp"');
    }
    async projectMarkdown(doc, embed = false) {
        const urls = new Map();
        const assets = this.assets(doc.workId);
        for (const assetId of extractManagedAssets(doc.blocks)) {
            if (urls.has(assetId))
                continue;
            const asset = await assets.read(assetId);
            check(asset.assetId === assetId);
            urls.set(assetId, embed ? await assets.url(assetId) : `../assets/${assetId}.webp`);
        }
        return bodiesToMarkdown(doc.blocks, id => urls.get(id) ?? `asset:${id}`);
    }
    async append(work, head, doc, op, source, author, old, docxBytes, trustedBlocks = false) {
        if (!trustedBlocks)
            validateBlocks(doc.blocks);
        const isBinary = doc.format === 'docx' || doc.format === 'pptx';
        const isMarkdown = doc.format === 'markdown';
        const binExt = doc.format === 'pptx' ? 'pptx' : 'docx';
        const html = (isBinary || isMarkdown) ? undefined : await this.project(doc, work.title);
        const md = isMarkdown ? await this.projectMarkdown(doc) : undefined;
        const full = isBinary || !old || doc.epoch !== old.epoch || (doc.revision - 1) % 20 === 0;
        const prior = new Map(old?.blocks.map(b => [b.id, b]));
        const summary = { ...op, author, source, updatedAt: doc.updatedAt, epoch: doc.epoch };
        const rawHtmlField = full
            ? (doc.rawHtml !== undefined ? { rawHtml: doc.rawHtml } : {})
            : doc.rawHtml === old?.rawHtml
                ? {}
                : { rawHtml: doc.rawHtml ?? null };
        const data = {
            ...summary, schemaVersion: 1, workId: work.id, parent: head.history.at(-1)?.hash ?? null,
            blocks: full ? doc.blocks : doc.blocks.filter(b => prior.get(b.id) !== b),
            ...(!full && { order: doc.blocks.map(b => b.id) }),
            ...rawHtmlField,
        };
        const text = JSON.stringify(data);
        const hash = digest(text);
        const file = this.version(work.id, op);
        if (isBinary) {
            check(docxBytes instanceof Uint8Array && docxBytes.length > 0, 'io-error');
            await Promise.all([
                atomicNoDirSync(`${file}.json`, text),
                atomicNoDirSync(`${file}.${binExt}`, docxBytes),
            ]);
            await syncDir(dirname(file));
        }
        else if (isMarkdown) {
            await Promise.all([
                atomicNoDirSync(`${file}.json`, text),
                atomicNoDirSync(`${file}.md`, md),
            ]);
            await syncDir(dirname(file));
        }
        else {
            await Promise.all([
                atomicNoDirSync(`${file}.json`, text),
                atomicNoDirSync(`${file}.html`, html),
            ]);
            await syncDir(dirname(file));
        }
        head.history.push({ ...summary, full, hash });
        const assets = new Set(head.assets);
        for (const assetId of extractManagedAssets(doc.blocks))
            assets.add(assetId);
        head.assets = [...assets];
        head.revision = doc.revision;
        head.epoch = doc.epoch;
        if (old && old.epoch === doc.epoch) {
            const retired = new Map(head.retired);
            for (const b of doc.blocks)
                prior.delete(b.id);
            for (const b of prior.values())
                retired.set(b.id, b.revision);
            head.retired = [...retired];
        }
        else
            head.retired = [];
        await this.publish(head);
        await this.recordDocCache(work.id, head, doc);
    }
    async listDocFormats() {
        return docFormats.map(format => ({ ...format }));
    }
    async createDocWork(opId, format, title, sessionId) {
        check((format === 'html' || format === 'markdown' || format === 'docx' || format === 'pptx') && typeof title === 'string');
        if (!channelCreatable('doc'))
            throw new WorkStoreError('domain-disabled');
        const id = `doc-${digest(key(opId))}`;
        const baseWork = withTitle(newWork('doc', id), title);
        const work = format === 'html' ? baseWork : withDocFormat(baseWork, format);
        if (format === 'docx') {
            const bytes = createBlankDocx();
            const stamp = new Date().toISOString();
            const blocks = await projectDocx(bytes, { author: 'human', updatedAt: stamp });
            const from = {
                schemaVersion: 1, workId: id, format: 'docx', lang: 'zh-CN', epoch: 1, revision: 1, updatedAt: stamp, blocks,
            };
            return this.initialize(sessionId ? withSession(work, sessionId) : work, opId, from, 'create', bytes);
        }
        if (format === 'pptx') {
            const bytes = createBlankPptx(title);
            const stamp = new Date().toISOString();
            const blocks = await projectPptx(bytes, { author: 'human', updatedAt: stamp });
            const from = {
                schemaVersion: 1, workId: id, format: 'pptx', lang: 'zh-CN', epoch: 1, revision: 1, updatedAt: stamp, blocks,
            };
            return this.initialize(sessionId ? withSession(work, sessionId) : work, opId, from, 'create', bytes);
        }
        return this.initialize(sessionId ? withSession(work, sessionId) : work, opId);
    }
    /**
     * Import an existing `.pptx` binary package as a new PowerPoint work.
     */
    async importPptxWork(opId, title, rawBytes, sessionId) {
        check(typeof title === 'string' && rawBytes instanceof Uint8Array);
        if (!channelCreatable('doc'))
            throw new WorkStoreError('domain-disabled');
        let normalized;
        try {
            const parts = unpackPptx(rawBytes);
            normalized = validateAndPackPptx(parts);
        }
        catch (error) {
            if (error instanceof PptxError)
                throw new WorkStoreError(error.code === 'too-large' ? 'too-large' : 'invalid');
            throw new WorkStoreError('invalid');
        }
        const id = `doc-${digest(key(opId))}`;
        const work = withDocFormat(withTitle(newWork('doc', id), title), 'pptx');
        const stamp = new Date().toISOString();
        const assets = this.assets(id);
        const blocks = await projectPptx(normalized, {
            author: 'import',
            updatedAt: stamp,
            registerImage: async (bytes, mime) => (await assets.importBytes(bytes, mime)).assetId,
        });
        const from = {
            schemaVersion: 1, workId: id, format: 'pptx', lang: 'zh-CN', epoch: 1, revision: 1, updatedAt: stamp, blocks,
        };
        return this.initialize(sessionId ? withSession(work, sessionId) : work, opId, from, 'import', normalized);
    }
    /**
     * Import an existing `.docx` binary package as a new Word document work.
     * Ensures every paragraph carries a unique `w14:paraId` and persists the
     * canonical `.docx` bytes alongside its projected block index.
     */
    async importDocxWork(opId, title, rawBytes, sessionId) {
        check(typeof title === 'string' && rawBytes instanceof Uint8Array);
        if (!channelCreatable('doc'))
            throw new WorkStoreError('domain-disabled');
        let normalized;
        try {
            const parts = unpackDocx(rawBytes);
            const xmlDoc = parseXmlStrict(new TextDecoder().decode(parts['word/document.xml']), 'word/document.xml');
            ensureParaIds(xmlDoc);
            parts['word/document.xml'] = new TextEncoder().encode(serializeXml(xmlDoc));
            normalized = validateAndPackDocx(parts);
        }
        catch (error) {
            if (error instanceof DocxError)
                throw new WorkStoreError(error.code === 'too-large' ? 'too-large' : 'invalid');
            throw new WorkStoreError('invalid');
        }
        const id = `doc-${digest(key(opId))}`;
        const work = withDocFormat(withTitle(newWork('doc', id), title), 'docx');
        const stamp = new Date().toISOString();
        const assets = this.assets(id);
        const blocks = await projectDocx(normalized, {
            author: 'import',
            updatedAt: stamp,
            registerImage: async (bytes, mime) => (await assets.importBytes(bytes, mime)).assetId,
        });
        const from = {
            schemaVersion: 1, workId: id, format: 'docx', lang: 'zh-CN', epoch: 1, revision: 1, updatedAt: stamp, blocks,
        };
        return this.initialize(sessionId ? withSession(work, sessionId) : work, opId, from, 'import', normalized);
    }
    /**
     * Save an imported Markdown file as a new Markdown document.
     * The same `opId` retries the same work.
     */
    async importMarkdownWork(opId, title, markdown, sessionId) {
        check(typeof title === 'string' && typeof markdown === 'string');
        if (!channelCreatable('doc'))
            throw new WorkStoreError('domain-disabled');
        if (!fits(markdown, DOC_BYTES))
            throw new WorkStoreError('too-large');
        const bodies = markdownToBodies(markdown);
        if (bodies.length === 0)
            throw new WorkStoreError('empty');
        const id = `doc-${digest(key(opId))}`;
        const work = withDocFormat(withTitle(newWork('doc', id), title), 'markdown');
        const stamp = new Date().toISOString();
        const from = {
            schemaVersion: 1, workId: id, format: 'markdown', lang: 'zh-CN', epoch: 1, revision: 1, updatedAt: stamp,
            blocks: bodies.map(body => ({ ...body, id: docId(), revision: 1, author: 'import', updatedAt: stamp })),
        };
        return this.initialize(sessionId ? withSession(work, sessionId) : work, opId, from, 'import');
    }
    /**
     * Save an imported HTML page as a new document.
     * The same `opId` retries the same work. The original file or URL is not kept.
     */
    async importDocWork(opId, title, html, sessionId) {
        check(typeof title === 'string' && typeof html === 'string');
        if (!channelCreatable('doc'))
            throw new WorkStoreError('domain-disabled');
        const bodies = this.importedBodies(html);
        const id = `doc-${digest(key(opId))}`;
        const work = withTitle(newWork('doc', id), title);
        const stamp = new Date().toISOString();
        const rawHtml = hasInteractiveScript(html) ? html.replace(/^\uFEFF/, '') : undefined;
        const from = {
            schemaVersion: 1, workId: id, format: 'html', lang: 'zh-CN', epoch: 1, revision: 1, updatedAt: stamp,
            blocks: bodies.map(body => ({ ...body, id: docId(), revision: 1, author: 'import', updatedAt: stamp })),
            ...(rawHtml !== undefined && { rawHtml }),
        };
        return this.initialize(sessionId ? withSession(work, sessionId) : work, opId, from, 'import');
    }
    importedBodies(html) {
        let prepared;
        try {
            prepared = prepareImportedHtml(html);
        }
        catch (error) {
            throw this.importFailure(error);
        }
        let bodies;
        try {
            bodies = parseHtml(prepared.html).map(body => validateBody(structuredClone(body)));
        }
        catch (error) {
            throw this.importFailure(error);
        }
        if (bodies.length === 0)
            throw new WorkStoreError('empty');
        return bodies;
    }
    importFailure(error) {
        if (error instanceof WorkStoreError)
            return error;
        const message = error instanceof Error ? error.message : '';
        if (message === 'too-large' || message === 'empty' || message === 'invalid')
            return new WorkStoreError(message);
        return new WorkStoreError('invalid');
    }
    async copyDocWork(id, sessionId) {
        if (!channelCreatable('doc'))
            throw new WorkStoreError('domain-disabled');
        return this.access(id, async (work) => {
            check(!sessionId || sessionId !== work.sessionId);
            const head = await this.head(id);
            const doc = await this.snapshot(work, head);
            const baseCopy = newWork('doc', undefined, work.title);
            const copy = doc.format === 'html' ? baseCopy : withDocFormat(baseCopy, doc.format);
            const docxBytes = (doc.format === 'docx' || doc.format === 'pptx')
                ? await readFile(`${this.version(id, head.history[head.revision - 1])}.${doc.format}`)
                : undefined;
            return (await this.initialize(sessionId ? withSession(copy, sessionId) : copy, docId(), doc, 'copy', docxBytes)).work;
        });
    }
    async initialize(work, opId, from, origin = 'copy', docxBytes) {
        const id = work.id;
        const requestHash = digest(JSON.stringify(work));
        return this.exclusive(id, async () => {
            const dir = this.dir(id);
            check(!await exists(join(this.root, '.deleted', id)) && !await exists(join(this.root, '.deleting', id)), 'missing');
            const intent = join(this.root, '.pending', id);
            if (await exists(join(dir, 'HEAD.json'))) {
                const head = await this.head(id);
                const first = head.history[0];
                check(first.opId === opId && first.requestHash === requestHash);
                const document = await this.snapshot(work, head, 1);
                work.updatedAt = document.updatedAt;
                if (!await exists(this.workFile(id))) {
                    check(await exists(intent), 'missing');
                    await atomic(this.workFile(id), JSON.stringify(work));
                }
                await rm(intent, { force: true });
                return { work, document };
            }
            check(!await exists(this.workFile(id)), 'io-error');
            if (await exists(intent))
                check(await readFile(intent, 'utf8') === JSON.stringify(work));
            await atomic(intent, JSON.stringify(work));
            if (from && from.workId !== id) {
                const assets = this.assets(from.workId);
                const target = this.assets(id);
                const ids = new Set(from.blocks.flatMap(b => b.kind === 'image' ? [b.assetId] : []));
                for (const assetId of ids)
                    await assets.copyTo(assetId, target);
            }
            const updatedAt = new Date().toISOString();
            const format = from?.format ?? work.docFormat ?? 'html';
            const author = from && origin !== 'create' ? 'import' : 'human';
            const blocks = (format === 'docx' || format === 'pptx') && from
                ? from.blocks
                : rebuild(from?.blocks.map(bodyOf) ?? [], author, updatedAt);
            const document = {
                schemaVersion: 1, workId: id, format, lang: 'zh-CN', epoch: 1, revision: 1,
                blocks, updatedAt,
                ...(from?.rawHtml !== undefined && { rawHtml: from.rawHtml }),
            };
            const head = {
                schemaVersion: 1, workId: id, ...(format !== 'html' && { format }),
                revision: 0, epoch: 1, history: [], unchanged: [], retired: [], assets: [],
            };
            await this.append(work, head, document, { opId, requestHash, revision: 1 }, from ? origin : 'create', author, undefined, docxBytes);
            work.updatedAt = updatedAt;
            await atomic(this.workFile(id), JSON.stringify(work));
            if (work.sessionId)
                this.sessionToWorkId.set(work.sessionId, id);
            await rm(intent, { force: true });
            return { work, document };
        });
    }
    // Work publication follows HEAD. Complete committed intents and roll back
    // interrupted preparations. Never infer a commit from loose version files.
    async recover() {
        const errors = [];
        for (const phase of ['.deleting', '.pending']) {
            const directory = join(this.root, phase);
            if (!await exists(directory))
                continue;
            for (const id of await readdir(directory)) {
                if (id.startsWith('.'))
                    continue;
                await this.exclusive(id, async () => {
                    const intent = join(directory, id);
                    if (!await exists(intent))
                        return;
                    if (phase === '.deleting')
                        return this.finishRemoval(id);
                    if (!await exists(this.workFile(id)) && !await exists(join(this.root, '.deleted', id))) {
                        if (await exists(join(this.dir(id), 'HEAD.json'))) {
                            const text = await readFile(intent, 'utf8');
                            const work = parseWork(JSON.parse(text));
                            const head = await this.head(id);
                            check(work.channel === 'doc' && work.id === id && head.history[0].requestHash === digest(text));
                            work.updatedAt = (await this.snapshot(work, head)).updatedAt;
                            await atomic(this.workFile(id), JSON.stringify(work));
                        }
                        else
                            await rm(this.dir(id), { recursive: true, force: true });
                    }
                    await rm(intent, { force: true });
                }).catch(error => errors.push({ id, message: failure(error).status }));
            }
        }
        return errors;
    }
    async updateWork(id, update) {
        return this.access(id, async (work) => {
            const next = parseWork(update(work));
            check(next.channel === 'doc' && next.id === id && !next.blocks.length);
            await atomic(this.workFile(id), JSON.stringify(next));
            if (work.sessionId !== next.sessionId) {
                if (work.sessionId && this.sessionToWorkId.get(work.sessionId) === id)
                    this.sessionToWorkId.delete(work.sessionId);
                if (next.sessionId)
                    this.sessionToWorkId.set(next.sessionId, id);
                this.invalidate(id);
            }
            return next;
        });
    }
    async remove(id) {
        return this.access(id, async () => {
            const marker = join(this.root, '.deleting', id);
            await mkdir(dirname(marker), { recursive: true });
            await rename(this.workFile(id), marker);
            await this.finishRemoval(id);
        });
    }
    async finishRemoval(id) {
        this.invalidate(id);
        this.evictCaches(id);
        for (const [sid, wid] of this.sessionToWorkId) {
            if (wid === id)
                this.sessionToWorkId.delete(sid);
        }
        await atomic(join(this.root, '.deleted', id), '');
        await rm(this.dir(id), { force: true, recursive: true });
        await rm(join(this.root, '.deleting', id), { force: true });
    }
    async readDoc(id, knownRevision) {
        return this.readOnly(id, async (work) => {
            const cached = this.docCache.get(id);
            if (cached && await this.isDocCacheFresh(id, cached)) {
                this.docCache.delete(id);
                this.docCache.set(id, cached);
                if (knownRevision !== undefined && knownRevision > 0 && cached.head.revision === knownRevision) {
                    return { unchanged: true, revision: cached.head.revision };
                }
                return cached.doc;
            }
            const head = await this.head(id);
            if (knownRevision !== undefined && knownRevision > 0 && head.revision === knownRevision) {
                return { unchanged: true, revision: head.revision };
            }
            const doc = await this.snapshot(work, head);
            await this.recordDocCache(id, head, doc);
            if (doc.updatedAt !== work.updatedAt)
                await this.touch(work, doc);
            return doc;
        });
    }
    async touch(work, doc) {
        // HEAD is already durable. A failed list-cache update is repaired on read.
        await atomic(this.workFile(work.id), JSON.stringify({ ...work, updatedAt: doc.updatedAt })).catch(() => { });
    }
    async listDocVersions(id, cursor) {
        return this.readOnly(id, async () => {
            const head = await this.head(id);
            check(cursor === undefined || positive(cursor));
            const end = cursor === undefined ? head.revision : Math.min(cursor - 1, head.revision);
            return head.history.slice(Math.max(0, end - 20), end).reverse()
                .map(({ revision, updatedAt, author, source }) => ({ revision, updatedAt, author, source }));
        });
    }
    async getDocVersion(id, revision) {
        return this.readOnly(id, async (work) => this.snapshot(work, await this.head(id), revision));
    }
    async readDocxBytes(id, revision) {
        return this.readOnly(id, async (work) => {
            const head = await this.head(id);
            check(head.format === 'docx', 'invalid');
            const targetRev = revision ?? head.revision;
            check(positive(targetRev) && targetRev <= head.revision, 'missing');
            const entry = head.history[targetRev - 1];
            const bytes = await readFile(`${this.version(work.id, entry)}.docx`);
            return { bytes: new Uint8Array(bytes), revision: targetRev, title: work.title };
        });
    }
    async readPptxBytes(id, revision) {
        return this.readOnly(id, async (work) => {
            const head = await this.head(id);
            check(head.format === 'pptx', 'invalid');
            const targetRev = revision ?? head.revision;
            check(positive(targetRev) && targetRev <= head.revision, 'missing');
            const entry = head.history[targetRev - 1];
            const bytes = await readFile(`${this.version(work.id, entry)}.pptx`);
            return { bytes: new Uint8Array(bytes), revision: targetRev, title: work.title };
        });
    }
    async exportDoc(id, revision) {
        return this.access(id, async (work) => {
            const head = await this.head(id);
            const name = work.title.replace(/[\\/:*?"<>|\p{Cc}]/gu, '').trim().replace(/^\.+|\.+$/g, '');
            if (head.format === 'docx') {
                check(positive(revision) && revision <= head.revision, 'missing');
                const entry = head.history[revision - 1];
                const bytes = await readFile(`${this.version(work.id, entry)}.docx`);
                return {
                    filename: `${name || '未命名文档'}.docx`,
                    html: '',
                    mime: DOCX_MIME,
                    base64: Buffer.from(bytes).toString('base64'),
                };
            }
            if (head.format === 'pptx') {
                check(positive(revision) && revision <= head.revision, 'missing');
                const entry = head.history[revision - 1];
                const bytes = await readFile(`${this.version(work.id, entry)}.pptx`);
                return {
                    filename: `${name || '未命名演示文稿'}.pptx`,
                    html: '',
                    mime: PPTX_MIME,
                    base64: Buffer.from(bytes).toString('base64'),
                };
            }
            const doc = await this.snapshot(work, head, revision);
            if (head.format === 'markdown') {
                return {
                    filename: `${name || '未命名文档'}.md`,
                    html: await this.projectMarkdown(doc, true),
                    mime: 'text/markdown;charset=utf-8',
                };
            }
            return { filename: `${name || '未命名文档'}.html`, html: await this.project(doc, work.title, true) };
        });
    }
    async commit(id, opId, source, payload, change, options = {}) {
        const { requestId } = options;
        // An answer is written from a conversation window that always holds the
        // whole history, so the same answer can be offered on every visit. Its
        // receipt must therefore read as "nothing changed" rather than "just
        // applied", or a replay would roll the document back to where it landed.
        const replayable = source === 'answer' || source === 'answer-append';
        try {
            key(opId);
            const requestHash = digest(JSON.stringify([source, payload]));
            return await this.access(id, async (work) => {
                const head = await this.head(id);
                const receipt = head.history.find(r => r.opId === opId);
                const prior = receipt ?? head.unchanged.find(r => r.opId === opId);
                if (prior) {
                    check(prior.requestHash === requestHash);
                    const document = await this.snapshot(work, head, replayable ? head.revision : prior.revision);
                    return {
                        status: replayable || !receipt ? 'unchanged' : 'accepted',
                        revision: document.revision, document,
                    };
                }
                const old = await this.snapshot(work, head);
                const blocks = await change(old, work, head);
                // A reset replaces the whole body, so block identity does not survive and
                // every anchor held against the old words is void. A localized write keeps
                // the epoch, which is what lets a stale suggestion stay comparable.
                const reset = options.reset === true || source === 'restore' || source === 'document';
                const nextRawHtml = options.rawHtml ? options.rawHtml() : undefined;
                const nextDocx = options.docxBytes ? options.docxBytes() : undefined;
                const same = nextDocx !== undefined
                    ? false
                    : (() => {
                        const blocksSame = reset
                            ? isDeepStrictEqual(blocks.map(content), old.blocks.map(content))
                            : isDeepStrictEqual(blocks, old.blocks);
                        return options.rawHtml ? (blocksSame && nextRawHtml === old.rawHtml) : blocksSame;
                    })();
                const revision = same ? old.revision : old.revision + 1;
                const op = { opId, requestHash, revision };
                let document = old;
                if (same) {
                    head.unchanged.push(op);
                    await this.publish(head);
                }
                else {
                    const { rawHtml: _dropped, ...baseDoc } = old;
                    document = {
                        ...baseDoc,
                        revision,
                        blocks,
                        epoch: reset ? old.epoch + 1 : old.epoch,
                        updatedAt: new Date().toISOString(),
                        ...(nextRawHtml !== undefined && { rawHtml: nextRawHtml }),
                    };
                    const author = options.author ?? (requestId ? 'agent' : 'human');
                    await this.append(work, head, document, op, source, author, old, nextDocx, nextDocx !== undefined);
                    await this.touch(work, document);
                    const updatedParts = options.nextParts ? options.nextParts() : undefined;
                    if (updatedParts && (document.format === 'docx' || document.format === 'pptx')) {
                        this.putPartsCache(id, document.revision, document.format, updatedParts);
                    }
                    else if (document.format === 'docx' || document.format === 'pptx') {
                        this.partsCache.delete(id);
                    }
                    if (reset)
                        this.invalidate(id);
                }
                if (requestId)
                    this.consume(requestId);
                return { status: same ? 'unchanged' : 'accepted', revision, document };
            });
        }
        catch (error) {
            const { status, ids } = failure(error);
            return { status, ids };
        }
    }
    async saveDocBlocks(id, edit) {
        const input = structuredClone(edit);
        let nextDocxBytes;
        const result = await this.commit(id, input?.opId, 'edit', input, async (doc, work, head) => {
            base(doc, input.epoch, input.baseDocRevision, false);
            if (doc.format === 'docx') {
                const entry = head.history[head.revision - 1];
                const rawBytes = new Uint8Array(await readFile(`${this.version(work.id, entry)}.docx`));
                const parts = unpackDocx(rawBytes);
                const xmlDoc = parseXmlStrict(new TextDecoder().decode(parts['word/document.xml']), 'word/document.xml');
                ensureParaIds(xmlDoc);
                const oldById = new Map(doc.blocks.map(b => [b.id, b]));
                for (const change of input.changes) {
                    const oldBlock = oldById.get(change.blockId);
                    check(oldBlock, 'missing', [change.blockId]);
                    check(oldBlock.revision === change.baseRevision, 'stale', [change.blockId]);
                    check(oldBlock.kind !== 'opaque', 'invalid', [change.blockId]);
                    const clean = validateBody(change.body);
                    const oldLeaves = leaves(oldBlock);
                    const newLeaves = leaves(clean);
                    const oldLeafMap = new Map(oldLeaves.map(l => [l.id, leafText(l)]));
                    for (const nl of newLeaves) {
                        const oldTxt = oldLeafMap.get(nl.id);
                        const newTxt = leafText(nl);
                        if (oldTxt !== undefined && oldTxt !== newTxt) {
                            const paraId = nl.id.replace(/-L$/, '');
                            const para = findParagraphById(xmlDoc, paraId);
                            check(para, 'missing', [change.blockId]);
                            // Compute minimal diff slice so untouched runs keep their exact <w:rPr>
                            let prefix = 0;
                            const minLen = Math.min(oldTxt.length, newTxt.length);
                            while (prefix < minLen && oldTxt[prefix] === newTxt[prefix])
                                prefix++;
                            let suffix = 0;
                            while (suffix < minLen - prefix && oldTxt[oldTxt.length - 1 - suffix] === newTxt[newTxt.length - 1 - suffix])
                                suffix++;
                            const start = prefix;
                            const end = oldTxt.length - suffix;
                            const rep = newTxt.slice(prefix, newTxt.length - suffix);
                            spliceParagraphText(xmlDoc, para, start, end, oldTxt.slice(start, end), rep);
                        }
                    }
                }
                nextDocxBytes = await validateAndPackDocxAsync(parts, { docXml: xmlDoc, incremental: true });
                return projectDocx(parts, { author: 'human', updatedAt: new Date().toISOString(), previous: doc.blocks, xmlDoc });
            }
            if (doc.format === 'pptx') {
                const entry = head.history[head.revision - 1];
                const rawBytes = new Uint8Array(await readFile(`${this.version(work.id, entry)}.pptx`));
                const parts = unpackPptx(rawBytes);
                const slideMap = new Map(listSlides(parts).map(s => [s.slideId, s.partPath]));
                const loadedDocs = new Map();
                const getSlideDoc = (partPath) => {
                    let sDoc = loadedDocs.get(partPath);
                    if (!sDoc) {
                        sDoc = parsePptxXml(new TextDecoder().decode(parts[partPath]), partPath);
                        loadedDocs.set(partPath, sDoc);
                    }
                    return sDoc;
                };
                const oldById = new Map(doc.blocks.map(b => [b.id, b]));
                for (const change of input.changes) {
                    const oldBlock = oldById.get(change.blockId);
                    check(oldBlock, 'missing', [change.blockId]);
                    check(oldBlock.revision === change.baseRevision, 'stale', [change.blockId]);
                    check(oldBlock.kind !== 'opaque' && oldBlock.kind !== 'slide', 'invalid', [change.blockId]);
                    const clean = validateBody(change.body);
                    const oldLeaves = leaves(oldBlock);
                    const newLeaves = leaves(clean);
                    const oldLeafMap = new Map(oldLeaves.map(l => [l.id, leafText(l)]));
                    for (const nl of newLeaves) {
                        const oldTxt = oldLeafMap.get(nl.id);
                        const newTxt = leafText(nl);
                        if (oldTxt === undefined || oldTxt === newTxt)
                            continue;
                        let prefix = 0;
                        const minLen = Math.min(oldTxt.length, newTxt.length);
                        while (prefix < minLen && oldTxt[prefix] === newTxt[prefix])
                            prefix++;
                        let suffix = 0;
                        while (suffix < minLen - prefix && oldTxt[oldTxt.length - 1 - suffix] === newTxt[newTxt.length - 1 - suffix])
                            suffix++;
                        const start = prefix;
                        const end = oldTxt.length - suffix;
                        const rep = newTxt.slice(prefix, newTxt.length - suffix);
                        const spMatch = /^s([^-]+)-sp([^-]+)-p(\d+)/.exec(nl.id);
                        const tblMatch = /^s([^-]+)-tbl([^-]+)-r(\d+)-c(\d+)/.exec(nl.id);
                        if (spMatch) {
                            const partPath = slideMap.get(spMatch[1]);
                            check(partPath, 'missing', [change.blockId]);
                            const sDoc = getSlideDoc(partPath);
                            const sp = findShapeById(sDoc, spMatch[2]);
                            check(sp, 'missing', [change.blockId]);
                            const p = getShapeParagraphs(sp)[Number.parseInt(spMatch[3], 10)];
                            check(p, 'missing', [change.blockId]);
                            spliceDrawingParagraphText(sDoc, p, start, end, oldTxt.slice(start, end), rep);
                        }
                        else if (tblMatch) {
                            const partPath = slideMap.get(tblMatch[1]);
                            check(partPath, 'missing', [change.blockId]);
                            const sDoc = getSlideDoc(partPath);
                            const tbl = findTableByShapeId(sDoc, tblMatch[2]);
                            check(tbl, 'missing', [change.blockId]);
                            const rowIdx = Number.parseInt(tblMatch[3], 10);
                            const colIdx = Number.parseInt(tblMatch[4], 10);
                            const tr = pptxChildren(tbl, A_NS, 'tr')[rowIdx];
                            const tc = tr ? pptxChildren(tr, A_NS, 'tc')[colIdx] : undefined;
                            const txBody = tc ? pptxFirstChild(tc, A_NS, 'txBody') : undefined;
                            const p = txBody ? pptxFirstChild(txBody, A_NS, 'p') : undefined;
                            check(p, 'missing', [change.blockId]);
                            spliceDrawingParagraphText(sDoc, p, start, end, oldTxt.slice(start, end), rep);
                            void P_NS;
                        }
                        else {
                            throw new FailureError('invalid', [change.blockId]);
                        }
                    }
                }
                for (const [partPath, sDoc] of loadedDocs) {
                    parts[partPath] = new TextEncoder().encode(serializePptxXml(sDoc));
                }
                nextDocxBytes = await validateAndPackPptxAsync(parts, { dirtyParts: new Set(loadedDocs.keys()), domCache: loadedDocs });
                return projectPptx(parts, { author: 'human', updatedAt: new Date().toISOString(), previous: doc.blocks, domCache: loadedDocs });
            }
            return editBlocks(doc, input.changes, 'human');
        }, { docxBytes: () => nextDocxBytes });
        if ('ids' in result && Array.isArray(input?.changes))
            await this.discardStaged(id, input.changes.map(c => c?.body));
        return result;
    }
    async saveDocStructure(id, opId, epoch, revision, input) {
        const blocks = structuredClone(input);
        const result = await this.commit(id, opId, 'structure', [epoch, revision, blocks], (doc, _work, head) => {
            base(doc, epoch, revision);
            check(Array.isArray(blocks));
            check(blocks.length <= 2000, 'too-large');
            const updatedAt = new Date().toISOString();
            if (!blocks.length)
                return rebuild([], 'human', updatedAt);
            const old = new Map(doc.blocks.map(b => [b.id, b]));
            const retired = new Map(head.retired);
            return blocks.map(block => {
                const id = key(block.id);
                const previous = old.get(id);
                const body = bodyOf(block);
                if (previous && isDeepStrictEqual(body, bodyOf(previous)))
                    return previous;
                // A deleted block reinserted by Undo must not resurrect an old anchor.
                const prior = previous?.revision ?? retired.get(id) ?? 0;
                return { ...body, id, revision: prior + 1, author: 'human', updatedAt };
            });
        });
        if ('ids' in result && Array.isArray(blocks))
            await this.discardStaged(id, blocks);
        return result;
    }
    async discardStaged(id, bodies) {
        const attempted = new Set(bodies.flatMap(b => b?.kind === 'image' && typeof b.assetId === 'string'
            && /^[0-9a-f]{64}$/.test(b.assetId) ? [b.assetId] : []));
        if (!attempted.size)
            return;
        // Re-check durable HEAD, even after an ambiguous write failure. If we
        // cannot prove that no committed version refers to a file, keep it.
        await this.access(id, async () => {
            const retained = new Set((await this.head(id)).assets);
            for (const hash of attempted) {
                if (!retained.has(hash))
                    await rm(join(this.dir(id), 'assets', `${hash}.webp`), { force: true });
            }
        }).catch(() => { });
    }
    async restoreDocVersion(id, n, baseDocRevision, opId) {
        let restoredRawHtml;
        let restoredDocx;
        return this.commit(id, opId, 'restore', [n, baseDocRevision], async (doc, work, head) => {
            base(doc, doc.epoch, baseDocRevision);
            if (head.format === 'docx') {
                check(positive(n) && n <= head.revision, 'missing');
                const entry = head.history[n - 1];
                restoredDocx = new Uint8Array(await readFile(`${this.version(work.id, entry)}.docx`));
                return projectDocx(restoredDocx, { author: 'human', updatedAt: new Date().toISOString() });
            }
            if (head.format === 'pptx') {
                check(positive(n) && n <= head.revision, 'missing');
                const entry = head.history[n - 1];
                restoredDocx = new Uint8Array(await readFile(`${this.version(work.id, entry)}.pptx`));
                return projectPptx(restoredDocx, { author: 'human', updatedAt: new Date().toISOString() });
            }
            const saved = await this.snapshot(work, head, n);
            restoredRawHtml = saved.rawHtml;
            return rebuild(saved.blocks.map(bodyOf), 'human', new Date().toISOString());
        }, { rawHtml: () => restoredRawHtml, docxBytes: () => restoredDocx });
    }
    /**
     * Unified surgical OOXML commit for `matrix_studio_edit_docx`.
     * Executes replace/insert/delete/style/document directly on the `.docx` XML DOM,
     * runs all 5 pre-commit OOXML integrity gates, and commits atomically (`author: 'agent'`).
     */
    async applyDocxToolEdit(input, sessionId, preParsed = false) {
        let proposal;
        if (preParsed) {
            proposal = input;
        }
        else {
            const parsedResult = parseDocxProposalResult(structuredClone(input));
            if (!parsedResult.ok)
                return { ok: false, code: 'invalid', reason: parsedResult.reason };
            proposal = parsedResult.proposal;
        }
        const turn = await this.resolveOrRefreshTurn(proposal.requestId, sessionId);
        if (!turn) {
            return { ok: false, code: 'no-turn', reason: '未找到当前会话的活跃 Word 编辑上下文，请重新发起编辑或刷新页面。' };
        }
        const workId = turn.workId;
        const requestId = turn.requestId;
        const opId = `docx_${requestId.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 100)}_${Date.now().toString(36)}`;
        let diagnostic;
        let nextDocxBytes;
        let editedParts;
        const loadImageBytes = async (src) => {
            const assets = this.assets(workId);
            const asset = /^data:image\/(?:png|jpeg|webp);base64,/i.test(src)
                ? await assets.import(src)
                : await assets.importFile(src);
            const url = await assets.url(asset.assetId);
            const m = /^data:(image\/(?:png|jpeg|webp));base64,(.+)$/i.exec(url);
            check(m, 'invalid');
            return {
                bytes: new Uint8Array(Buffer.from(m[2], 'base64')),
                mime: m[1].toLowerCase(),
                width: asset.width,
                height: asset.height,
                assetId: asset.assetId,
            };
        };
        const result = await this.commit(workId, opId, 'docx-tool', [requestId, proposal], async (doc, work, head) => {
            if (doc.format !== 'docx') {
                diagnostic = '当前文档不是 Word (.docx) 格式，请改用 HTML 文档工具。';
                throw new FailureError('invalid');
            }
            const scope = await this.frozen(work, doc, requestId);
            if (scope.mode === 'ask') {
                diagnostic = '本轮对话为只读问答模式，不能修改文档。';
                throw new FailureError('invalid');
            }
            const entry = head.history[head.revision - 1];
            const parts = proposal.mode === 'document'
                ? createBlankDocxParts('')
                : (this.getPartsCache(work.id, head.revision, 'docx')
                    ?? await unpackDocxAsync(new Uint8Array(await readFile(`${this.version(work.id, entry)}.docx`))));
            const xmlDoc = parseXmlStrict(new TextDecoder().decode(parts['word/document.xml']), 'word/document.xml');
            const usedParaIds = ensureParaIds(xmlDoc);
            const paraIndex = indexParagraphsById(xmlDoc);
            let nextDocPrId = 100;
            const buildHelpers = {
                allocateParaId: () => newParaId(usedParaIds),
                embedImage: async (imageSrc, alt, widthPx, heightPx) => {
                    const img = await loadImageBytes(imageSrc);
                    const { registerImageInPackage } = await import('./docx/docx-ooxml.js');
                    const { rId } = registerImageInPackage(parts, img.bytes, img.mime);
                    const w = widthPx ?? Math.min(540, img.width || 480);
                    const h = heightPx ?? Math.round(w * ((img.height || 300) / (img.width || 480)));
                    return { rId, cx: Math.round(w * 9525), cy: Math.round(h * 9525), alt: alt ?? 'Word 图片', docPrId: nextDocPrId++ };
                },
            };
            const resolveNodeForBlock = (blockId, leafId) => {
                if (blockId.startsWith('tbl-')) {
                    const tbl = findTableById(xmlDoc, blockId);
                    if (!tbl) {
                        diagnostic = `未找到目标表格：${blockId}`;
                        throw new FailureError('missing');
                    }
                    return tbl;
                }
                const paraId = (leafId && leafId !== blockId ? leafId : blockId).replace(/-L$/, '').replace(/^list-/, '');
                const p = findParagraphById(xmlDoc, paraId, paraIndex);
                if (!p) {
                    diagnostic = `未找到目标段落：${paraId}`;
                    throw new FailureError('missing');
                }
                return p;
            };
            try {
                if (proposal.mode === 'document') {
                    if (proposal.baseDocRevision !== undefined && proposal.baseDocRevision !== doc.revision) {
                        diagnostic = `文档版本已更新（当前 v${doc.revision}，提案基线 v${proposal.baseDocRevision}），请基于最新版本重试。`;
                        throw new FailureError('stale');
                    }
                    await replaceBodyWithBlocks(xmlDoc, proposal.blocks, buildHelpers);
                }
                else if (proposal.mode === 'insert') {
                    if (proposal.position === 'end') {
                        await insertBlocksInBody(xmlDoc, 'end', undefined, proposal.blocks, buildHelpers);
                    }
                    else {
                        if (scope.mode !== 'ranges') {
                            diagnostic = '在目标前/后插入需要先选中目标；若要在文末追加请使用 position="end"。';
                            throw new FailureError('invalid');
                        }
                        const targets = selectionTargets(scope.selection);
                        const targetNo = proposal.target ?? (targets.length === 1 ? 1 : undefined);
                        const resolved = targetNo !== undefined ? targets.find(t => t.target === targetNo) : undefined;
                        if (!resolved) {
                            diagnostic = `无效的插入目标序号：${String(targetNo)}`;
                            throw new FailureError('invalid');
                        }
                        const blockId = resolved.kind === 'image' ? resolved.image.blockId : resolved.anchor.blockId;
                        const leafId = resolved.kind === 'range' ? resolved.anchor.leafId : undefined;
                        const node = resolveNodeForBlock(blockId, leafId);
                        await insertBlocksInBody(xmlDoc, proposal.position, node, proposal.blocks, buildHelpers);
                    }
                }
                else if (proposal.mode === 'delete') {
                    if (scope.mode !== 'ranges') {
                        diagnostic = '删除目标需要先在文档中选中对应内容。';
                        throw new FailureError('invalid');
                    }
                    const targets = selectionTargets(scope.selection);
                    for (const no of proposal.targets) {
                        const resolved = targets.find(t => t.target === no);
                        if (!resolved) {
                            diagnostic = `无效的删除目标序号：${no}`;
                            throw new FailureError('invalid');
                        }
                        const blockId = resolved.kind === 'image' ? resolved.image.blockId : resolved.anchor.blockId;
                        const leafId = resolved.kind === 'range' ? resolved.anchor.leafId : undefined;
                        const node = resolveNodeForBlock(blockId, leafId);
                        node.parentNode?.removeChild(node);
                    }
                }
                else if (proposal.mode === 'style') {
                    const applyOneDocxStyle = (spec) => {
                        if (scope.mode === 'ranges' && !spec.blockId) {
                            const allTargets = selectionTargets(scope.selection);
                            const targetNos = spec.targets && spec.targets.length > 0
                                ? spec.targets
                                : [spec.target ?? (allTargets.length === 1 ? 1 : undefined)];
                            for (const targetNo of targetNos) {
                                const resolved = targetNo !== undefined ? allTargets.find(t => t.target === targetNo) : undefined;
                                if (!resolved || resolved.kind !== 'range') {
                                    diagnostic = '仅支持对文字段落或表格目标调整样式。';
                                    throw new FailureError('invalid');
                                }
                                if (resolved.anchor.table) {
                                    const tbl = findTableById(xmlDoc, resolved.anchor.blockId);
                                    if (!tbl) {
                                        diagnostic = '未找到目标表格。';
                                        throw new FailureError('missing');
                                    }
                                    applyStyleToTableCells(xmlDoc, tbl, resolved.anchor.table.scope, resolved.anchor.table, spec);
                                }
                                else {
                                    const para = resolveNodeForBlock(resolved.anchor.blockId, resolved.anchor.leafId);
                                    if (para.localName !== 'p') {
                                        diagnostic = '目标不是段落或表格，无法直接应用样式。';
                                        throw new FailureError('invalid');
                                    }
                                    applyStyleToParagraph(xmlDoc, para, spec, {
                                        start: resolved.anchor.start,
                                        end: resolved.anchor.end,
                                        quote: resolved.anchor.quote,
                                    });
                                }
                            }
                        }
                        else if (spec.blockId) {
                            if (spec.blockId.startsWith('tbl-')) {
                                const tbl = findTableById(xmlDoc, spec.blockId);
                                if (!tbl) {
                                    diagnostic = `未找到目标表格：${spec.blockId}`;
                                    throw new FailureError('missing');
                                }
                                const tblScope = spec.rowIndex !== undefined ? 'row' : 'table';
                                applyStyleToTableCells(xmlDoc, tbl, tblScope, { rowIndex: spec.rowIndex }, spec);
                            }
                            else {
                                const para = resolveNodeForBlock(spec.blockId);
                                if (para.localName !== 'p') {
                                    diagnostic = '目标不是段落或表格，无法直接应用样式。';
                                    throw new FailureError('invalid');
                                }
                                applyStyleToParagraph(xmlDoc, para, spec);
                            }
                        }
                        else {
                            diagnostic = '调整样式请先在文档中选中目标，或在 mode="style" 中传入 blockId（表格行可附带 rowIndex）。';
                            throw new FailureError('invalid');
                        }
                    };
                    if (proposal.edits && proposal.edits.length > 0) {
                        for (const item of proposal.edits)
                            applyOneDocxStyle(item);
                    }
                    else {
                        applyOneDocxStyle(proposal);
                    }
                }
                else if (proposal.mode === 'replace') {
                    if (scope.mode !== 'ranges') {
                        diagnostic = '当前没有选中的局部目标，整篇起草请用 mode="document"，文末追加请用 mode="insert", position="end"。';
                        throw new FailureError('invalid');
                    }
                    const hasDocxStyle = (e) => e.headingLevel !== undefined || e.align !== undefined || e.bold !== undefined
                        || e.italic !== undefined || e.underline !== undefined || e.color !== undefined
                        || e.background !== undefined || e.highlight !== undefined || e.fontSize !== undefined;
                    const targets = selectionTargets(scope.selection);
                    const sorted = [...proposal.edits].sort((a, b) => {
                        const ta = targets.find(t => t.target === (a.target ?? 1));
                        const tb = targets.find(t => t.target === (b.target ?? 1));
                        return (tb?.kind === 'range' ? tb.anchor.start : 0) - (ta?.kind === 'range' ? ta.anchor.start : 0);
                    });
                    for (const edit of sorted) {
                        const targetNo = edit.target ?? (targets.length === 1 ? 1 : undefined);
                        const resolved = targetNo !== undefined ? targets.find(t => t.target === targetNo) : undefined;
                        if (!resolved) {
                            diagnostic = `无效的 target 序号：${String(targetNo)}`;
                            throw new FailureError('invalid');
                        }
                        if (resolved.kind === 'image') {
                            const para = resolveNodeForBlock(resolved.image.blockId);
                            if (edit.imageSrc) {
                                const img = await loadImageBytes(edit.imageSrc);
                                replaceImageInParagraph(parts, para, img.bytes, img.mime, { alt: edit.alt, widthPx: Math.min(540, img.width), heightPx: Math.min(400, img.height) });
                            }
                            else if (edit.alt !== undefined) {
                                const docPrs = para.getElementsByTagName('wp:docPr');
                                if (docPrs[0])
                                    docPrs[0].setAttribute('descr', edit.alt);
                            }
                            continue;
                        }
                        const anchor = resolved.anchor;
                        const withStyle = hasDocxStyle(edit);
                        if (anchor.table && (anchor.table.scope === 'cell' || anchor.table.scope === 'row' || anchor.table.scope === 'col')) {
                            const tbl = findTableById(xmlDoc, anchor.blockId);
                            if (!tbl) {
                                diagnostic = '未找到目标表格。';
                                throw new FailureError('missing');
                            }
                            const values = edit.cells ?? (edit.text !== undefined ? [edit.text] : undefined);
                            if (!values && !withStyle) {
                                diagnostic = '修改表格行列或单元格请提供 cells 数组或 text。';
                                throw new FailureError('invalid');
                            }
                            if (values)
                                updateTableCells(xmlDoc, tbl, anchor.table.scope, anchor.table, values);
                            if (withStyle)
                                applyStyleToTableCells(xmlDoc, tbl, anchor.table.scope, anchor.table, edit);
                            continue;
                        }
                        if (edit.blocks && edit.blocks.length > 0) {
                            const node = resolveNodeForBlock(anchor.blockId, anchor.leafId);
                            await insertBlocksInBody(xmlDoc, 'before', node, edit.blocks, buildHelpers);
                            node.parentNode?.removeChild(node);
                            continue;
                        }
                        if (edit.text !== undefined) {
                            const para = resolveNodeForBlock(anchor.blockId, anchor.leafId);
                            if (para.localName !== 'p') {
                                diagnostic = '目标不是文本段落，请传 blocks 或 cells。';
                                throw new FailureError('invalid');
                            }
                            const fullReplace = anchor.start === 0 && anchor.end === paragraphFlatText(para).length;
                            if (fullReplace) {
                                replaceParagraphText(xmlDoc, para, edit.text);
                            }
                            else {
                                spliceParagraphText(xmlDoc, para, anchor.start, anchor.end, anchor.quote, edit.text);
                            }
                            if (withStyle) {
                                applyStyleToParagraph(xmlDoc, para, edit, fullReplace ? undefined : { start: anchor.start, end: anchor.start + edit.text.length, quote: edit.text });
                            }
                            continue;
                        }
                        if (withStyle) {
                            const para = resolveNodeForBlock(anchor.blockId, anchor.leafId);
                            if (para.localName !== 'p') {
                                diagnostic = '目标不是段落，无法直接应用样式。';
                                throw new FailureError('invalid');
                            }
                            applyStyleToParagraph(xmlDoc, para, edit, { start: anchor.start, end: anchor.end, quote: anchor.quote });
                            continue;
                        }
                        diagnostic = `target ${targetNo} 缺少有效替换内容。`;
                        throw new FailureError('invalid');
                    }
                }
            }
            catch (err) {
                if (err instanceof DocxError) {
                    diagnostic = err.message;
                    throw new FailureError(err.code === 'stale' ? 'stale' : err.code === 'too-large' ? 'too-large' : 'invalid');
                }
                throw err;
            }
            try {
                nextDocxBytes = await validateAndPackDocxAsync(parts, {
                    docXml: xmlDoc,
                    incremental: proposal.mode !== 'document',
                });
                editedParts = parts;
            }
            catch (err) {
                diagnostic = err instanceof Error ? err.message : 'OOXML 预校验未通过';
                throw new FailureError('invalid');
            }
            const assets = this.assets(workId);
            return projectDocx(parts, {
                author: 'agent',
                updatedAt: new Date().toISOString(),
                previous: proposal.mode === 'document' ? undefined : doc.blocks,
                registerImage: async (bytes, mime) => (await assets.importBytes(bytes, mime)).assetId,
                xmlDoc,
            });
        }, { requestId, author: 'agent', reset: proposal.mode === 'document', docxBytes: () => nextDocxBytes, nextParts: () => editedParts });
        if (result.status === 'accepted' || result.status === 'unchanged') {
            return { ok: true, workId, revision: result.revision };
        }
        if (diagnostic)
            return { ok: false, code: result.status, reason: diagnostic };
        if (result.status === 'stale') {
            return { ok: false, code: 'stale', reason: '目标段落已被用户修改或版本已过期，请基于最新内容重新提交。' };
        }
        return { ok: false, code: result.status, reason: `Word 文档写入失败（${result.status}），请检查参数后重试。` };
    }
    /**
     * Unified surgical PresentationML / DrawingML commit for `matrix_studio_edit_pptx`.
     * Executes deck / add_slide / duplicate_slide / delete_slide / reorder_slides /
     * update_slide / replace / style directly on the `.pptx` package DOM, runs all
     * 6 OPC/XML integrity gates, and commits atomically (`author: 'agent'`).
     */
    async applyPptxToolEdit(input, sessionId, preParsed = false) {
        let proposal;
        if (preParsed) {
            proposal = input;
        }
        else {
            const parsedResult = parsePptxProposalResult(structuredClone(input));
            if (!parsedResult.ok)
                return { ok: false, code: 'invalid', reason: parsedResult.reason };
            proposal = parsedResult.proposal;
        }
        const turn = await this.resolveOrRefreshTurn(proposal.requestId, sessionId);
        if (!turn) {
            return { ok: false, code: 'no-turn', reason: '未找到当前会话的活跃 PPT 编辑上下文，请重新发起编辑或刷新页面。' };
        }
        const workId = turn.workId;
        const requestId = turn.requestId;
        const opId = `pptx_${requestId.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 100)}_${Date.now().toString(36)}`;
        let diagnostic;
        let nextPptxBytes;
        let editedParts;
        const loadImageBytes = async (src) => {
            const assets = this.assets(workId);
            const asset = /^data:image\/(?:png|jpeg|webp);base64,/i.test(src)
                ? await assets.import(src)
                : await assets.importFile(src);
            const url = await assets.url(asset.assetId);
            const m = /^data:(image\/(?:png|jpeg|webp));base64,(.+)$/i.exec(url);
            check(m, 'invalid');
            return {
                bytes: new Uint8Array(Buffer.from(m[2], 'base64')),
                mime: m[1].toLowerCase(),
                width: asset.width,
                height: asset.height,
                assetId: asset.assetId,
            };
        };
        const isReset = proposal.mode === 'deck' || proposal.mode === 'reorder_slides' || proposal.mode === 'delete_slide';
        const result = await this.commit(workId, opId, 'pptx-tool', [requestId, proposal], async (doc, work, head) => {
            if (doc.format !== 'pptx') {
                diagnostic = '当前文档不是 PPT (.pptx) 格式，请改用对应格式的工具。';
                throw new FailureError('invalid');
            }
            const scope = await this.frozen(work, doc, requestId);
            if (scope.mode === 'ask') {
                diagnostic = '本轮对话为只读问答模式，不能修改演示文稿。';
                throw new FailureError('invalid');
            }
            const entry = head.history[head.revision - 1];
            let parts = proposal.mode === 'deck'
                ? createBlankPptxParts(work.title, proposal.theme ?? 'business')
                : (this.getPartsCache(work.id, head.revision, 'pptx')
                    ?? await unpackPptxAsync(new Uint8Array(await readFile(`${this.version(work.id, entry)}.pptx`))));
            const domCache = new Map();
            const dirtyParts = new Set();
            const dirtySlideIds = new Set();
            const pathToSlideId = new Map();
            if (proposal.mode !== 'deck') {
                for (const s of listSlides(parts))
                    pathToSlideId.set(s.partPath, s.slideId);
            }
            const markSlideDirty = (partPath, withRels = false) => {
                dirtyParts.add(partPath);
                if (withRels) {
                    dirtyParts.add(relsPathFor(partPath));
                    dirtyParts.add('[Content_Types].xml');
                }
                const sid = pathToSlideId.get(partPath);
                if (sid)
                    dirtySlideIds.add(sid);
            };
            const loadSlideDocByPath = (partPath) => {
                let sDoc = domCache.get(partPath);
                if (!sDoc) {
                    sDoc = parsePptxXml(new TextDecoder().decode(parts[partPath]), partPath);
                    domCache.set(partPath, sDoc);
                }
                return sDoc;
            };
            const saveSlideDoc = (partPath, sDoc) => {
                domCache.set(partPath, sDoc);
                parts[partPath] = new TextEncoder().encode(serializePptxXml(sDoc));
                markSlideDirty(partPath, true);
            };
            const buildAndInsertSlide = async (slideInput, theme, position, targetIdx) => {
                const placeholderXml = buildSlideXml({ ...slideInput, imageSrc: undefined }, theme ?? 'business');
                const { partPath } = addSlideToDeck(parts, position, targetIdx, placeholderXml, {
                    layoutIndex: layoutIndexFor(slideInput.layout),
                    notes: slideInput.notes,
                });
                if (slideInput.imageSrc && (slideInput.layout === 'imageText' || slideInput.imageSrc)) {
                    const img = await loadImageBytes(slideInput.imageSrc);
                    const { rId } = registerPptxImage(parts, partPath, img.bytes, img.mime);
                    const withImgXml = buildSlideXml(slideInput, theme ?? 'business', {
                        imageRId: rId, imageCx: img.width || 640, imageCy: img.height || 400,
                    });
                    parts[partPath] = new TextEncoder().encode(withImgXml);
                }
                return partPath;
            };
            try {
                if (proposal.mode === 'deck') {
                    if (proposal.baseDocRevision !== undefined && proposal.baseDocRevision !== doc.revision) {
                        diagnostic = `演示文稿版本已更新（当前 v${doc.revision}，提案基线 v${proposal.baseDocRevision}），请基于最新版本重试。`;
                        throw new FailureError('stale');
                    }
                    const theme = proposal.theme ?? 'business';
                    // Replace the blank cover slide with the requested slides
                    const firstInput = proposal.slides[0];
                    const firstImg = firstInput.imageSrc ? await loadImageBytes(firstInput.imageSrc) : undefined;
                    const firstPart = listSlides(parts)[0].partPath;
                    const firstRel = firstImg ? registerPptxImage(parts, firstPart, firstImg.bytes, firstImg.mime) : undefined;
                    parts[firstPart] = new TextEncoder().encode(buildSlideXml(firstInput, theme, {
                        ...(firstRel ? { imageRId: firstRel.rId, imageCx: firstImg.width || 640, imageCy: firstImg.height || 400 } : {}),
                    }));
                    if (firstInput.notes && firstInput.notes.trim())
                        setSlideNotes(parts, firstPart, firstInput.notes.trim());
                    if (proposal.slides.length > 1) {
                        const batchSpecs = proposal.slides.slice(1).map(sInput => ({
                            slideXml: buildSlideXml({ ...sInput, imageSrc: undefined }, theme),
                            layoutIndex: layoutIndexFor(sInput.layout),
                            notes: sInput.notes,
                        }));
                        const inserted = addSlidesBatchToDeck(parts, 'end', undefined, batchSpecs);
                        for (let i = 0; i < inserted.length; i++) {
                            const sInput = proposal.slides[i + 1];
                            if (sInput.imageSrc) {
                                const img = await loadImageBytes(sInput.imageSrc);
                                const { rId } = registerPptxImage(parts, inserted[i].partPath, img.bytes, img.mime);
                                parts[inserted[i].partPath] = new TextEncoder().encode(buildSlideXml(sInput, theme, {
                                    imageRId: rId, imageCx: img.width || 640, imageCy: img.height || 400,
                                }));
                            }
                        }
                    }
                }
                else if (proposal.mode === 'add_slide') {
                    const slides = listSlides(parts);
                    const targetIdx = proposal.slideNumber !== undefined ? proposal.slideNumber - 1 : undefined;
                    if (targetIdx !== undefined && (targetIdx < 0 || targetIdx >= slides.length)) {
                        diagnostic = `无效的 slideNumber：${proposal.slideNumber}（当前共 ${slides.length} 页）。`;
                        throw new FailureError('invalid');
                    }
                    let cursor = targetIdx;
                    for (const sInput of proposal.slides) {
                        await buildAndInsertSlide(sInput, proposal.theme ?? 'business', proposal.position, cursor);
                        if (cursor !== undefined && proposal.position !== 'before')
                            cursor++;
                    }
                }
                else if (proposal.mode === 'duplicate_slide') {
                    duplicateSlideInDeck(parts, proposal.slideNumber - 1, proposal.position ?? 'after');
                }
                else if (proposal.mode === 'delete_slide') {
                    deleteSlideFromDeck(parts, proposal.slideNumbers.map(n => n - 1));
                }
                else if (proposal.mode === 'reorder_slides') {
                    reorderSlidesInDeck(parts, { order: proposal.order, from: proposal.from, to: proposal.to });
                }
                else if (proposal.mode === 'update_slide') {
                    const slides = listSlides(parts);
                    const ref = slides[proposal.slideNumber - 1];
                    if (!ref) {
                        diagnostic = `未找到第 ${proposal.slideNumber} 张幻灯片（当前共 ${slides.length} 页）。`;
                        throw new FailureError('missing');
                    }
                    if (proposal.slide) {
                        const img = proposal.slide.imageSrc ? await loadImageBytes(proposal.slide.imageSrc) : undefined;
                        const rel = img ? registerPptxImage(parts, ref.partPath, img.bytes, img.mime) : undefined;
                        parts[ref.partPath] = new TextEncoder().encode(buildSlideXml({
                            ...proposal.slide,
                            ...(proposal.background ? { background: proposal.background } : {}),
                        }, proposal.theme ?? 'business', {
                            ...(rel ? { imageRId: rel.rId, imageCx: img.width || 640, imageCy: img.height || 400 } : {}),
                        }));
                    }
                    else if (proposal.background) {
                        const sDoc = loadSlideDocByPath(ref.partPath);
                        setSlideBackground(sDoc, proposal.background);
                        saveSlideDoc(ref.partPath, sDoc);
                    }
                    if (proposal.notes !== undefined) {
                        setSlideNotes(parts, ref.partPath, proposal.notes);
                    }
                    else if (proposal.slide?.notes !== undefined) {
                        setSlideNotes(parts, ref.partPath, proposal.slide.notes);
                    }
                }
                else if (proposal.mode === 'style') {
                    const slides = listSlides(parts);
                    const slideMap = new Map(slides.map(s => [s.slideId, s.partPath]));
                    const applyBlockStyle = (blockId, leafId, tableScope, coords, spec, range) => {
                        const spMatch = /^s([^-]+)-sp([^-]+)-p(\d+)/.exec(blockId);
                        const tblMatch = /^s([^-]+)-tbl([^-]+)/.exec(blockId);
                        const cellMatch = leafId ? /^s([^-]+)-tbl([^-]+)-r(\d+)-c(\d+)/.exec(leafId) : null;
                        if (tblMatch) {
                            const partPath = slideMap.get(tblMatch[1]);
                            if (!partPath)
                                throw new PptxError('missing', `未找到目标表格所在幻灯片：${blockId}`);
                            const sDoc = loadSlideDocByPath(partPath);
                            const tbl = findTableByShapeId(sDoc, tblMatch[2]);
                            if (!tbl)
                                throw new PptxError('missing', `未找到目标表格：${blockId}`);
                            const effScope = tableScope ?? (cellMatch ? 'cell' : (coords.rowIndex !== undefined ? 'row' : 'table'));
                            const effCoords = {
                                rowIndex: coords.rowIndex ?? (cellMatch ? Number.parseInt(cellMatch[3], 10) : undefined),
                                colIndex: coords.colIndex ?? (cellMatch ? Number.parseInt(cellMatch[4], 10) : undefined),
                            };
                            applyStyleToPptxTableCells(sDoc, tbl, effScope, effCoords, spec);
                            saveSlideDoc(partPath, sDoc);
                            return;
                        }
                        if (spMatch) {
                            const partPath = slideMap.get(spMatch[1]);
                            if (!partPath)
                                throw new PptxError('missing', `未找到目标文本所在幻灯片：${blockId}`);
                            const sDoc = loadSlideDocByPath(partPath);
                            const sp = findShapeById(sDoc, spMatch[2]);
                            if (!sp)
                                throw new PptxError('missing', `未找到目标文本框：${blockId}`);
                            if (spec.background !== undefined) {
                                applyStyleToPptxShape(sDoc, sp, spec);
                            }
                            else {
                                const p = getShapeParagraphs(sp)[Number.parseInt(spMatch[3], 10)];
                                if (!p)
                                    throw new PptxError('missing', `未找到目标段落：${blockId}`);
                                applyStyleToPptxParagraph(sDoc, p, spec, range);
                            }
                            saveSlideDoc(partPath, sDoc);
                            return;
                        }
                        throw new PptxError('invalid', `不支持对该块类型直接应用样式：${blockId}`);
                    };
                    const applyOnePptxStyle = (spec) => {
                        if (scope.mode === 'ranges' && !spec.blockId && spec.slideNumber === undefined) {
                            const allTargets = selectionTargets(scope.selection);
                            const targetNos = spec.targets && spec.targets.length > 0
                                ? spec.targets
                                : [spec.target ?? (allTargets.length === 1 ? 1 : undefined)];
                            for (const targetNo of targetNos) {
                                const resolved = targetNo !== undefined ? allTargets.find(t => t.target === targetNo) : undefined;
                                if (!resolved || resolved.kind !== 'range') {
                                    diagnostic = '仅支持对文本框段落或表格目标调整样式。';
                                    throw new FailureError('invalid');
                                }
                                applyBlockStyle(resolved.anchor.blockId, resolved.anchor.leafId, resolved.anchor.table?.scope, { rowIndex: resolved.anchor.table?.rowIndex, colIndex: resolved.anchor.table?.colIndex }, spec, { start: resolved.anchor.start, end: resolved.anchor.end, quote: resolved.anchor.quote });
                            }
                        }
                        else if (spec.blockId) {
                            applyBlockStyle(spec.blockId, undefined, undefined, { rowIndex: spec.rowIndex }, spec);
                        }
                        else if (spec.slideNumber !== undefined && spec.background) {
                            const ref = slides[spec.slideNumber - 1];
                            if (!ref)
                                throw new PptxError('missing', `未找到第 ${spec.slideNumber} 张幻灯片。`);
                            const sDoc = loadSlideDocByPath(ref.partPath);
                            setSlideBackground(sDoc, spec.background);
                            saveSlideDoc(ref.partPath, sDoc);
                        }
                        else {
                            diagnostic = '调整样式请先在幻灯片中选中目标，或传入 blockId（表格行可附带 rowIndex）/ slideNumber。';
                            throw new FailureError('invalid');
                        }
                    };
                    if (proposal.edits && proposal.edits.length > 0) {
                        for (const item of proposal.edits)
                            applyOnePptxStyle(item);
                    }
                    else {
                        applyOnePptxStyle(proposal);
                    }
                }
                else if (proposal.mode === 'replace') {
                    if (scope.mode !== 'ranges') {
                        diagnostic = '当前没有选中的局部目标。整套起草请用 mode="deck"，新增页面请用 mode="add_slide"，更新整页请用 mode="update_slide"。';
                        throw new FailureError('invalid');
                    }
                    const hasPptxStyle = (e) => e.align !== undefined || e.bold !== undefined || e.italic !== undefined
                        || e.underline !== undefined || e.color !== undefined || e.background !== undefined
                        || e.highlight !== undefined || e.fontSize !== undefined;
                    const slideMap = new Map(listSlides(parts).map(s => [s.slideId, s.partPath]));
                    const targets = selectionTargets(scope.selection);
                    const sorted = [...proposal.edits].sort((a, b) => {
                        const ta = targets.find(t => t.target === (a.target ?? 1));
                        const tb = targets.find(t => t.target === (b.target ?? 1));
                        return (tb?.kind === 'range' ? tb.anchor.start : 0) - (ta?.kind === 'range' ? ta.anchor.start : 0);
                    });
                    for (const edit of sorted) {
                        const targetNo = edit.target ?? (targets.length === 1 ? 1 : undefined);
                        const resolved = targetNo !== undefined ? targets.find(t => t.target === targetNo) : undefined;
                        if (!resolved) {
                            diagnostic = `无效的 target 序号：${String(targetNo)}`;
                            throw new FailureError('invalid');
                        }
                        if (resolved.kind === 'image') {
                            const picMatch = /^s([^-]+)-pic([^-]+)/.exec(resolved.image.blockId);
                            if (!picMatch)
                                throw new PptxError('invalid', '目标不是可替换的幻灯片图片。');
                            const partPath = slideMap.get(picMatch[1]);
                            if (!partPath)
                                throw new PptxError('missing', '未找到目标图片所在幻灯片。');
                            const sDoc = loadSlideDocByPath(partPath);
                            const picEl = findPicByShapeId(sDoc, picMatch[2]);
                            if (!picEl)
                                throw new PptxError('missing', '未找到目标图片节点。');
                            if (edit.imageSrc) {
                                const img = await loadImageBytes(edit.imageSrc);
                                replacePptxImage(parts, partPath, picEl, img.bytes, img.mime, edit.alt);
                            }
                            else if (edit.alt !== undefined) {
                                const cNvPr = picEl.getElementsByTagName('p:cNvPr')[0];
                                if (cNvPr)
                                    cNvPr.setAttribute('descr', edit.alt);
                            }
                            saveSlideDoc(partPath, sDoc);
                            continue;
                        }
                        const anchor = resolved.anchor;
                        const withStyle = hasPptxStyle(edit);
                        const tblMatch = /^s([^-]+)-tbl([^-]+)/.exec(anchor.blockId);
                        if (tblMatch && anchor.table && (anchor.table.scope === 'cell' || anchor.table.scope === 'row' || anchor.table.scope === 'col')) {
                            const partPath = slideMap.get(tblMatch[1]);
                            if (!partPath)
                                throw new PptxError('missing', '未找到目标表格所在幻灯片。');
                            const sDoc = loadSlideDocByPath(partPath);
                            const tbl = findTableByShapeId(sDoc, tblMatch[2]);
                            if (!tbl)
                                throw new PptxError('missing', '未找到目标表格。');
                            const values = edit.cells ?? (edit.text !== undefined ? [edit.text] : undefined);
                            if (!values && !withStyle)
                                throw new PptxError('invalid', '修改表格行列或单元格请提供 cells 数组或 text。');
                            if (values)
                                updatePptxTableCells(sDoc, tbl, anchor.table.scope, anchor.table, values);
                            if (withStyle)
                                applyStyleToPptxTableCells(sDoc, tbl, anchor.table.scope, anchor.table, edit);
                            saveSlideDoc(partPath, sDoc);
                            continue;
                        }
                        if (edit.text !== undefined || withStyle) {
                            const spMatch = /^s([^-]+)-sp([^-]+)-p(\d+)/.exec(anchor.blockId);
                            const cellMatch = /^s([^-]+)-tbl([^-]+)-r(\d+)-c(\d+)/.exec(anchor.leafId);
                            if (spMatch) {
                                const partPath = slideMap.get(spMatch[1]);
                                if (!partPath)
                                    throw new PptxError('missing', '未找到目标文本所在幻灯片。');
                                const sDoc = loadSlideDocByPath(partPath);
                                const sp = findShapeById(sDoc, spMatch[2]);
                                if (!sp)
                                    throw new PptxError('missing', '未找到目标文本框。');
                                const p = getShapeParagraphs(sp)[Number.parseInt(spMatch[3], 10)];
                                if (!p)
                                    throw new PptxError('missing', '未找到目标段落。');
                                let fullReplace = false;
                                if (edit.text !== undefined) {
                                    fullReplace = anchor.start === 0 && anchor.end === drawingParagraphFlatText(p).length;
                                    if (fullReplace) {
                                        replaceDrawingParagraphText(sDoc, p, edit.text);
                                    }
                                    else {
                                        spliceDrawingParagraphText(sDoc, p, anchor.start, anchor.end, anchor.quote, edit.text);
                                    }
                                }
                                if (withStyle) {
                                    if (edit.background !== undefined) {
                                        applyStyleToPptxShape(sDoc, sp, edit);
                                    }
                                    else {
                                        const styleRange = edit.text !== undefined
                                            ? (fullReplace ? undefined : { start: anchor.start, end: anchor.start + edit.text.length, quote: edit.text })
                                            : { start: anchor.start, end: anchor.end, quote: anchor.quote };
                                        applyStyleToPptxParagraph(sDoc, p, edit, styleRange);
                                    }
                                }
                                saveSlideDoc(partPath, sDoc);
                                continue;
                            }
                            if (cellMatch) {
                                const partPath = slideMap.get(cellMatch[1]);
                                if (!partPath)
                                    throw new PptxError('missing', '未找到目标表格所在幻灯片。');
                                const sDoc = loadSlideDocByPath(partPath);
                                const tbl = findTableByShapeId(sDoc, cellMatch[2]);
                                if (!tbl)
                                    throw new PptxError('missing', '未找到目标表格。');
                                const cellCoords = {
                                    rowIndex: Number.parseInt(cellMatch[3], 10),
                                    colIndex: Number.parseInt(cellMatch[4], 10),
                                };
                                if (edit.text !== undefined) {
                                    updatePptxTableCells(sDoc, tbl, 'cell', cellCoords, [edit.text]);
                                }
                                if (withStyle) {
                                    applyStyleToPptxTableCells(sDoc, tbl, 'cell', cellCoords, edit);
                                }
                                saveSlideDoc(partPath, sDoc);
                                continue;
                            }
                            throw new PptxError('invalid', '目标不是可替换的文本段落或单元格。');
                        }
                        diagnostic = `target ${targetNo} 缺少有效替换内容。`;
                        throw new FailureError('invalid');
                    }
                }
            }
            catch (err) {
                if (err instanceof PptxError) {
                    diagnostic = err.message;
                    throw new FailureError(err.code === 'stale' ? 'stale' : err.code === 'too-large' ? 'too-large' : err.code === 'missing' ? 'missing' : 'invalid');
                }
                throw err;
            }
            const isLocalSlideEdit = (proposal.mode === 'replace' || proposal.mode === 'style' || proposal.mode === 'update_slide')
                && dirtyParts.size > 0;
            try {
                nextPptxBytes = await validateAndPackPptxAsync(parts, isLocalSlideEdit ? { dirtyParts, domCache } : { domCache });
                editedParts = parts;
            }
            catch (err) {
                diagnostic = err instanceof Error ? err.message : 'PPTX OOXML 预校验未通过';
                throw new FailureError('invalid');
            }
            const assets = this.assets(workId);
            return projectPptx(parts, {
                author: 'agent',
                updatedAt: new Date().toISOString(),
                previous: isReset ? undefined : doc.blocks,
                registerImage: async (bytes, mime) => (await assets.importBytes(bytes, mime)).assetId,
                domCache,
                ...(isLocalSlideEdit && dirtySlideIds.size > 0 ? { dirtySlideIds } : {}),
            });
        }, { requestId, author: 'agent', reset: isReset, docxBytes: () => nextPptxBytes, nextParts: () => editedParts });
        if (result.status === 'accepted' || result.status === 'unchanged') {
            return { ok: true, workId, revision: result.revision };
        }
        if (diagnostic)
            return { ok: false, code: result.status, reason: diagnostic };
        if (result.status === 'stale') {
            return { ok: false, code: 'stale', reason: '目标幻灯片内容已被修改或版本已过期，请基于最新内容重新提交。' };
        }
        return { ok: false, code: result.status, reason: `PPT 写入失败（${result.status}），请检查参数后重试。` };
    }
    consume(requestId) {
        const turn = this.turns.get(requestId);
        if (turn?.context) {
            if (this.pendingTurns.get(turn.context.sessionId) === requestId) {
                this.pendingTurns.delete(turn.context.sessionId);
            }
            if (this.activeTurns.get(turn.context.sessionId) === requestId) {
                this.activeTurns.delete(turn.context.sessionId);
            }
        }
        if (turn)
            delete turn.context;
    }
    invalidate(id) {
        for (const [requestId, turn] of this.turns) {
            if (turn.context?.workId === id) {
                if (this.pendingTurns.get(turn.context.sessionId) === requestId) {
                    this.pendingTurns.delete(turn.context.sessionId);
                }
                if (this.activeTurns.get(turn.context.sessionId) === requestId) {
                    this.activeTurns.delete(turn.context.sessionId);
                }
                delete turn.context;
            }
        }
    }
    async validateTurn(work, doc, context) {
        const { scope, requestId, sessionId } = context;
        check(isDocId(requestId) && work.id === context.workId && sessionId && work.sessionId === sessionId);
        if (scope.mode === 'document') {
            base(doc, scope.epoch, scope.baseDocRevision);
            return;
        }
        check(scope.mode === 'ranges' || scope.mode === 'ask');
        const { selection } = scope;
        check(scope.mode === 'ask' || selection.ranges.length > 0 || selection.images.length > 0);
        validateSelection(doc, selection);
        check(selection.images.length <= 4, 'too-large');
        const assets = this.assets(work.id);
        for (const image of selection.images) {
            const block = doc.blocks.find(b => b.id === image.blockId);
            if (block?.kind === 'html') {
                const validAsset = image.assetId === block.id || /^[a-f0-9]{64}$/i.test(image.assetId);
                check(block.revision === image.baseRevision && validAsset && /<img[\s>]/i.test(block.html), 'stale');
                continue;
            }
            check(block?.kind === 'image' && block.revision === image.baseRevision && block.assetId === image.assetId, 'stale');
            const data = await assets.read(block.assetId);
            check(image.sha256 === data.sha256 && image.mime === data.mime && image.width === data.width &&
                image.height === data.height && image.alt === block.alt, 'stale');
        }
    }
    async prepareDocTurn(input) {
        const context = structuredClone(input);
        const { requestId, workId } = context;
        return this.access(workId, async (work) => {
            const doc = await this.snapshot(work, await this.head(workId));
            await this.validateTurn(work, doc, context);
            const now = Date.now();
            for (const [id, turn] of this.turns)
                if (turn.expires <= now)
                    this.turns.delete(id);
            const existing = this.turns.get(requestId);
            check(!existing || isDeepStrictEqual(existing.context, context));
            const expires = existing?.expires ?? now + 30 * 60_000;
            if (!existing) {
                const turn = { context, expires };
                this.turns.set(requestId, turn);
                setTimeout(() => {
                    if (this.turns.get(requestId) === turn) {
                        if (this.pendingTurns.get(context.sessionId) === requestId) {
                            this.pendingTurns.delete(context.sessionId);
                        }
                        this.turns.delete(requestId);
                    }
                }, expires - now).unref();
            }
            if (context.scope.mode === 'document') {
                this.pendingTurns.delete(context.sessionId);
            }
            else {
                this.pendingTurns.set(context.sessionId, requestId);
            }
            this.activeTurns.set(context.sessionId, requestId);
            return { requestId, expiresAt: new Date(expires).toISOString() };
        });
    }
    /**
     * Take the pending selection turn for a session when the user sends a message,
     * leaving it frozen in `turns` so the model's edit proposal can still apply.
     */
    async takeSessionTurn(work, doc) {
        const sessionId = work.sessionId;
        if (!sessionId)
            return undefined;
        const pendingId = this.pendingTurns.get(sessionId);
        if (!pendingId)
            return undefined;
        this.pendingTurns.delete(sessionId);
        const entry = this.turns.get(pendingId);
        if (!entry?.context || entry.expires <= Date.now() || entry.context.workId !== work.id) {
            return undefined;
        }
        try {
            await this.validateTurn(work, doc, entry.context);
            return entry.context;
        }
        catch {
            return undefined;
        }
    }
    async cancelDocTurn(workId, requestId) {
        return this.access(workId, async () => {
            const turn = this.turns.get(requestId);
            if (turn?.context?.workId !== workId || turn.expires <= Date.now())
                return false;
            this.consume(requestId);
            return true;
        });
    }
    async frozen(work, doc, requestId) {
        const turn = this.turns.get(requestId);
        check(turn?.context && turn.expires > Date.now(), 'stale');
        await this.validateTurn(work, doc, turn.context);
        return turn.context.scope;
    }
    async applyDocPatch(id, opId, requestId, input) {
        const proposal = structuredClone(input);
        return this.commit(id, opId, 'ranges', [requestId, proposal], async (doc, work) => {
            const parsed = parseProposal(proposal);
            check(parsed && 'kind' in parsed && parsed.kind === 'ranges' && parsed.requestId === requestId);
            const scope = await this.frozen(work, doc, requestId);
            check(scope.mode === 'ranges');
            return editBlocks(doc, applyRanges(doc, scope.selection, parsed), 'agent');
        }, { requestId });
    }
    async adoptDoc(id, opId, requestId, input) {
        const proposal = structuredClone(input);
        return this.commit(id, opId, 'document', [requestId, proposal], async (doc, work) => {
            const parsed = parseProposal(proposal);
            check(parsed && 'kind' in parsed && parsed.kind === 'document' && parsed.requestId === requestId);
            const scope = await this.frozen(work, doc, requestId);
            check(scope.mode === 'document' && parsed.baseDocRevision === scope.baseDocRevision);
            const bodies = parseHtml(parsed.html);
            check(bodies.length && bodies.every(b => b.kind !== 'image'));
            return rebuild(bodies, 'agent', new Date().toISOString());
        }, { requestId });
    }
    /**
     * Resolve an active turn, or if a previous tool call in the same agent turn
     * already consumed the initial turn, mint a fresh document-scope turn for
     * the session's bound work so multi-step edits succeed without `no-turn`.
     */
    async resolveOrRefreshTurn(requestId, sessionId) {
        const active = this.resolveActiveTurn(requestId, sessionId);
        if (active) {
            if (!requestId && active.scope.mode === 'document') {
                const doc = await this.readDoc(active.workId).catch(() => undefined);
                if (doc && (doc.revision !== active.scope.baseDocRevision || doc.epoch !== active.scope.epoch)) {
                    const fresh = {
                        workId: active.workId,
                        sessionId: active.sessionId,
                        requestId: docId(),
                        scope: { mode: 'document', baseDocRevision: doc.revision, epoch: doc.epoch },
                    };
                    try {
                        await this.prepareDocTurn(fresh);
                        return fresh;
                    }
                    catch {
                        return undefined;
                    }
                }
            }
            return active;
        }
        if (!sessionId)
            return undefined;
        const work = await this.findDocWorkBySession(sessionId).catch(() => undefined);
        if (!work)
            return undefined;
        const doc = await this.readDoc(work.id).catch(() => undefined);
        if (!doc)
            return undefined;
        const fresh = {
            workId: work.id,
            sessionId,
            requestId: docId(),
            scope: { mode: 'document', baseDocRevision: doc.revision, epoch: doc.epoch },
        };
        try {
            await this.prepareDocTurn(fresh);
            return fresh;
        }
        catch {
            return undefined;
        }
    }
    /**
     * Resolve the active frozen turn for a tool call without requiring the model
     * to copy `requestId` or `blockId` when a session has an active turn.
     */
    resolveActiveTurn(requestId, sessionId) {
        const now = Date.now();
        if (requestId) {
            const entry = this.turns.get(requestId);
            if (entry?.context && entry.expires > now)
                return entry.context;
        }
        if (sessionId) {
            const activeId = this.activeTurns.get(sessionId);
            if (activeId) {
                const entry = this.turns.get(activeId);
                if (entry?.context && entry.expires > now)
                    return entry.context;
            }
            // Fallback: find newest unexpired turn matching sessionId.
            let matched;
            for (const turn of this.turns.values()) {
                if (turn.context?.sessionId === sessionId && turn.expires > now)
                    matched = turn.context;
            }
            if (matched)
                return matched;
        }
        // Single-session fallback when host exec context did not carry sessionId.
        const live = [...this.turns.values()].filter(t => t.context && t.expires > now);
        if (live.length === 1)
            return live[0].context;
        return undefined;
    }
    /** Read-only source inspection for interactive `rawHtml` documents (`mode: "inspect"`). */
    async inspectRawHtml(input, sessionId) {
        const turn = this.resolveActiveTurn(input.requestId, sessionId);
        if (!turn) {
            return { ok: false, code: 'no-turn', reason: '未找到当前会话的活跃文档编辑上下文，请重新发起编辑或刷新页面。' };
        }
        try {
            return await this.access(turn.workId, async (work) => {
                const doc = await this.snapshot(work, await this.head(work.id));
                if (doc.rawHtml === undefined) {
                    return { ok: false, code: 'invalid', reason: '当前文档不是交互式 HTML（无 rawHtml），无需使用 mode="inspect"。' };
                }
                const sliced = inspectRawHtmlSlice(doc.rawHtml, input);
                if (!sliced.ok)
                    return { ok: false, code: 'invalid', reason: sliced.reason };
                return { ok: true, workId: work.id, text: sliced.text };
            });
        }
        catch (error) {
            return { ok: false, code: failure(error).status, reason: '读取文档源码失败，请重试。' };
        }
    }
    /**
     * Unified backend atomic commit for `matrix_studio_edit_doc`.
     * Performs structural validation, CSS scoping, managed image import, and
     * non-adjusted region view preservation in one transaction (`author: 'agent'`).
     */
    async applyToolEdit(input, sessionId) {
        const parsed = parseProposal(structuredClone(input));
        if (!parsed) {
            return { ok: false, code: 'invalid', reason: '工具参数格式无效，请检查 mode/edits/html 字段。' };
        }
        const turn = this.resolveActiveTurn(parsed.requestId, sessionId);
        if (!turn) {
            return { ok: false, code: 'no-turn', reason: '未找到当前会话的活跃文档编辑上下文，请重新发起编辑或刷新页面。' };
        }
        const workId = turn.workId;
        const requestId = turn.requestId;
        const opId = `tool_${requestId.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 100)}_${Date.now().toString(36)}`;
        let diagnostic;
        let updatedRawHtml;
        let preserveRawHtml = false;
        const importImageSource = async (src) => {
            const assets = this.assets(workId);
            if (/^data:image\/(?:png|jpeg|webp);base64,/i.test(src)) {
                return assets.import(src);
            }
            return assets.importFile(src);
        };
        const result = await this.commit(workId, opId, 'tool-edit', [requestId, parsed], async (doc, work) => {
            const scope = await this.frozen(work, doc, requestId);
            if (scope.mode === 'ask') {
                diagnostic = '本轮对话为只读问答模式，不能修改文档。';
                throw new FailureError('invalid');
            }
            // 1. Simplified local replace (`mode: 'replace'`)
            if ('mode' in parsed && parsed.mode === 'replace') {
                const hasRawEdits = parsed.edits.some(e => e.find !== undefined || e.replace !== undefined);
                if (hasRawEdits) {
                    if (!parsed.edits.every(e => e.find !== undefined && e.replace !== undefined)) {
                        diagnostic = '交互式 HTML 补丁的所有 edits 项都必须成对提供 find 和 replace。';
                        throw new FailureError('invalid');
                    }
                    if (doc.rawHtml === undefined) {
                        diagnostic = '当前文档不含交互式 rawHtml，请按 target 序号提交 text/html/cells/imageSrc。';
                        throw new FailureError('invalid');
                    }
                    let workingRaw = doc.rawHtml;
                    for (let i = 0; i < parsed.edits.length; i++) {
                        const { find, replace } = parsed.edits[i];
                        const hits = findMatchLines(workingRaw, find);
                        if (hits.length === 0) {
                            diagnostic = `第 ${i + 1} 条补丁的 find 在当前 rawHtml 中未找到匹配（0 次）。请先调用 mode="inspect"（传 query 或 startLine/endLine）核对精确原文与缩进后重试。`;
                            throw new FailureError('invalid');
                        }
                        if (hits.length > 1) {
                            diagnostic = `第 ${i + 1} 条补丁的 find 在当前 rawHtml 中命中了多处（行号：${hits.map(n => `L${n}`).join(', ')}），请在 find 中包含更多前后文以确保唯一匹配。`;
                            throw new FailureError('invalid');
                        }
                        const at = workingRaw.indexOf(find);
                        workingRaw = workingRaw.slice(0, at) + replace + workingRaw.slice(at + find.length);
                    }
                    const checkInteractive = validateInteractiveHtml(workingRaw);
                    if (!checkInteractive.ok) {
                        diagnostic = checkInteractive.reason;
                        throw new FailureError('invalid');
                    }
                    let bodies;
                    try {
                        bodies = this.importedBodies(workingRaw);
                    }
                    catch {
                        diagnostic = '替换后的交互式 HTML 无法解析出有效页面内容，请检查结构后重试。';
                        throw new FailureError('invalid');
                    }
                    updatedRawHtml = workingRaw;
                    preserveRawHtml = true;
                    return rebuild(bodies, 'agent', new Date().toISOString());
                }
                if (scope.mode !== 'ranges') {
                    diagnostic = '当前没有选中的局部区域，整篇起草或改写请使用 mode="regenerate" 或 kind="document"。';
                    throw new FailureError('invalid');
                }
                const targets = selectionTargets(scope.selection);
                if (targets.length === 0) {
                    diagnostic = '当前选区为空，无法执行局部替换。';
                    throw new FailureError('invalid');
                }
                const working = new Map();
                const getWorking = (blockId) => {
                    let entry = working.get(blockId);
                    if (!entry) {
                        const orig = doc.blocks.find(b => b.id === blockId);
                        check(orig, 'missing', [blockId]);
                        entry = { blockId: orig.id, baseRevision: orig.revision, body: validateBody(orig) };
                        working.set(blockId, entry);
                    }
                    return entry;
                };
                const applySingleReplace = async (edit) => {
                    const targetNo = edit.target ?? (targets.length === 1 ? 1 : undefined);
                    if (targetNo === undefined) {
                        diagnostic = `本轮共有 ${targets.length} 个选中目标，每条 edit 必须指定 target 序号（1~${targets.length}）。`;
                        throw new FailureError('invalid');
                    }
                    const resolved = targets.find(t => t.target === targetNo);
                    if (!resolved) {
                        diagnostic = `无效的 target 序号 ${targetNo}（有效范围：1~${targets.length}）。`;
                        throw new FailureError('invalid');
                    }
                    if (resolved.kind === 'image') {
                        const imgRef = resolved.image;
                        const entry = getWorking(imgRef.blockId);
                        if (edit.imageSrc !== undefined) {
                            let asset;
                            try {
                                asset = await importImageSource(edit.imageSrc);
                            }
                            catch (err) {
                                const msg = err instanceof Error ? err.message : 'invalid';
                                diagnostic = msg === 'missing'
                                    ? `图片路径不存在：${edit.imageSrc}，请确认生图文件已落盘后传入正确的绝对路径或 data:image/*。`
                                    : msg === 'too-large'
                                        ? '新图片超出 8MB 大小限制，请压缩后重试。'
                                        : '新图片格式无效（仅支持有效 PNG/JPEG/WebP 本地文件或 data:image/*）。';
                                throw new FailureError('invalid');
                            }
                            if (entry.body.kind === 'image') {
                                const nextAlt = edit.alt ?? entry.body.alt;
                                const nextCaption = edit.caption !== undefined
                                    ? { id: entry.body.caption.id, runs: edit.caption ? [{ text: edit.caption, marks: [] }] : [] }
                                    : entry.body.caption;
                                entry.body = validateBody({ kind: 'image', assetId: asset.assetId, alt: nextAlt, caption: nextCaption });
                            }
                            else if (entry.body.kind === 'html') {
                                const res = replaceImageByPath(entry.body.html, imgRef.domPath, asset.assetId, edit.alt);
                                if (!res.ok) {
                                    diagnostic = res.reason;
                                    throw new FailureError('invalid');
                                }
                                entry.body = validateBody({ kind: 'html', html: res.html });
                            }
                            else {
                                diagnostic = '目标块不是图片或 HTML 区块，无法替换图片。';
                                throw new FailureError('invalid');
                            }
                            return;
                        }
                        if (edit.html !== undefined && entry.body.kind === 'html' && imgRef.domPath) {
                            const checkHtml = validateDocHtml(edit.html);
                            if (!checkHtml.ok) {
                                diagnostic = checkHtml.reason;
                                throw new FailureError('invalid');
                            }
                            const res = replaceSubtreeByPath(entry.body.html, imgRef.domPath, edit.html, entry.blockId);
                            if (!res.ok) {
                                diagnostic = res.reason;
                                throw new FailureError('invalid');
                            }
                            entry.body = validateBody({ kind: 'html', html: res.html });
                            return;
                        }
                        if (entry.body.kind === 'image' && (edit.alt !== undefined || edit.caption !== undefined)) {
                            const nextAlt = edit.alt ?? entry.body.alt;
                            const nextCaption = edit.caption !== undefined
                                ? { id: entry.body.caption.id, runs: edit.caption ? [{ text: edit.caption, marks: [] }] : [] }
                                : entry.body.caption;
                            entry.body = validateBody({ kind: 'image', assetId: entry.body.assetId, alt: nextAlt, caption: nextCaption });
                            return;
                        }
                        diagnostic = '替换图片目标时请传入 imageSrc（新图片本地路径或 data:image/*）、alt/caption 或内联 <svg> html。';
                        throw new FailureError('invalid');
                    }
                    // Range / Element / Table target
                    const anchor = resolved.anchor;
                    const entry = getWorking(anchor.blockId);
                    // Table column replacement
                    if (anchor.table?.scope === 'col') {
                        if (!edit.cells || edit.cells.length === 0) {
                            diagnostic = `target ${targetNo} 是表格整列，请传 cells 数组（按从上到下顺序对应每一行单元格）。`;
                            throw new FailureError('invalid');
                        }
                        const res = replaceTableCol(entry.body, anchor.table, edit.cells, entry.blockId);
                        if (!res.ok) {
                            diagnostic = res.reason;
                            throw new FailureError('invalid');
                        }
                        entry.body = res.body;
                        return;
                    }
                    // Table row replacement
                    if (anchor.table?.scope === 'row') {
                        const rowHtml = edit.html ?? (edit.cells ? `<tr>${edit.cells.map(c => `<td>${c}</td>`).join('')}</tr>` : undefined);
                        if (!rowHtml) {
                            diagnostic = `target ${targetNo} 是表格整行，请传更新后的 <tr>...</tr> html 或 cells 数组。`;
                            throw new FailureError('invalid');
                        }
                        const res = replaceTableRow(entry.body, anchor.table, rowHtml, entry.blockId);
                        if (!res.ok) {
                            diagnostic = res.reason;
                            throw new FailureError('invalid');
                        }
                        entry.body = res.body;
                        return;
                    }
                    // DOM subtree replacement (card, cell, SVG, callout, etc.)
                    if (anchor.domPath && entry.body.kind === 'html') {
                        const htmlPayload = edit.html ?? (edit.text !== undefined ? `<${anchor.domPath.tag}>${edit.text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')}</${anchor.domPath.tag}>` : undefined);
                        if (!htmlPayload) {
                            diagnostic = `target ${targetNo} 需要传入替换后的 html 或 text。`;
                            throw new FailureError('invalid');
                        }
                        const checkHtml = validateDocHtml(htmlPayload);
                        if (!checkHtml.ok) {
                            diagnostic = checkHtml.reason;
                            throw new FailureError('invalid');
                        }
                        const res = replaceSubtreeByPath(entry.body.html, anchor.domPath, htmlPayload, entry.blockId);
                        if (!res.ok) {
                            diagnostic = res.reason;
                            throw new FailureError('invalid');
                        }
                        entry.body = validateBody({ kind: 'html', html: res.html });
                        return;
                    }
                    // Text range with styled HTML upgrade. HTML blocks stamp leafId === blockId
                    // even for a text selection, so a missing domPath/table/html means the
                    // user selected words (not a picked element) and expects an inline splice
                    // that preserves the block's outer container/list/card markup.
                    const htmlTextRange = entry.body.kind === 'html' && !anchor.domPath && !anchor.table && anchor.html === undefined;
                    const htmlTextPartial = htmlTextRange && entry.body.kind === 'html'
                        && (anchor.start > 0 || anchor.end < htmlBlockText(entry.body.html).length);
                    if (edit.html !== undefined && (anchor.leafId !== anchor.blockId || htmlTextRange)) {
                        if (htmlTextPartial && entry.body.kind === 'html') {
                            const blockText = htmlBlockText(entry.body.html);
                            const payloadText = htmlBlockText(edit.html).replace(/\s+/g, ' ').trim();
                            const quoteNorm = anchor.quote.replace(/\s+/g, ' ').trim();
                            const before = blockText.slice(0, anchor.start).replace(/\s+/g, ' ').trim();
                            const after = blockText.slice(anchor.end).replace(/\s+/g, ' ').trim();
                            const leakedBefore = before.length >= 2 && !quoteNorm.includes(before) && payloadText.includes(before);
                            const leakedAfter = after.length >= 2 && !quoteNorm.includes(after) && payloadText.includes(after);
                            if (leakedBefore || leakedAfter) {
                                diagnostic = `target ${targetNo} 只引用了部分文字。请只提交该选区的替换 html（行内片段），不要重写整段或整块。`;
                                throw new FailureError('invalid');
                            }
                        }
                        if (entry.body.kind !== 'html') {
                            const prepared = prepareInlineHtmlFragment(edit.html, entry.blockId);
                            if (!prepared.ok) {
                                diagnostic = prepared.reason;
                                throw new FailureError('invalid');
                            }
                            const slot = spliceStructuredLeafInlineSlot(entry.body, anchor, prepared.html);
                            if (!slot.ok) {
                                diagnostic = slot.reason;
                                throw new FailureError('invalid');
                            }
                            entry.pendingInlineSlots ??= new Map();
                            entry.pendingInlineSlots.set(slot.marker, slot.html);
                            return;
                        }
                        const res = spliceTextAsInlineHtml(entry.body, anchor, edit.html, entry.blockId);
                        if (!res.ok) {
                            diagnostic = res.reason;
                            throw new FailureError('invalid');
                        }
                        entry.body = res.body;
                        return;
                    }
                    // Whole block HTML replacement (e.g. structured table or whole html block)
                    if (edit.html !== undefined) {
                        const checkHtml = validateDocHtml(edit.html);
                        if (!checkHtml.ok) {
                            diagnostic = checkHtml.reason;
                            throw new FailureError('invalid');
                        }
                        const scoped = scopeBlockHtmlStyles(edit.html, entry.blockId);
                        if (!scoped.ok) {
                            diagnostic = scoped.reason;
                            throw new FailureError('invalid');
                        }
                        const parsedBodies = parseHtml(scoped.html);
                        entry.body = parsedBodies.length === 1
                            ? validateBody(parsedBodies[0])
                            : validateBody({ kind: 'html', html: sanitizeFragment(scoped.html) });
                        return;
                    }
                    // Plain text splice
                    if (edit.text !== undefined) {
                        if (/<\/?(?:span|div|p|section|table|strong|em|mark|style|svg|h[1-6]|ul|ol|li|blockquote|pre|code|img)\b[^>]*>/i.test(edit.text)) {
                            diagnostic = 'text 字段仅支持纯文本；若需修改样式或 HTML 结构，请改传 html 字段。';
                            throw new FailureError('invalid');
                        }
                        const changes = applyRanges({ ...doc, blocks: doc.blocks.map(b => b.id === entry.blockId ? { ...entry.body, id: b.id, revision: b.revision, author: b.author, updatedAt: b.updatedAt } : b) }, { ...scope.selection, ranges: [anchor], images: [] }, { kind: 'ranges', requestId, edits: [{ rangeId: anchor.rangeId, baseRevision: anchor.baseRevision, replacementText: edit.text }] });
                        if (changes[0])
                            entry.body = changes[0].body;
                        return;
                    }
                    diagnostic = `target ${targetNo} 缺少有效的替换内容。`;
                    throw new FailureError('invalid');
                };
                // Apply range edits in descending start order when multiple text edits touch the same leaf.
                const sortedEdits = [...parsed.edits].sort((a, b) => {
                    const ta = targets.find(t => t.target === (a.target ?? 1));
                    const tb = targets.find(t => t.target === (b.target ?? 1));
                    const sa = ta?.kind === 'range' ? ta.anchor.start : 0;
                    const sb = tb?.kind === 'range' ? tb.anchor.start : 0;
                    return sb - sa;
                });
                for (const edit of sortedEdits) {
                    await applySingleReplace(edit);
                }
                for (const entry of working.values()) {
                    if (entry.pendingInlineSlots && entry.pendingInlineSlots.size > 0) {
                        const finalized = finalizeStructuredInlineSlots(entry.body, entry.pendingInlineSlots);
                        if (!finalized.ok) {
                            diagnostic = finalized.reason;
                            throw new FailureError('invalid');
                        }
                        entry.body = finalized.body;
                    }
                }
                return editBlocks(doc, [...working.values()].map(({ blockId, baseRevision, body }) => ({ blockId, baseRevision, body })), 'agent');
            }
            // 2. Controlled whole-document regeneration (`mode: 'regenerate'`)
            if ('mode' in parsed && parsed.mode === 'regenerate') {
                if (doc.rawHtml !== undefined && hasInteractiveScript(parsed.html)) {
                    const checkInteractive = validateInteractiveHtml(parsed.html);
                    if (!checkInteractive.ok) {
                        diagnostic = checkInteractive.reason;
                        throw new FailureError('invalid');
                    }
                    let bodies;
                    try {
                        bodies = this.importedBodies(parsed.html);
                    }
                    catch {
                        diagnostic = '重生成的交互式 HTML 无法解析出有效页面内容，请检查结构后重试。';
                        throw new FailureError('invalid');
                    }
                    updatedRawHtml = parsed.html;
                    preserveRawHtml = true;
                    return rebuild(bodies, 'agent', new Date().toISOString());
                }
                const checkHtml = validateDocHtml(parsed.html);
                if (!checkHtml.ok) {
                    diagnostic = checkHtml.reason;
                    throw new FailureError('invalid');
                }
                const bodies = parseHtml(parsed.html);
                check(bodies.length > 0);
                // Verify every referenced managed asset exists in DocAssets.
                const assets = this.assets(workId);
                for (const assetId of extractManagedAssets(bodies)) {
                    try {
                        await assets.read(assetId);
                    }
                    catch {
                        diagnostic = `引用的图片资产 asset:${assetId} 不存在，请保留文档原有的 assetId 或重新生成图片。`;
                        throw new FailureError('invalid');
                    }
                }
                if (scope.mode === 'ranges') {
                    const editedBlockIds = new Set([
                        ...scope.selection.ranges.map(r => r.blockId),
                        ...scope.selection.images.map(i => i.blockId),
                    ]);
                    const preserved = verifyNonAdjustedPreserved(doc, bodies, editedBlockIds);
                    if (!preserved.ok) {
                        diagnostic = preserved.reason;
                        throw new FailureError('invalid');
                    }
                }
                return rebuild(bodies, 'agent', new Date().toISOString());
            }
            // 3. Legacy `kind: 'blocks'`
            if ('kind' in parsed && parsed.kind === 'blocks') {
                if (scope.mode === 'ranges') {
                    const allowed = new Set([
                        ...scope.selection.ranges.map(r => r.blockId),
                        ...scope.selection.images.map(i => i.blockId),
                    ]);
                    const outside = parsed.blocks.filter(b => !allowed.has(b.blockId));
                    if (outside.length > 0) {
                        diagnostic = `本次只允许修改用户引用的区块（${[...allowed].join('、')}），请勿改动未引用的区块（${outside.map(o => o.blockId).join('、')}）。`;
                        throw new FailureError('invalid');
                    }
                }
                const changes = [];
                for (const item of parsed.blocks) {
                    const checkHtml = validateDocHtml(item.html);
                    if (!checkHtml.ok) {
                        diagnostic = `块 ${item.blockId} 校验失败：\n${checkHtml.reason}`;
                        throw new FailureError('invalid');
                    }
                    const scoped = scopeBlockHtmlStyles(item.html, item.blockId);
                    if (!scoped.ok) {
                        diagnostic = scoped.reason;
                        throw new FailureError('invalid');
                    }
                    const bodies = parseHtml(scoped.html);
                    const body = bodies.length === 1 ? bodies[0] : validateBody({ kind: 'html', html: sanitizeFragment(scoped.html) });
                    changes.push({ blockId: item.blockId, baseRevision: item.baseRevision, body });
                }
                return editBlocks(doc, changes, 'agent');
            }
            // 4. Legacy `kind: 'ranges'`
            if ('kind' in parsed && parsed.kind === 'ranges') {
                check(scope.mode === 'ranges');
                return editBlocks(doc, applyRanges(doc, scope.selection, parsed), 'agent');
            }
            // 5. Legacy `kind: 'document'`
            if ('kind' in parsed && parsed.kind === 'document') {
                check(scope.mode === 'document' && parsed.baseDocRevision === scope.baseDocRevision);
                const checkHtml = validateDocHtml(parsed.html);
                if (!checkHtml.ok) {
                    diagnostic = checkHtml.reason;
                    throw new FailureError('invalid');
                }
                const bodies = parseHtml(parsed.html);
                check(bodies.length > 0 && bodies.every(b => b.kind !== 'image'));
                return rebuild(bodies, 'agent', new Date().toISOString());
            }
            throw new FailureError('invalid');
        }, {
            requestId,
            author: 'agent',
            reset: ('mode' in parsed && (parsed.mode === 'regenerate' || (parsed.mode === 'replace' && parsed.edits.some(e => e.find !== undefined)))) || ('kind' in parsed && parsed.kind === 'document'),
            rawHtml: () => (preserveRawHtml ? updatedRawHtml : undefined),
        });
        if (result.status === 'accepted' || result.status === 'unchanged') {
            return { ok: true, workId, revision: result.revision };
        }
        return {
            ok: false,
            code: result.status,
            reason: diagnostic ?? (result.status === 'stale'
                ? '文档内容已被更新，当前选区版本已过期，请重新核对后再修改。'
                : result.status === 'too-large'
                    ? '修改后的内容超出文档大小限制，请精简后重试。'
                    : '文档写入校验未通过，请检查 HTML 结构与参数后重试。'),
        };
    }
    /**
     * Execute a `matrix_studio_edit_markdown` tool call directly inside `DocStore`.
     */
    async applyMarkdownToolEdit(input, sessionId) {
        const parsedResult = parseMarkdownProposalResult(structuredClone(input));
        if (!parsedResult.ok) {
            return { ok: false, code: 'invalid', reason: parsedResult.reason };
        }
        const parsed = parsedResult.proposal;
        const turn = this.resolveActiveTurn(parsed.requestId, sessionId);
        if (!turn) {
            return { ok: false, code: 'no-turn', reason: '未找到当前会话的活跃文档编辑上下文，请重新发起编辑或刷新页面。' };
        }
        const workId = turn.workId;
        const requestId = turn.requestId;
        const opId = `md_${requestId.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 100)}_${Date.now().toString(36)}`;
        let diagnostic;
        const importImageSource = async (src) => {
            const assets = this.assets(workId);
            if (/^data:image\/(?:png|jpeg|webp);base64,/i.test(src)) {
                return assets.import(src);
            }
            return assets.importFile(src);
        };
        const result = await this.commit(workId, opId, 'markdown-tool-edit', [requestId, parsed], async (doc, work) => {
            if (doc.format !== 'markdown') {
                diagnostic = '当前文档不是 Markdown 格式，请使用对应格式的编辑工具。';
                throw new FailureError('invalid');
            }
            const scope = await this.frozen(work, doc, requestId);
            if (scope.mode === 'ask') {
                diagnostic = '本轮对话为只读问答模式，不能修改文档。';
                throw new FailureError('invalid');
            }
            if (parsed.mode === 'document' || parsed.mode === 'regenerate') {
                if (parsed.mode === 'document' && parsed.baseDocRevision !== undefined && parsed.baseDocRevision !== doc.revision) {
                    diagnostic = `文档已更新至 v${doc.revision}（你传入了 v${parsed.baseDocRevision}），请基于最新版本重试。`;
                    throw new FailureError('stale');
                }
                const bodies = markdownToBodies(parsed.markdown);
                if (bodies.length === 0) {
                    diagnostic = '提交的 Markdown 内容解析后为空，请提供有效正文。';
                    throw new FailureError('invalid');
                }
                const assets = this.assets(workId);
                for (const body of bodies) {
                    if (body.kind === 'image') {
                        try {
                            const asset = await assets.read(body.assetId);
                            check(asset.assetId === body.assetId);
                        }
                        catch {
                            diagnostic = `Markdown 中引用了不存在的托管图片 asset:${body.assetId}。`;
                            throw new FailureError('invalid');
                        }
                    }
                }
                return rebuild(bodies, 'agent', new Date().toISOString());
            }
            // Local replace (`mode: 'replace'`)
            if (scope.mode !== 'ranges') {
                diagnostic = '当前没有选中的局部区域，整篇起草或改写请使用 mode="document"。';
                throw new FailureError('invalid');
            }
            const targets = selectionTargets(scope.selection);
            if (targets.length === 0) {
                diagnostic = '当前选区为空，无法执行局部替换。';
                throw new FailureError('invalid');
            }
            const now = new Date().toISOString();
            const nextBlocks = doc.blocks.map(b => structuredClone(b));
            const blockIndexById = () => new Map(nextBlocks.map((b, idx) => [b.id, idx]));
            const resolveTarget = (editTarget) => {
                if (editTarget !== undefined) {
                    const found = targets.find(t => t.target === editTarget);
                    if (!found) {
                        diagnostic = `未找到目标序号 ${editTarget}（当前仅支持 1~${targets.length}）。`;
                        throw new FailureError('invalid');
                    }
                    return found;
                }
                if (targets.length !== 1) {
                    diagnostic = `当前有 ${targets.length} 个引用目标，请为每条 edit 明确指定 target 序号（1~${targets.length}）。`;
                    throw new FailureError('invalid');
                }
                return targets[0];
            };
            for (const edit of parsed.edits) {
                const chosen = resolveTarget(edit.target);
                const idxMap = blockIndexById();
                const targetBlockId = chosen.kind === 'image' ? chosen.image.blockId : chosen.anchor.blockId;
                const bIdx = idxMap.get(targetBlockId);
                if (bIdx === undefined) {
                    diagnostic = `目标块 ${targetBlockId} 已不存在。`;
                    throw new FailureError('missing', [targetBlockId]);
                }
                const block = nextBlocks[bIdx];
                if (chosen.kind === 'image') {
                    if (block.kind !== 'image') {
                        diagnostic = `目标 ${chosen.target} 不是图片块。`;
                        throw new FailureError('invalid');
                    }
                    let assetId = block.assetId;
                    if (edit.imageSrc !== undefined) {
                        try {
                            const imported = await importImageSource(edit.imageSrc);
                            assetId = imported.assetId;
                        }
                        catch {
                            diagnostic = `目标 ${chosen.target} 的图片导入失败，请确认 imageSrc 为有效的本地图片路径或 data:image/*。`;
                            throw new FailureError('invalid');
                        }
                    }
                    const nextAlt = edit.alt ?? block.alt;
                    const nextCaption = edit.caption !== undefined
                        ? { id: block.caption.id, runs: inlineRuns(edit.caption) }
                        : block.caption;
                    const nextBody = validateBody({ kind: 'image', assetId, alt: nextAlt, caption: nextCaption });
                    nextBlocks[bIdx] = { ...nextBody, id: block.id, revision: block.revision + 1, author: 'agent', updatedAt: now };
                    continue;
                }
                const anchor = chosen.anchor;
                if (block.kind === 'table' && anchor.table && edit.cells !== undefined) {
                    const rows = block.rows.map(row => row.map(cell => structuredClone(cell)));
                    if (anchor.table.scope === 'col') {
                        const colIdx = anchor.table.colIndex ?? 0;
                        if (edit.cells.length !== rows.length) {
                            diagnostic = `目标 ${chosen.target} 表格该列共有 ${rows.length} 个单元格，但传入了 ${edit.cells.length} 项。`;
                            throw new FailureError('invalid');
                        }
                        for (let r = 0; r < rows.length; r++) {
                            const cell = rows[r][colIdx];
                            if (cell)
                                rows[r][colIdx] = { id: cell.id, runs: inlineRuns(edit.cells[r]) };
                        }
                    }
                    else if (anchor.table.scope === 'row') {
                        const rowIdx = anchor.table.rowIndex ?? 0;
                        const row = rows[rowIdx];
                        if (!row || edit.cells.length !== row.length) {
                            diagnostic = `目标 ${chosen.target} 表格该行共有 ${row?.length ?? 0} 个单元格，但传入了 ${edit.cells.length} 项。`;
                            throw new FailureError('invalid');
                        }
                        for (let c = 0; c < row.length; c++) {
                            row[c] = { id: row[c].id, runs: inlineRuns(edit.cells[c]) };
                        }
                    }
                    const nextBody = validateBody({ kind: 'table', headers: block.headers, rows });
                    nextBlocks[bIdx] = { ...nextBody, id: block.id, revision: block.revision + 1, author: 'agent', updatedAt: now };
                    continue;
                }
                if (edit.text !== undefined) {
                    const leaf = leaves(block).find(l => l.id === anchor.leafId);
                    if (!leaf) {
                        diagnostic = `目标 ${chosen.target} 的文本片段不存在。`;
                        throw new FailureError('invalid');
                    }
                    const fullText = leafText(leaf);
                    const start = Math.max(0, Math.min(anchor.start, fullText.length));
                    const end = Math.max(start, Math.min(anchor.end, fullText.length));
                    const spliced = fullText.slice(0, start) + edit.text + fullText.slice(end);
                    leaf.runs = spliced.length > 0 ? [{ text: spliced, marks: [] }] : [];
                    const nextBody = validateBody(bodyOf(block));
                    nextBlocks[bIdx] = { ...nextBody, id: block.id, revision: block.revision + 1, author: 'agent', updatedAt: now };
                    continue;
                }
                if (edit.markdown !== undefined) {
                    const leaf = leaves(block).find(l => l.id === anchor.leafId);
                    const fullText = leaf ? leafText(leaf) : '';
                    const isPartialLeaf = leaf !== undefined
                        && (anchor.start > 0 || anchor.end < fullText.length)
                        && !edit.markdown.includes('\n');
                    if (isPartialLeaf && leaf) {
                        const start = Math.max(0, Math.min(anchor.start, fullText.length));
                        const end = Math.max(start, Math.min(anchor.end, fullText.length));
                        const before = fullText.slice(0, start);
                        const after = fullText.slice(end);
                        leaf.runs = [
                            ...(before ? [{ text: before, marks: [] }] : []),
                            ...inlineRuns(edit.markdown),
                            ...(after ? [{ text: after, marks: [] }] : []),
                        ];
                        const nextBody = validateBody(bodyOf(block));
                        nextBlocks[bIdx] = { ...nextBody, id: block.id, revision: block.revision + 1, author: 'agent', updatedAt: now };
                        continue;
                    }
                    const parsedBodies = markdownToBodies(edit.markdown);
                    if (parsedBodies.length === 0) {
                        diagnostic = `目标 ${chosen.target} 的 markdown 解析后为空。`;
                        throw new FailureError('invalid');
                    }
                    const replacements = parsedBodies.map((body, idx) => {
                        const cloned = structuredClone(validateBody(body));
                        for (const l of leaves(cloned))
                            l.id = docId();
                        return {
                            ...cloned,
                            id: idx === 0 ? block.id : docId(),
                            revision: idx === 0 ? block.revision + 1 : 1,
                            author: 'agent',
                            updatedAt: now,
                        };
                    });
                    nextBlocks.splice(bIdx, 1, ...replacements);
                    continue;
                }
                diagnostic = `目标 ${chosen.target} 缺少可应用的替换字段。`;
                throw new FailureError('invalid');
            }
            return nextBlocks;
        }, {
            requestId,
            author: 'agent',
            reset: parsed.mode === 'document' || parsed.mode === 'regenerate',
        });
        if (result.status === 'accepted' || result.status === 'unchanged') {
            return { ok: true, workId, revision: result.revision };
        }
        return {
            ok: false,
            code: result.status,
            reason: diagnostic ?? `提交 Markdown 编辑失败（${result.status}），请检查内容后重试。`,
        };
    }
    /**
     * Write one assistant answer into the body as the user asked, without a
     * proposal object.
     *
     * This is the path a plain answer takes: the model wrote the article as prose
     * instead of calling the tool, so the words themselves are the result. The
     * commit is an ordinary full-document replace, keyed by `opId`, so a retry
     * returns the first receipt and a concurrent edit makes it `stale` rather
     * than overwriting someone's typing.
     * @param id - the work.
     * @param opId - idempotency key for this exact write.
     * @param expectedRevision - the revision the answer was written against.
     * @param bodies - already-parsed blocks.
     * @param replace - true replaces the body, false appends to it.
     */
    /**
     * Write assistant-produced bodies into the body.
     *
     * This is the path a conversation takes when it is the writing surface: the
     * answer is already the document the user asked for, so it is committed
     * instead of parked as a proposal. Replacing the body resets identity and
     * epoch, like any other whole-document write; appending keeps the epoch so
     * existing anchors stay comparable.
     * @param id - the work.
     * @param opId - idempotency key, so a retry returns the first receipt.
     * @param expectedRevision - the revision the answer was written against.
     * @param bodies - blocks the caller already sanitized.
     * @param replace - true replaces the body, false appends to it.
     */
    async writeAnswer(id, opId, expectedRevision, bodies, replace) {
        const input = structuredClone(bodies);
        // The payload deliberately leaves out the target revision: the key names one
        // answer, and the same answer offered again — after the document has moved on
        // — is the same request, not a conflict. The revision is still enforced
        // inside the change, so a first attempt against newer words is refused.
        return this.commit(id, opId, replace ? 'answer' : 'answer-append', [replace, input], (doc) => {
            check(Array.isArray(input) && input.length > 0);
            check(positive(expectedRevision) && expectedRevision <= doc.revision);
            // The answer was written for these words. If they have moved, the write
            // is refused rather than landing on text nobody read.
            check(expectedRevision === doc.revision, 'stale');
            // Same rule as `adoptDoc`: an answer cannot mint image references, because
            // only the host creates assets and one invented id would render as a gap.
            const added = rebuild(input, 'agent', new Date().toISOString());
            check(added.every(block => block.kind !== 'image'));
            return replace ? added : [...doc.blocks, ...added];
        }, { author: 'agent', reset: replace });
    }
    /** Read one stored work by id, for the session index. */
    async readWorkById(id) {
        return this.readWork(this.works, assertWorkId(id));
    }
    /** Find the doc work that owns one conversation, so a turn can be contextualized. */
    async findDocWorkBySession(sessionId) {
        if (!this.worksDir || typeof sessionId !== 'string' || sessionId.length === 0)
            return undefined;
        const cachedId = this.sessionToWorkId.get(sessionId);
        if (cachedId !== undefined) {
            const work = await this.readWork(this.worksDir, cachedId).catch(() => undefined);
            if (work !== undefined && work.channel === 'doc' && work.sessionId === sessionId)
                return work;
            this.sessionToWorkId.delete(sessionId);
        }
        const names = await readdir(this.worksDir).catch(() => []);
        let found;
        for (const name of names.sort()) {
            if (!name.endsWith('.json') || name.startsWith('.'))
                continue;
            const id = name.slice(0, -'.json'.length);
            let work;
            try {
                work = await this.readWork(this.worksDir, id);
            }
            catch {
                continue;
            }
            if (work.channel === 'doc' && work.sessionId === sessionId) {
                // Keep looking: a stale duplicate must not shadow the newest binding.
                if (found === undefined || (work.updatedAt ?? '') > (found.updatedAt ?? ''))
                    found = work;
            }
        }
        if (found !== undefined)
            this.sessionToWorkId.set(sessionId, found.id);
        return found;
    }
    async importDocImage(id, dataUrl) {
        return this.access(id, async () => this.assets(id).import(dataUrl));
    }
    async getDocAsset(id, assetId) {
        return this.readOnly(id, async () => this.assets(id).read(assetId));
    }
    async getDocThumbnail(id, assetId) {
        return this.readOnly(id, async () => this.assets(id).url(assetId, true));
    }
    async checkDocTurn(id, requestId) {
        await this.readOnly(id, async (work) => {
            const { doc } = await this.readHeadAndLatest(work);
            await this.frozen(work, doc, requestId);
        });
    }
    async prepareDocImages(id, requestId) {
        return this.readOnly(id, async (work) => {
            const { doc } = await this.readHeadAndLatest(work);
            const scope = await this.frozen(work, doc, requestId);
            if (scope.mode === 'document')
                return [];
            const assets = this.assets(id);
            let bytes = 0;
            const handles = [];
            for (const { refId, ordinal, assetId, blockId } of scope.selection.images) {
                let handle;
                if (/^[a-f0-9]{64}$/i.test(assetId)) {
                    handle = await assets.url(assetId.toLowerCase(), true);
                }
                else {
                    const block = doc.blocks.find(b => b.id === blockId);
                    if (block?.kind === 'html') {
                        const match = /\bsrc="(data:image\/(?:png|jpeg|webp|gif);base64,[^"]+)"/i.exec(block.html);
                        if (match?.[1])
                            handle = match[1];
                    }
                }
                if (!handle)
                    continue;
                bytes += Buffer.byteLength(handle.slice(handle.indexOf(',') + 1), 'base64');
                check(bytes <= 12 * 1024 ** 2, 'too-large');
                handles.push({ refId, ordinal, handle });
            }
            return handles.sort((a, b) => a.ordinal - b.ordinal);
        });
    }
}
// Reset operations regenerate identities. Compare their actual contents.
function content(block) {
    const body = structuredClone(bodyOf(block));
    for (const leaf of leaves(body))
        leaf.id = '';
    return body;
}
//# sourceMappingURL=doc-store.js.map