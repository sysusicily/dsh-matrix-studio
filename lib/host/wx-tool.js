/**
 * Structured AI co-editing tools for WeChat Official Account articles (`news`)
 * and image-posts (`newspic` / 贴图), with editorial and Advertising Law
 * compliance rules baked into tool descriptions and execution.
 */
import { sanitizeWechatHtml, workToWechatHtml } from '../shared/article.js';
import { articleToTietuDraft, defaultTietuSpec, extractHashtags, sanitizeTietuPlainText, TIETU_LIMITS, tietuToArticleHtml, } from '../shared/tietu.js';
import { scanWxCompliance, WX_ARTICLE_EDITORIAL_PROMPT, WX_TIETU_EDITORIAL_PROMPT, } from '../shared/wx-compliance.js';
import { createWorkId, newWork, withAccount, withArticleContent, withDerivedFrom, withTietu, withWxType, } from '../shared/work.js';
import { readWork, saveWork } from './store.js';
import { renderWorkTietuCards } from './tietu-render.js';
export const WX_TOOL_NAMES = {
    patchArticleHtml: 'wx_patch_article_html',
    updateTietuCard: 'wx_update_tietu_card',
    setTietuDeck: 'wx_set_tietu_deck',
    convertArticleToTietu: 'wx_convert_article_to_tietu',
    convertTietuToArticle: 'wx_convert_tietu_to_article',
};
function asString(value) {
    return typeof value === 'string' ? value : '';
}
function asStringList(value) {
    return Array.isArray(value) ? value.filter((v) => typeof v === 'string' && v.trim().length > 0) : [];
}
function asSkin(value, fallback = 'sage') {
    return value === 'dark' || value === 'warm' || value === 'sage' ? value : fallback;
}
function asTemplateKind(value, fallback = 'grid') {
    return value === 'cover' || value === 'compare' || value === 'grid' || value === 'showcase' || value === 'steps' || value === 'cta'
        ? value
        : fallback;
}
const WX_TOOL_OUTPUT = {
    schema: { type: 'string' },
    render: (_args, value) => [{ type: 'text', text: typeof value === 'string' ? value : JSON.stringify(value) }],
};
/** Build all 5 WeChat structured co-editing tool definitions bound to the host WorkStore. */
export function createWxToolDefinitions(store) {
    const ensureDir = () => {
        if (!store.worksDir)
            throw new Error('no-profile');
        return store.worksDir;
    };
    const patchArticleHtml = {
        name: WX_TOOL_NAMES.patchArticleHtml,
        environment: 'independent',
        description: `更新或改写公众号文章的微信兼容 HTML 正文、标题、摘要或排版模版。\n${WX_ARTICLE_EDITORIAL_PROMPT}`,
        parameters: {
            type: 'object',
            properties: {
                workId: { type: 'string', description: '公众号文章作品 ID。' },
                title: { type: 'string', description: '文章标题（≤64 字），省略保持不变。' },
                digest: { type: 'string', description: '文章摘要（≤120 字），省略保持不变。' },
                articleThemeId: { type: 'string', description: '手机排版模版：editorial-sage | warm-paper | minimalist-ink | tech-slate。' },
                html: { type: 'string', description: '完整的或更新后的微信兼容 HTML 正文。' },
                targetSnippet: { type: 'string', description: '局部改写时要替换的原文本片段（可选；省略则替换全文 html）。' },
                replacementHtml: { type: 'string', description: '配合 targetSnippet 使用的局部替换 HTML（可选）。' },
            },
            required: ['workId'],
        },
        output: WX_TOOL_OUTPUT,
        execute: async (input) => {
            const args = (input ?? {});
            const dir = ensureDir();
            const workId = asString(args.workId);
            const work = await readWork(dir, workId);
            const themeId = asString(args.articleThemeId) || work.articleThemeId || 'editorial-sage';
            const title = asString(args.title) || work.title;
            const digest = asString(args.digest) || work.articleDigest;
            let nextHtml = workToWechatHtml(work, themeId);
            const fullHtml = asString(args.html);
            const target = asString(args.targetSnippet);
            const replacement = asString(args.replacementHtml);
            if (target.length > 0 && replacement.length > 0 && nextHtml.includes(target)) {
                nextHtml = nextHtml.replace(target, replacement);
            }
            else if (fullHtml.trim().length > 0) {
                nextHtml = fullHtml;
            }
            const sanitized = sanitizeWechatHtml(nextHtml, themeId);
            const compliance = scanWxCompliance({ mode: 'article', title, html: sanitized });
            const updated = await saveWork(dir, withArticleContent(work, {
                title,
                articleHtml: sanitized,
                articleThemeId: themeId,
                ...(digest !== undefined ? { articleDigest: digest } : {}),
            }));
            return JSON.stringify({
                ok: true,
                workId: updated.id,
                title: updated.title,
                articleThemeId: updated.articleThemeId,
                compliance: { ok: compliance.ok, errorCount: compliance.errorCount, warnCount: compliance.warnCount, issues: compliance.issues },
            });
        },
    };
    const updateTietuCard = {
        name: WX_TOOL_NAMES.updateTietuCard,
        environment: 'independent',
        description: `局部更新公众号贴图中的单张信息卡，并重新渲染 1080×1440 PNG。\n${WX_TIETU_EDITORIAL_PROMPT}`,
        parameters: {
            type: 'object',
            properties: {
                workId: { type: 'string', description: '贴图作品 ID。' },
                cardId: { type: 'string', description: '目标卡片 ID（如 card-1）。' },
                templateKind: { type: 'string', description: 'cover | compare | grid | showcase | steps | cta' },
                skinId: { type: 'string', description: 'sage | dark | warm' },
                badge: { type: 'string', description: '顶部角标（如 02 对比）。' },
                heading: { type: 'string', description: '卡片主标题。' },
                subheading: { type: 'string', description: '卡片副标题。' },
                bullets: { type: 'array', items: { type: 'string' }, description: '卡片要点列表（最多 5 条）。' },
                highlight: { type: 'string', description: '高亮金句（可选）。' },
            },
            required: ['workId', 'cardId'],
        },
        output: WX_TOOL_OUTPUT,
        execute: async (input) => {
            const args = (input ?? {});
            const dir = ensureDir();
            const work = await readWork(dir, asString(args.workId));
            const spec = work.tietu ?? defaultTietuSpec(work.title);
            const cardId = asString(args.cardId);
            const idx = spec.cards.findIndex(c => c.id === cardId);
            if (idx < 0)
                return JSON.stringify({ ok: false, error: 'card-not-found' });
            const prev = spec.cards[idx];
            const nextCard = {
                ...prev,
                source: 'template',
                templateKind: args.templateKind !== undefined ? asTemplateKind(args.templateKind, prev.templateKind) : prev.templateKind,
                skinId: args.skinId !== undefined ? asSkin(args.skinId, prev.skinId ?? spec.skinId) : prev.skinId,
                payload: {
                    heading: asString(args.heading) || prev.payload?.heading || '',
                    ...(args.badge !== undefined ? { badge: asString(args.badge) } : prev.payload?.badge ? { badge: prev.payload.badge } : {}),
                    ...(args.subheading !== undefined ? { subheading: asString(args.subheading) } : prev.payload?.subheading ? { subheading: prev.payload.subheading } : {}),
                    ...(args.bullets !== undefined ? { bullets: asStringList(args.bullets) } : prev.payload?.bullets ? { bullets: prev.payload.bullets } : {}),
                    ...(args.highlight !== undefined ? { highlight: asString(args.highlight) } : prev.payload?.highlight ? { highlight: prev.payload.highlight } : {}),
                },
            };
            const draftWork = withTietu(work, {
                ...spec,
                cards: spec.cards.map((c, i) => (i === idx ? nextCard : c)),
            });
            const renderedCards = await renderWorkTietuCards(dir, draftWork, [cardId]);
            const saved = await saveWork(dir, withTietu(draftWork, { ...draftWork.tietu, cards: renderedCards }));
            return JSON.stringify({ ok: true, workId: saved.id, cardId, cardCount: renderedCards.length });
        },
    };
    const setTietuDeck = {
        name: WX_TOOL_NAMES.setTietuDeck,
        environment: 'independent',
        description: `整体生成或替换公众号贴图分镜（1–20 张卡片、≤20 字建议标题、纯文本描述）并批量渲染 1080×1440 PNG。\n${WX_TIETU_EDITORIAL_PROMPT}`,
        parameters: {
            type: 'object',
            properties: {
                workId: { type: 'string', description: '贴图作品 ID。' },
                shortTitle: { type: 'string', description: '贴图短标题（建议 ≤20 字，硬上限 32 字）。' },
                description: { type: 'string', description: '纯文本描述信息（含 #话题标签，≤1000 字，严禁 HTML/Markdown）。' },
                skinId: { type: 'string', description: '整套卡片皮肤：sage | dark | warm。' },
                cards: {
                    type: 'array',
                    description: '卡片数组（1–20 张）。',
                    items: {
                        type: 'object',
                        properties: {
                            templateKind: { type: 'string' },
                            badge: { type: 'string' },
                            heading: { type: 'string' },
                            subheading: { type: 'string' },
                            bullets: { type: 'array', items: { type: 'string' } },
                            highlight: { type: 'string' },
                        },
                    },
                },
            },
            required: ['workId', 'shortTitle', 'description', 'cards'],
        },
        output: WX_TOOL_OUTPUT,
        execute: async (input) => {
            const args = (input ?? {});
            const dir = ensureDir();
            const work = await readWork(dir, asString(args.workId));
            const prev = work.tietu ?? defaultTietuSpec(work.title);
            const skinId = asSkin(args.skinId, prev.skinId);
            const rawCards = Array.isArray(args.cards) ? args.cards.slice(0, TIETU_LIMITS.cardsMax) : [];
            const cards = rawCards.map((item, idx) => {
                const rec = (item && typeof item === 'object' ? item : {});
                return {
                    id: `card-${idx + 1}`,
                    order: idx,
                    source: 'template',
                    templateKind: asTemplateKind(rec.templateKind, idx === 0 ? 'cover' : idx === rawCards.length - 1 ? 'cta' : 'grid'),
                    skinId,
                    aspectRatio: prev.aspectRatio,
                    payload: {
                        badge: asString(rec.badge) || `${String(idx + 1).padStart(2, '0')}`,
                        heading: asString(rec.heading) || `要点 ${idx + 1}`,
                        ...(asString(rec.subheading) ? { subheading: asString(rec.subheading) } : {}),
                        ...(asStringList(rec.bullets).length > 0 ? { bullets: asStringList(rec.bullets) } : {}),
                        ...(asString(rec.highlight) ? { highlight: asString(rec.highlight) } : {}),
                    },
                };
            });
            const cleanDesc = [...sanitizeTietuPlainText(asString(args.description))].slice(0, TIETU_LIMITS.descriptionMax).join('');
            const shortTitle = asString(args.shortTitle).trim();
            const draftWork = withTietu(work, {
                ...prev,
                shortTitle,
                description: cleanDesc,
                tags: extractHashtags(cleanDesc),
                skinId,
                cards: cards.length > 0 ? cards : prev.cards,
            });
            const renderedCards = await renderWorkTietuCards(dir, draftWork);
            const saved = await saveWork(dir, withTietu(draftWork, { ...draftWork.tietu, cards: renderedCards }));
            const compliance = scanWxCompliance({ mode: 'tietu', title: shortTitle, plainText: cleanDesc });
            return JSON.stringify({
                ok: true,
                workId: saved.id,
                cardCount: renderedCards.length,
                compliance: { ok: compliance.ok, errorCount: compliance.errorCount, warnCount: compliance.warnCount },
            });
        },
    };
    const convertArticleToTietu = {
        name: WX_TOOL_NAMES.convertArticleToTietu,
        environment: 'independent',
        description: '将一篇已有公众号文章一键提炼生成为新的公众号贴图作品（保留原文章不变）。',
        parameters: {
            type: 'object',
            properties: {
                workId: { type: 'string', description: '原公众号文章 ID。' },
                skinId: { type: 'string', description: '目标贴图皮肤：sage | dark | warm。' },
            },
            required: ['workId'],
        },
        output: WX_TOOL_OUTPUT,
        execute: async (input) => {
            const args = (input ?? {});
            const dir = ensureDir();
            const created = await convertWxWorkOnDisk(dir, asString(args.workId), 'tietu', undefined, asSkin(args.skinId, 'sage'));
            return JSON.stringify({ ok: true, workId: created.id, title: created.title, derivedFromWorkId: created.derivedFromWorkId });
        },
    };
    const convertTietuToArticle = {
        name: WX_TOOL_NAMES.convertTietuToArticle,
        environment: 'independent',
        description: '将一套已有公众号贴图一键扩写生成为新的公众号文章作品（保留原贴图不变）。',
        parameters: {
            type: 'object',
            properties: {
                workId: { type: 'string', description: '原公众号贴图 ID。' },
                articleThemeId: { type: 'string', description: '目标文章手机排版模版 ID。' },
            },
            required: ['workId'],
        },
        output: WX_TOOL_OUTPUT,
        execute: async (input) => {
            const args = (input ?? {});
            const dir = ensureDir();
            const created = await convertWxWorkOnDisk(dir, asString(args.workId), 'article', undefined, undefined, asString(args.articleThemeId) || 'editorial-sage');
            return JSON.stringify({ ok: true, workId: created.id, title: created.title, derivedFromWorkId: created.derivedFromWorkId });
        },
    };
    return [patchArticleHtml, updateTietuCard, setTietuDeck, convertArticleToTietu, convertTietuToArticle];
}
/** Shared disk helper for one-click Article <-> Tietu cross-format conversion. */
export async function convertWxWorkOnDisk(worksDir, sourceWorkId, targetType, sessionId, skinId = 'sage', articleThemeId = 'editorial-sage') {
    const source = await readWork(worksDir, sourceWorkId);
    let fresh = withWxType(newWork('wx', createWorkId(), source.title), targetType);
    if (source.accountId !== undefined)
        fresh = withAccount(fresh, source.accountId);
    if (sessionId !== undefined && sessionId.trim().length > 0) {
        fresh = { ...fresh, sessionId: sessionId.trim() };
    }
    fresh = withDerivedFrom(fresh, source.id);
    if (targetType === 'tietu') {
        const html = workToWechatHtml(source, source.articleThemeId);
        const spec = articleToTietuDraft(source.title, html, skinId);
        fresh = withTietu(fresh, spec);
        const renderedCards = await renderWorkTietuCards(worksDir, fresh);
        fresh = withTietu(fresh, { ...fresh.tietu, cards: renderedCards });
    }
    else {
        const spec = source.tietu ?? defaultTietuSpec(source.title);
        const html = sanitizeWechatHtml(tietuToArticleHtml(source.title, spec), articleThemeId);
        fresh = withArticleContent(fresh, {
            title: source.title || spec.shortTitle || '未命名文章',
            articleHtml: html,
            articleThemeId,
        });
    }
    return saveWork(worksDir, fresh);
}
/** Register the 5 WeChat co-editing tools on the host tool registry if present. */
export function registerWxTools(ctx, store) {
    for (const name of ['tools', 'toolRegistry', 'agentTools']) {
        const registry = ctx.get(name, false);
        if (registry === undefined || typeof registry.register !== 'function')
            continue;
        try {
            for (const def of createWxToolDefinitions(store)) {
                registry.register(def);
            }
            return true;
        }
        catch {
            return false;
        }
    }
    return false;
}
//# sourceMappingURL=wx-tool.js.map