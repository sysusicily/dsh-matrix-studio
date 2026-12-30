/**
 * WeChat Official Account adapter.
 * Secrets are read from a vault. Search uses public web results and keeps only articles that open.
 */
import { createHash } from 'node:crypto';
import { compareHtml } from '../../../../shared/style-fingerprint.js';
import { DEFAULT_ARTICLE_THEME, sanitizeWechatHtml } from '../../../../shared/article.js';
import { isWechatImage } from '../../../../shared/style-fingerprint.js';
import { validateTietu } from '../../../../shared/tietu.js';
import { computeCoverCrops, WX_COVER_HEIGHT, WX_COVER_WIDTH } from '../../../../shared/wx-cover.js';
import { withFidelity, withMediaCache, wxTypeOf } from '../../../../shared/work.js';
import { cacheFrom, collectBoard } from './board.js';
import { articleFromHtml, noteFromArticle, searchPublicWeb, wechatUrlFromHref, } from './articles.js';
import { credentialsFromInput, maskTail } from './credentials.js';
import { addDraft, addNewspicDraft, articleFields, coverFromPayload, readDraft, resolveSourceUrl, unresolvedImages, updateDraft, updateNewspicDraft, uploadCover, withHostedImageRefs, withSourceUrl, } from './draft.js';
import { createFetchHttp, parseJson } from './http.js';
import { serializeArticle } from '../../../../shared/article.js';
import { charCountOf } from '../../../../shared/work.js';
import { fetchToken, probeDraftAccess } from './probe.js';
import { EMPTY_DRAFT_SETTINGS, mergeDraftSettings, normalizeSourceUrl } from './settings.js';
/** The official draft box bounds the author field. */
const AUTHOR_MAX = 16;
/** A silent WeChat call must not hide an account that is already on disk. */
const PROBE_LIMIT_MS = 8_000;
function denied(code, credentials, detail) {
    return {
        status: code === 'unconfigured' ? 'unconfigured' : 'denied',
        loggedIn: false,
        reason: code,
        ...(detail !== undefined && detail.length > 0 ? { detail } : {}),
        ...masks(credentials),
    };
}
function masks(credentials) {
    if (credentials === undefined)
        return {};
    return { appIdMask: maskTail(credentials.appId), secretMask: maskTail(credentials.appSecret) };
}
function ready(credentials) {
    return { status: 'ready', loggedIn: true, reason: 'ok', ...masks(credentials) };
}
export function createWxAdapter(deps = {}) {
    const http = deps.http ?? createFetchHttp();
    const now = deps.now ?? (() => new Date().toISOString());
    const search = deps.search ?? (async (query) => searchPublicWeb(query, http));
    const open = deps.open ?? (async (url) => {
        if (wechatUrlFromHref(url) === undefined)
            return undefined;
        try {
            const response = await http.get(url);
            if (response.status >= 400)
                return undefined;
            return response.text;
        }
        catch {
            return undefined;
        }
    });
    return {
        async installStatus() {
            return { status: 'ready', installed: true };
        },
        async install() {
            return { status: 'ready', installed: true };
        },
        async loginStatus(input = '') {
            if (deps.accounts !== undefined)
                return accountDirectoryStatus(deps, http, input);
            return decorate(deps, await accountStatus(deps, http));
        },
        async startLogin(input = '') {
            if (deps.accounts !== undefined)
                return startDirectory(deps, http, input);
            const parsed = parseStart(input);
            if (parsed.settings !== undefined) {
                const current = deps.settings !== undefined ? await deps.settings.read() : EMPTY_DRAFT_SETTINGS;
                const merged = mergeDraftSettings(current, parsed.settings);
                if (!merged.ok) {
                    const existing = await deps.vault?.read();
                    return decorate(deps, denied('source-url', existing));
                }
                if (deps.settings !== undefined)
                    await deps.settings.write(merged.settings);
            }
            if (parsed.clearCredentials && deps.vault?.clear !== undefined)
                await deps.vault.clear();
            if (parsed.clearMp && deps.mpVault?.clear !== undefined)
                await deps.mpVault.clear();
            if (parsed.mp !== undefined && deps.mpVault !== undefined)
                await deps.mpVault.write(parsed.mp);
            const base = parsed.credentials === undefined || deps.vault === undefined
                ? await accountStatus(deps, http)
                : await saveAndProbe(deps, http, parsed.credentials);
            let outcome = base;
            if (parsed.mp !== undefined) {
                const mpProbe = await within(fetchToken(http, parsed.mp), probeLimit(deps));
                if (mpProbe === undefined || !mpProbe.ok)
                    outcome = { ...outcome, mpReason: mpProbe === undefined ? 'network' : mpProbe.code };
            }
            return decorate(deps, outcome);
        },
        async logout() {
            return denied('unconfigured');
        },
        async search(query) {
            const trimmed = query.trim();
            if (trimmed.length === 0)
                return { status: 'ok', notes: [] };
            let hits = [];
            try {
                hits = await search(trimmed);
            }
            catch {
                hits = [];
            }
            const notes = [];
            for (const hit of hits) {
                const url = wechatUrlFromHref(hit.url);
                if (url === undefined)
                    continue;
                let html;
                try {
                    html = await open(url);
                }
                catch {
                    html = undefined;
                }
                if (html === undefined)
                    continue;
                const article = articleFromHtml(url, html, now());
                if (article === undefined)
                    continue;
                notes.push(noteFromArticle(article));
            }
            return { status: 'ok', notes };
        },
        async read(sourceId) {
            const url = wechatUrlFromHref(sourceId);
            if (url === undefined)
                return { status: 'failed', failure: 'failed' };
            const html = await open(url);
            if (html === undefined)
                return { status: 'ok', notes: [] };
            const article = articleFromHtml(url, html, now());
            if (article === undefined)
                return { status: 'ok', notes: [] };
            return { status: 'ok', title: article.title, body: article.excerpt };
        },
        async deliver(payload) {
            return deliverDraft(deps, http, payload);
        },
        async board(input = '') {
            if (deps.accounts !== undefined)
                return boardForAccounts(deps, http, now, input);
            const official = await deps.vault?.read();
            const mini = await deps.mpVault?.read();
            const works = await deps.works?.list?.() ?? [];
            const cache = cacheFrom(deps.cache === undefined ? undefined : await deps.cache.read());
            const collected = await collectBoard({
                http,
                now: new Date(now()),
                refresh: wantsRefresh(input),
                ...(official !== undefined ? { official } : {}),
                ...(mini !== undefined ? { mini } : {}),
                works,
                cache,
            });
            if (deps.cache !== undefined) {
                try {
                    await deps.cache.write(collected.cache);
                }
                catch {
                    // The figures are still returned. The next open pulls again.
                }
            }
            return { status: 'ok', board: collected.report };
        },
    };
}
function probeLimit(deps) {
    return deps.probeTimeoutMs ?? PROBE_LIMIT_MS;
}
/** Resolve `work`, or undefined when it is still pending after the limit. */
function within(work, timeoutMs) {
    let timer;
    const timeout = new Promise(resolve => {
        timer = setTimeout(() => { resolve(undefined); }, timeoutMs);
    });
    return Promise.race([work, timeout]).finally(() => {
        if (timer !== undefined)
            clearTimeout(timer);
    });
}
async function accountStatus(deps, http) {
    const credentials = await deps.vault?.read();
    if (credentials === undefined)
        return denied('unconfigured');
    const probe = await within(probeDraftAccess(http, credentials), probeLimit(deps));
    if (probe === undefined)
        return denied('network', credentials);
    if (!probe.ok)
        return denied(probe.code, credentials, probe.detail);
    return ready(credentials);
}
async function saveAndProbe(deps, http, credentials) {
    if (deps.vault === undefined)
        return denied('unconfigured');
    await deps.vault.write(credentials);
    const probe = await within(probeDraftAccess(http, credentials), probeLimit(deps));
    if (probe === undefined)
        return denied('network', credentials);
    if (!probe.ok)
        return denied(probe.code, credentials, probe.detail);
    return ready(credentials);
}
async function decorate(deps, outcome) {
    const settings = await deps.settings?.read() ?? EMPTY_DRAFT_SETTINGS;
    const mp = await deps.mpVault?.read();
    return {
        ...outcome,
        draftAuthor: settings.author,
        draftSourceUrl: settings.contentSourceUrl,
        openComment: settings.openComment,
        fansOnlyComment: settings.fansOnlyComment,
        ...(mp !== undefined ? { mpAppIdMask: maskTail(mp.appId), mpSecretMask: maskTail(mp.appSecret) } : {}),
    };
}
function parseStart(input) {
    const empty = { clearCredentials: false, clearMp: false };
    let raw;
    try {
        raw = JSON.parse(input);
    }
    catch {
        return empty;
    }
    if (raw === null || typeof raw !== 'object' || Array.isArray(raw))
        return empty;
    const record = raw;
    const credentials = credentialsFromInput(JSON.stringify({ appId: record.appId, appSecret: record.appSecret }));
    const mp = credentialsFromInput(JSON.stringify({ appId: record.mpAppId, appSecret: record.mpAppSecret }));
    const settings = record.settings !== undefined && record.settings !== null && typeof record.settings === 'object' && !Array.isArray(record.settings)
        ? record.settings
        : undefined;
    return {
        ...(credentials !== undefined ? { credentials } : {}),
        ...(settings !== undefined ? { settings } : {}),
        ...(mp !== undefined ? { mp } : {}),
        clearCredentials: record.clearCredentials === true && credentials === undefined,
        clearMp: record.clearMp === true && mp === undefined,
    };
}
function wantsRefresh(input) {
    try {
        const raw = JSON.parse(input);
        return raw !== null && typeof raw === 'object' && raw.refresh === true;
    }
    catch {
        return false;
    }
}
async function deliverDraft(deps, http, payload) {
    let request;
    try {
        request = JSON.parse(payload);
    }
    catch {
        return { status: 'failed', failure: 'failed' };
    }
    if (request.pending === true && request.recheck !== true)
        return denied('pending');
    if (typeof request.workId !== 'string' || deps.works === undefined)
        return { status: 'failed', failure: 'failed' };
    let work;
    try {
        work = await deps.works.read(request.workId);
    }
    catch {
        return { status: 'failed', failure: 'failed' };
    }
    if (work.channel !== 'wx')
        return { status: 'unavailable', reason: 'adapter-unavailable' };
    if ((work.articleHtml !== undefined || work.tietu !== undefined)
        && typeof request.accountId === 'string'
        && request.accountId.trim().length > 0
        && work.accountId === undefined) {
        work = { ...work, accountId: request.accountId.trim() };
    }
    // Dispatch Tietu (`newspic`) works through the dedicated newspic pipeline.
    if (wxTypeOf(work) === 'tietu') {
        return deliverTietuDraft(deps, http, work, request);
    }
    const wantsUpdate = work.receipt?.draftId !== undefined
        && request.forceNew !== true
        && (request.updateExisting === true || work.dirtySinceSync === true);
    // Legacy 已交付 without an explicit update or dirty state stays stopped (preserves existing spec).
    if (work.status === '已交付' && !wantsUpdate && request.forceNew !== true) {
        return { status: 'stopped', failure: 'failed', work };
    }
    if (work.status === '待复核') {
        if (request.recheck === true && work.receipt?.fidelity === 'unread' && work.receipt.draftId.length > 0) {
            return recheckDraft(deps, http, work);
        }
        if (!wantsUpdate && request.forceNew !== true)
            return denied('pending', undefined, work.status);
    }
    let cover = coverFromPayload(request.cover);
    let resolvedCoverMeta;
    if (cover === undefined && deps.savedCover !== undefined) {
        const storedCover = await deps.savedCover(work).catch(() => undefined);
        if (storedCover !== undefined) {
            cover = { filename: storedCover.filename, mime: storedCover.mime, bytes: storedCover.bytes };
            resolvedCoverMeta = {
                ...(storedCover.assetPath ? { assetPath: storedCover.assetPath } : {}),
                ...(storedCover.dataUrl ? { dataUrl: storedCover.dataUrl } : {}),
                ...(storedCover.ratio235 ? { ratio235: storedCover.ratio235 } : {}),
                ...(storedCover.ratio11 ? { ratio11: storedCover.ratio11 } : {}),
            };
        }
    }
    if (cover === undefined)
        return denied('cover');
    // The version the user confirmed must still be the body on disk. This is the
    // only cheap defence against "looked at v3, sent v4".
    const version = typeof request.confirmedVersion === 'number' ? request.confirmedVersion : undefined;
    const current = deps.currentVersion === undefined ? undefined : await deps.currentVersion(work).catch(() => undefined);
    if (version !== undefined && current !== undefined && version !== current) {
        return { status: 'denied', reason: 'stale-version', work, detail: `v${version} → v${current}` };
    }
    const presentation = await presentationFor(deps, work);
    const fields = articleFields(work, digestOverride(request.digest), presentation);
    if (fields === undefined)
        return denied('empty', undefined);
    if (fields.warnings.includes('title-too-long'))
        return denied('title-long');
    if (fields.warnings.includes('digest-truncated'))
        return denied('digest-long');
    const resolved = await credentialsForDelivery(deps, work);
    if (resolved.missingAccount) {
        return work.articleHtml !== undefined ? denied('unconfigured') : { status: 'failed', failure: 'failed', work };
    }
    const settings = resolved.settings;
    // The gate may override the account's draft defaults for this one write.
    const author = textOr(request.author, settings.author);
    const openComment = boolOr(request.openComment, settings.openComment);
    const fansOnlyComment = openComment && boolOr(request.fansOnlyComment, settings.fansOnlyComment);
    const override = typeof request.contentSourceUrl === 'string' ? request.contentSourceUrl : '';
    const sourceUrl = resolveSourceUrl(work, override, settings);
    const typed = normalizeSourceUrl(override);
    const sourced = typed.length > 0 ? withSourceUrl(work, typed) : work;
    const credentials = resolved.credentials;
    if (credentials === undefined)
        return denied('unconfigured');
    // Only the author actually being sent is checked; the stored default may
    // differ from what the gate sends.
    if (charCountOf(author) > AUTHOR_MAX)
        return denied('author-long');
    const token = await fetchToken(http, credentials);
    if (!token.ok)
        return { ...denied(token.code, credentials, token.detail), work };
    // Per-account sha256 -> media_id cache avoids re-uploading unchanged covers on draft/update.
    const acctKey = work.accountId ?? 'default';
    const existingCache = work.mediaCache?.[acctKey] ?? {};
    const newCacheEntries = {};
    const coverHash = createHash('sha256').update(cover.bytes).digest('hex');
    let thumbMediaId = existingCache[coverHash]?.mediaId;
    if (thumbMediaId === undefined) {
        const uploaded = await uploadCover(http, token.accessToken, cover);
        if (!uploaded.ok)
            return { ...denied(uploaded.code, credentials, uploaded.detail), work };
        thumbMediaId = uploaded.mediaId;
        newCacheEntries[coverHash] = {
            mediaId: uploaded.mediaId,
            ...(uploaded.url !== undefined ? { url: uploaded.url } : {}),
        };
    }
    // Inline images first: a draft with a missing image must never be sent.
    const inline = await uploadInlineImages(http, token.accessToken, work, deps.inlineImages);
    if (!inline.ok) {
        return { ...denied('image', credentials, inline.detail), work };
    }
    let withImages = inline.urls.size === 0
        ? fields
        : (() => {
            const article = serializeArticle({
                blocks: work.blocks,
                theme: presentation.theme,
                ...(presentation.linksKept ? {} : { linksKept: false }),
                imageUrl: block => inline.urls.get(block.id),
                ...(digestOverride(request.digest) === undefined ? {} : { digest: digestOverride(request.digest) }),
            });
            return {
                title: article.title.length > 0 ? article.title : work.title,
                digest: article.digest,
                content: article.html,
                warnings: [...article.warnings],
            };
        })();
    // V2 HTML articles may embed `data:image/...` or local asset `<img>` tags directly in `articleHtml`.
    if (typeof work.articleHtml === 'string' && /<img\b/i.test(withImages.content)) {
        const htmlImgResult = await uploadHtmlInlineImages(http, token.accessToken, work, withImages.content, existingCache, newCacheEntries, deps.resolveHtmlImage);
        if (!htmlImgResult.ok) {
            return { ...denied('image', credentials, htmlImgResult.detail), work };
        }
        if (htmlImgResult.replaced.size > 0) {
            withImages = {
                ...withImages,
                content: sanitizeWechatHtml(withImages.content, work.articleThemeId, {
                    linksKept: presentation.linksKept,
                    resolveImgSrc: src => htmlImgResult.replaced.get(src) ?? src,
                }),
            };
        }
    }
    // A block whose image could not be resolved arrives here as a caption only.
    // Refuse rather than publish a draft with a hole in it, naming the block.
    let drafting = withHostedImageRefs(sourced, inline.urls);
    if (resolvedCoverMeta !== undefined && typeof work.articleHtml === 'string') {
        drafting = {
            ...drafting,
            coverCrop: {
                ...(drafting.coverCrop ?? {}),
                filename: cover.filename,
                mime: cover.mime,
                ...(resolvedCoverMeta.assetPath ? { assetPath: resolvedCoverMeta.assetPath } : {}),
                ...(resolvedCoverMeta.dataUrl ? { dataUrl: resolvedCoverMeta.dataUrl } : {}),
                ...(resolvedCoverMeta.ratio235 ? { ratio235: resolvedCoverMeta.ratio235 } : {}),
                ...(resolvedCoverMeta.ratio11 ? { ratio11: resolvedCoverMeta.ratio11 } : {}),
            },
        };
    }
    if (typeof work.articleHtml === 'string') {
        const pushedDigest = digestOverride(request.digest) ?? withImages.digest;
        if (pushedDigest.trim().length > 0) {
            drafting = { ...drafting, articleDigest: pushedDigest.trim() };
        }
    }
    if (Object.keys(newCacheEntries).length > 0) {
        drafting = withMediaCache(drafting, acctKey, newCacheEntries);
    }
    if (withImages.warnings.includes('image-missing-url')) {
        const missing = unresolvedImages(work.blocks, inline.urls).map(block => block.id).join(', ');
        return { ...denied('image', credentials, missing.length > 0 ? `image has no uploaded url: ${missing}` : 'an image has no uploaded url'), work };
    }
    const defaultCrops = typeof work.articleHtml === 'string' ? computeCoverCrops(WX_COVER_WIDTH, WX_COVER_HEIGHT) : undefined;
    const picCrop235_1 = textOr(request.picCrop235_1, resolvedCoverMeta?.ratio235 ?? drafting.coverCrop?.ratio235 ?? defaultCrops?.picCrop235_1 ?? '');
    const picCrop1_1 = textOr(request.picCrop1_1, resolvedCoverMeta?.ratio11 ?? drafting.coverCrop?.ratio11 ?? defaultCrops?.picCrop1_1 ?? '');
    const draftOpts = {
        author,
        contentSourceUrl: sourceUrl,
        openComment,
        fansOnlyComment,
        ...(digestOverride(request.digest) === undefined ? {} : { digest: digestOverride(request.digest) }),
        ...(picCrop235_1.length > 0 ? { picCrop235_1 } : {}),
        ...(picCrop1_1.length > 0 ? { picCrop1_1 } : {}),
    };
    const draft = wantsUpdate && work.receipt?.draftId
        ? await updateDraft(http, token.accessToken, work.receipt.draftId, withImages, thumbMediaId, draftOpts)
        : await addDraft(http, token.accessToken, withImages, thumbMediaId, draftOpts);
    if (!draft.ok)
        return { ...denied(draft.code, credentials, draft.detail), work };
    // Pin the version the draft was written from: pruning must keep it.
    const written = version ?? current;
    const read = await readDraft(http, token.accessToken, draft.draftId);
    const fidelity = read.ok ? compareHtml(withImages.content, read.content) : undefined;
    let saved;
    try {
        saved = await deps.works.save(read.ok
            ? withFidelity(drafting, draft.draftId, fidelity?.match === true ? 'match' : 'mismatch', {
                ...(written === undefined ? {} : { version: written }),
                ...(fidelity?.match === true ? {} : { differences: fidelity?.codes ?? [] }),
            })
            : withFidelity(drafting, draft.draftId, 'unread', written === undefined ? {} : { version: written }));
    }
    catch {
        return { status: 'failed', failure: 'failed', work };
    }
    return { status: 'ready', loggedIn: true, reason: 'ok', work: saved, ...masks(credentials) };
}
/** Deliver or update a WeChat image-post (`article_type: "newspic"`) draft. */
async function deliverTietuDraft(deps, http, work, request) {
    if (deps.works === undefined)
        return { status: 'failed', failure: 'failed', work };
    const spec = work.tietu;
    if (spec === undefined)
        return denied('empty');
    const check = validateTietu(spec);
    if (!check.ok) {
        if (check.errors.includes('title-over-32'))
            return denied('title-long', undefined, 'title-over-32');
        return denied('tietu-invalid', undefined, check.errors.join(','));
    }
    const resolved = await credentialsForDelivery(deps, work);
    if (resolved.missingAccount || resolved.credentials === undefined)
        return denied('unconfigured');
    const credentials = resolved.credentials;
    const settings = resolved.settings;
    const openComment = boolOr(request.openComment, spec.settings?.openComment ?? settings.openComment);
    const fansOnlyComment = openComment && boolOr(request.fansOnlyComment, spec.settings?.fansOnlyComment ?? settings.fansOnlyComment);
    const token = await fetchToken(http, credentials);
    if (!token.ok)
        return { ...denied(token.code, credentials, token.detail), work };
    const resolvedImgs = deps.tietuImages ? await deps.tietuImages(work).catch(() => []) : [];
    if (resolvedImgs.length === 0)
        return { ...denied('image', credentials, 'no tietu card images'), work };
    const acctKey = work.accountId ?? 'default';
    const existingCache = work.mediaCache?.[acctKey] ?? {};
    const newCache = {};
    const imageMediaIds = [];
    const updatedCardMeta = new Map();
    for (const item of resolvedImgs) {
        const cached = existingCache[item.sha256];
        if (cached !== undefined) {
            imageMediaIds.push(cached.mediaId);
            updatedCardMeta.set(item.cardId, { mediaId: cached.mediaId, hash: item.sha256 });
            continue;
        }
        const uploaded = await uploadCover(http, token.accessToken, {
            filename: item.filename,
            mime: item.mime,
            bytes: item.bytes,
        });
        if (!uploaded.ok)
            return { ...denied(uploaded.code, credentials, uploaded.detail), work };
        imageMediaIds.push(uploaded.mediaId);
        newCache[item.sha256] = {
            mediaId: uploaded.mediaId,
            ...(uploaded.url !== undefined ? { url: uploaded.url } : {}),
        };
        updatedCardMeta.set(item.cardId, { mediaId: uploaded.mediaId, hash: item.sha256 });
    }
    const wantsUpdate = work.receipt?.draftId !== undefined && request.forceNew !== true;
    const draft = wantsUpdate && work.receipt?.draftId
        ? await updateNewspicDraft(http, token.accessToken, work.receipt.draftId, spec, imageMediaIds, { openComment, fansOnlyComment })
        : await addNewspicDraft(http, token.accessToken, spec, imageMediaIds, { openComment, fansOnlyComment });
    if (!draft.ok)
        return { ...denied(draft.code, credentials, draft.detail), work };
    let nextWork = {
        ...work,
        tietu: {
            ...spec,
            cards: spec.cards.map(c => {
                const meta = updatedCardMeta.get(c.id);
                return meta ? { ...c, wxMediaId: meta.mediaId, wxMediaHash: meta.hash } : c;
            }),
        },
    };
    if (Object.keys(newCache).length > 0) {
        nextWork = withMediaCache(nextWork, acctKey, newCache);
    }
    let saved;
    try {
        saved = await deps.works.save(withFidelity(nextWork, draft.draftId, 'match'));
    }
    catch {
        return { status: 'failed', failure: 'failed', work };
    }
    return { status: 'ready', loggedIn: true, reason: 'ok', work: saved, ...masks(credentials) };
}
/** A draft is already in the box. Read it again and do not create a second one. */
async function recheckDraft(deps, http, work) {
    const draftId = work.receipt?.draftId;
    if (draftId === undefined || deps.works === undefined)
        return { status: 'failed', failure: 'failed', work };
    const resolved = await credentialsForDelivery(deps, work);
    const credentials = resolved.credentials;
    if (credentials === undefined)
        return denied('unconfigured');
    const token = await fetchToken(http, credentials);
    if (!token.ok)
        return { ...denied(token.code, credentials, token.detail), work };
    const presentation = await presentationFor(deps, work);
    const fields = articleFields(work, undefined, presentation);
    if (fields === undefined)
        return denied('empty', undefined, undefined);
    const read = await readDraft(http, token.accessToken, draftId);
    if (!read.ok) {
        return { status: 'ready', loggedIn: true, reason: 'ok', work, ...masks(credentials) };
    }
    const fidelity = compareHtml(fields.content, read.content);
    let saved;
    try {
        saved = await deps.works.save(withFidelity(work, draftId, fidelity.match ? 'match' : 'mismatch', {
            ...(work.receipt?.version === undefined ? {} : { version: work.receipt.version }),
            ...(fidelity.match ? {} : { differences: fidelity.codes }),
        }));
    }
    catch {
        return { status: 'failed', failure: 'failed', work };
    }
    return { status: 'ready', loggedIn: true, reason: 'ok', work: saved, ...masks(credentials) };
}
async function presentationFor(deps, work) {
    if (deps.styleForAccount === undefined)
        return { theme: DEFAULT_ARTICLE_THEME, linksKept: true };
    return deps.styleForAccount(work.accountId);
}
/**
 * Upload every inline image the body references. WeChat needs a URL, not bytes,
 * so each block is replaced before the draft is assembled.
 */
async function uploadInlineImages(http, accessToken, work, images) {
    const blocks = work.blocks.filter(block => block.kind === 'image');
    if (blocks.length === 0)
        return { ok: true, urls: new Map() };
    if (images === undefined)
        return { ok: true, urls: new Map() };
    let supplied;
    try {
        supplied = await images(work);
    }
    catch {
        return { ok: false, detail: 'inline images unavailable' };
    }
    const urls = new Map();
    for (const block of blocks) {
        const found = supplied.find(item => item.blockId === block.id);
        if (found === undefined)
            return { ok: false, detail: `missing image for block ${block.id}` };
        const uploaded = await uploadCover(http, accessToken, {
            filename: found.filename,
            mime: found.mime,
            bytes: found.bytes,
        });
        if (!uploaded.ok)
            return { ok: false, ...(uploaded.detail === undefined ? {} : { detail: uploaded.detail }) };
        const url = await materialUrl(http, accessToken, uploaded.mediaId);
        if (url === undefined)
            return { ok: false, detail: 'image url was not returned' };
        urls.set(block.id, url);
    }
    return { ok: true, urls };
}
/** WeChat returns a media id; the article body needs the hosted URL. */
async function materialUrl(http, accessToken, mediaId) {
    let body;
    try {
        const response = await http.get(`https://api.weixin.qq.com/cgi-bin/material/get_material?access_token=${encodeURIComponent(accessToken)}`);
        body = parseJson(response.text);
    }
    catch {
        return undefined;
    }
    const record = body !== null && typeof body === 'object' ? body : undefined;
    const url = record?.url;
    return typeof url === 'string' && url.length > 0 ? url : undefined;
}
/**
 * Scan `<img src="...">` tags inside V2 `articleHtml`, upload any non-WeChat local
 * or `data:image/...` images with per-account sha256 caching, and return the src -> mmbiz URL map.
 */
async function uploadHtmlInlineImages(http, accessToken, work, html, existingCache, newCacheEntries, resolveLocal) {
    const replaced = new Map();
    const srcs = new Set();
    const re = /<img\b[^>]*\bsrc=(?:"([^"]+)"|'([^']+)')/gi;
    let m;
    while ((m = re.exec(html)) !== null) {
        const src = (m[1] ?? m[2] ?? '').trim();
        if (src.length > 0 && !isWechatImage(src))
            srcs.add(src);
    }
    for (const src of srcs) {
        let img;
        const dataMatch = /^data:(image\/(?:png|jpeg|jpg));base64,([A-Za-z0-9+/=\s]+)$/i.exec(src);
        if (dataMatch) {
            const mime = dataMatch[1].toLowerCase() === 'image/png' ? 'image/png' : 'image/jpeg';
            const bytes = new Uint8Array(Buffer.from(dataMatch[2].replaceAll(/\s+/g, ''), 'base64'));
            if (bytes.length > 0 && bytes.length <= 2_000_000) {
                img = { filename: mime === 'image/png' ? 'inline.png' : 'inline.jpg', mime, bytes };
            }
        }
        else if (resolveLocal !== undefined) {
            img = await resolveLocal(work, src).catch(() => undefined);
        }
        if (img === undefined) {
            return { ok: false, detail: `inline html image could not be resolved: ${src.slice(0, 60)}` };
        }
        const hash = createHash('sha256').update(img.bytes).digest('hex');
        const cached = existingCache[hash] ?? newCacheEntries[hash];
        if (cached?.url) {
            replaced.set(src, cached.url);
            continue;
        }
        const uploaded = await uploadCover(http, accessToken, img);
        if (!uploaded.ok)
            return { ok: false, ...(uploaded.detail !== undefined ? { detail: uploaded.detail } : {}) };
        const hostedUrl = uploaded.url ?? await materialUrl(http, accessToken, uploaded.mediaId);
        if (!hostedUrl)
            return { ok: false, detail: 'inline html image url was not returned' };
        newCacheEntries[hash] = { mediaId: uploaded.mediaId, url: hostedUrl };
        replaced.set(src, hostedUrl);
    }
    return { ok: true, replaced };
}
async function credentialsForDelivery(deps, work) {
    if (deps.accounts === undefined) {
        return {
            credentials: await deps.vault?.read(),
            settings: await deps.settings?.read() ?? EMPTY_DRAFT_SETTINGS,
            missingAccount: false,
        };
    }
    if (work.accountId === undefined)
        return { settings: EMPTY_DRAFT_SETTINGS, missingAccount: true };
    const accounts = await deps.accounts.list();
    const account = accounts.find(item => item.id === work.accountId);
    return {
        credentials: await deps.accounts.read(work.accountId),
        settings: account?.settings ?? EMPTY_DRAFT_SETTINGS,
        missingAccount: false,
    };
}
async function accountDirectoryStatus(deps, http, input) {
    const directory = deps.accounts;
    if (directory === undefined)
        return denied('unconfigured');
    const accounts = await directory.list();
    const requested = readAccountId(input);
    const active = accounts.find(item => item.id === requested) ?? accounts[0];
    const base = await probeAccount(deps, http, active);
    return withRoster(await decorateMini(deps, base), accounts, active);
}
async function probeAccount(deps, http, account) {
    if (account === undefined || deps.accounts === undefined)
        return denied('unconfigured');
    const credentials = await deps.accounts.read(account.id);
    if (credentials === undefined)
        return denied('unconfigured');
    const probe = await within(probeDraftAccess(http, credentials), probeLimit(deps));
    if (probe === undefined)
        return denied('network', credentials);
    if (!probe.ok)
        return denied(probe.code, credentials, probe.detail);
    return ready(credentials);
}
function withRoster(base, accounts, active) {
    const summary = accounts.map(account => ({
        id: account.id,
        label: account.label,
        appIdMask: maskTail(account.appId),
        workCount: account.workCount,
    }));
    const settings = active?.settings ?? EMPTY_DRAFT_SETTINGS;
    return {
        ...base,
        accounts: summary,
        ...(active !== undefined ? { accountId: active.id } : {}),
        draftAuthor: settings.author,
        draftSourceUrl: settings.contentSourceUrl,
        openComment: settings.openComment,
        fansOnlyComment: settings.fansOnlyComment,
        ...(settings.defaultArticleTheme !== undefined ? { defaultArticleTheme: settings.defaultArticleTheme } : {}),
        ...(settings.defaultTietuSkin !== undefined ? { defaultTietuSkin: settings.defaultTietuSkin } : {}),
        ...(settings.customForbiddenWords !== undefined ? { customForbiddenWords: settings.customForbiddenWords } : {}),
        ...(settings.strictCompliance !== undefined ? { strictCompliance: settings.strictCompliance } : {}),
    };
}
async function startDirectory(deps, http, input) {
    const directory = deps.accounts;
    if (directory === undefined)
        return denied('unconfigured');
    const op = readOp(input);
    if (op === 'create')
        return createAccount(deps, http, input);
    if (op === 'update')
        return updateAccount(deps, http, input);
    if (op === 'remove')
        return removeAccount(deps, http, input);
    if (op === 'save-mini')
        return saveMini(deps, http, input);
    return legacyAccountWrite(deps, http, input);
}
async function createAccount(deps, http, input) {
    const directory = deps.accounts;
    if (directory === undefined)
        return denied('unconfigured');
    const record = readRecord(input);
    const label = typeof record.label === 'string' ? record.label : '';
    const credentials = credentialsFromInput(JSON.stringify({ appId: record.appId, appSecret: record.appSecret }));
    if (credentials === undefined)
        return finishDirectory(deps, denied('unconfigured'));
    const created = await directory.create(label, credentials);
    if (!created.ok)
        return finishDirectory(deps, denied(created.reason === 'duplicate' ? 'duplicate' : 'unconfigured'));
    const accounts = await directory.list();
    const active = accounts.find(item => item.id === created.id);
    const base = await probeAccount(deps, http, active);
    return applyMini(deps, http, record, withRoster(base, accounts, active));
}
async function updateAccount(deps, http, input) {
    const directory = deps.accounts;
    if (directory === undefined)
        return denied('unconfigured');
    const record = readRecord(input);
    const accountId = typeof record.accountId === 'string' ? record.accountId : '';
    const patch = {};
    if (typeof record.label === 'string')
        patch.label = record.label;
    if (typeof record.appId === 'string' && record.appId.trim().length > 0)
        patch.appId = record.appId.trim();
    if (typeof record.appSecret === 'string' && record.appSecret.trim().length > 0)
        patch.appSecret = record.appSecret.trim();
    if (isRecord(record.settings))
        patch.settings = record.settings;
    const updated = await directory.update(accountId, patch);
    if (!updated.ok) {
        const reason = updated.reason === 'source-url' ? 'source-url' : updated.reason === 'duplicate' ? 'duplicate' : 'unconfigured';
        return finishDirectory(deps, denied(reason), accountId);
    }
    if (record.clearCredentials === true)
        await directory.clearSecret(accountId);
    return finishDirectory(deps, await probeListed(deps, http, accountId), accountId);
}
async function removeAccount(deps, http, input) {
    const directory = deps.accounts;
    if (directory === undefined)
        return denied('unconfigured');
    const accountId = readAccountId(input) ?? '';
    const removed = await directory.remove(accountId);
    if (removed === 'has-works')
        return finishDirectory(deps, denied('has-works'), accountId);
    return finishDirectory(deps, denied('unconfigured'));
}
async function saveMini(deps, http, input) {
    const record = readRecord(input);
    const accountId = readAccountId(input);
    if (record.clearMp === true && deps.mpVault?.clear !== undefined)
        await deps.mpVault.clear();
    const mp = credentialsFromInput(JSON.stringify({ appId: record.mpAppId, appSecret: record.mpAppSecret }));
    let mpReason;
    if (mp !== undefined && deps.mpVault !== undefined) {
        await deps.mpVault.write(mp);
        const mpProbe = await within(fetchToken(http, mp), probeLimit(deps));
        if (mpProbe === undefined || !mpProbe.ok)
            mpReason = mpProbe === undefined ? 'network' : mpProbe.code;
    }
    const status = await finishDirectory(deps, await probeListed(deps, http, accountId), accountId);
    return mpReason !== undefined ? { ...status, mpReason } : status;
}
/** A startLogin body with no op reports the current account and does not write. */
async function legacyAccountWrite(deps, http, input) {
    const requested = readAccountId(input);
    return finishDirectory(deps, await probeListed(deps, http, requested), requested);
}
async function applyMini(deps, http, record, outcome) {
    if (record.clearMp === true && deps.mpVault?.clear !== undefined)
        await deps.mpVault.clear();
    const mp = credentialsFromInput(JSON.stringify({ appId: record.mpAppId, appSecret: record.mpAppSecret }));
    if (mp !== undefined && deps.mpVault !== undefined) {
        await deps.mpVault.write(mp);
        const mpProbe = await within(fetchToken(http, mp), probeLimit(deps));
        if (mpProbe === undefined || !mpProbe.ok)
            return { ...outcome, mpReason: mpProbe === undefined ? 'network' : mpProbe.code };
    }
    return outcome;
}
async function finishDirectory(deps, base, accountId) {
    const directory = deps.accounts;
    if (directory === undefined)
        return base;
    const accounts = await directory.list();
    const active = accounts.find(item => item.id === accountId) ?? accounts[0];
    return withRoster(await decorateMini(deps, base), accounts, active);
}
async function probeListed(deps, http, accountId) {
    const accounts = await deps.accounts?.list() ?? [];
    const active = accounts.find(item => item.id === accountId) ?? accounts[0];
    return probeAccount(deps, http, active);
}
async function decorateMini(deps, outcome) {
    const mp = await deps.mpVault?.read();
    return {
        ...outcome,
        ...(mp !== undefined ? { mpAppIdMask: maskTail(mp.appId), mpSecretMask: maskTail(mp.appSecret) } : {}),
    };
}
async function boardForAccounts(deps, http, now, input) {
    const directory = deps.accounts;
    if (directory === undefined)
        return { status: 'ok' };
    const accounts = await directory.list();
    const requested = readAccountId(input);
    const active = requested !== undefined ? accounts.find(item => item.id === requested) : accounts[0];
    const accountId = active?.id ?? requested ?? '';
    const official = active !== undefined ? await directory.read(active.id) : undefined;
    const mini = await deps.mpVault?.read();
    const works = await deps.works?.list?.() ?? [];
    const cache = cacheFrom(deps.cache === undefined ? undefined : await deps.cache.read());
    const collected = await collectBoard({
        http,
        now: new Date(now()),
        refresh: wantsRefresh(input),
        accountId,
        ...(official !== undefined ? { official } : {}),
        ...(mini !== undefined ? { mini } : {}),
        works,
        cache,
    });
    if (deps.cache !== undefined) {
        try {
            await deps.cache.write(collected.cache);
        }
        catch {
            // The figures are still returned. The next open pulls again.
        }
    }
    return { status: 'ok', board: collected.report, ...(active !== undefined ? { accountId: active.id } : {}) };
}
function readOp(input) {
    const record = readRecord(input);
    return typeof record.op === 'string' ? record.op : undefined;
}
function readAccountId(input) {
    const record = readRecord(input);
    return typeof record.accountId === 'string' && record.accountId.length > 0 ? record.accountId : undefined;
}
function readRecord(input) {
    try {
        const raw = JSON.parse(input);
        return isRecord(raw) ? raw : {};
    }
    catch {
        return {};
    }
}
function isRecord(value) {
    return value !== null && typeof value === 'object' && !Array.isArray(value);
}
/** A string from the payload, or the stored default when it is absent or blank. */
function textOr(value, fallback) {
    if (typeof value !== 'string')
        return fallback;
    const trimmed = value.trim();
    return trimmed.length > 0 ? trimmed : fallback;
}
/** A boolean from the payload, or the stored default when it is absent. */
function boolOr(value, fallback) {
    return typeof value === 'boolean' ? value : fallback;
}
/** A summary typed at the gate, trimmed; undefined when absent or blank. */
function digestOverride(value) {
    if (typeof value !== 'string')
        return undefined;
    const trimmed = value.trim();
    return trimmed.length > 0 ? trimmed : undefined;
}
export const wxAdapter = createWxAdapter();
//# sourceMappingURL=adapter.js.map