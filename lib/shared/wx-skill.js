/**
 * Shared types and pure fallback parsers for the bundled WeChat Official Account
 * writing skill (`wechat-mp-writer` / `公众号文章与贴图写作`).
 *
 * Pure module: no filesystem, no network.
 */
import { markdownToBlocks } from './markdown-blocks.js';
import { extractPlainTextFromHtml, sanitizeWechatHtml, serializeArticle } from './article.js';
import { extractHashtags, sanitizeTietuPlainText, TIETU_LIMITS } from './tietu.js';
import { generateArticleDigest, WX_DIGEST_EDITOR_MAX } from './wx-cover.js';
export const WX_BUILTIN_SKILL_ID = 'wechat-article-tietu';
export const WX_BUILTIN_SKILL_NAME = '公众号文章与贴图写作';
export const DEFAULT_WX_SKILL_STATE = {
    id: WX_BUILTIN_SKILL_ID,
    name: WX_BUILTIN_SKILL_NAME,
    version: '1.0.2',
    description: '内置微信公众号文章与贴图写作技能（80–150 字导语、广告法极限词拦截、中文深度去 AI 味、手机端排版与 4–8 页贴图分镜）。',
    enabled: true,
};
function extractFencedBlock(text, lang) {
    const re = new RegExp('```' + lang + '\\s*\\n([\\s\\S]*?)```', 'i');
    const match = re.exec(text);
    return match?.[1]?.trim();
}
const STATUS_OR_SUMMARY_LEAD_RE = /^(?:好的[，,。！!]?\s*)?(?:已(?:将|把|经)?(?:文章|正文|摘要|标题|草稿|内容|画布|右侧)?(?:优化|更新|同步|修改|调整|改写|完成|生成|写入|替换|保存)|文章(?:摘要|标题|正文|内容)?已(?:优化|更新|同步|修改|调整|完成|生成)|(?:摘要|标题|正文)已(?:优化|更新|同步|修改|调整|完成))/;
/**
 * Guard against treating an assistant's status confirmation / edit explanation /
 * alternative-options reply (e.g. "文章摘要已优化并同步到右侧画布… 当前摘要：… 备选一：…")
 * as a full article body draft.
 */
function looksLikeStatusOrMetaReply(text) {
    const firstLine = text.split(/\r?\n/, 1)[0]?.trim() ?? '';
    if (STATUS_OR_SUMMARY_LEAD_RE.test(firstLine))
        return true;
    if (/(?:已同步到右侧(?:画布|视图|预览)|已更新到右侧(?:画布|视图|预览)|同步到右侧(?:画布|视图))/.test(text.slice(0, 260))) {
        return true;
    }
    if (/(?:^|\n)(?:\*\*)?(?:当前摘要|修改说明|优化说明|改动说明|备选一|备选 1)(?:\*\*)?[：:（(]/.test(text)) {
        return true;
    }
    return false;
}
/**
 * Fallback parser when an assistant drafts a WeChat article directly in chat
 * without calling `wx_patch_article_html`. Returns `undefined` for short chat
 * replies, status summaries, or clarifying questions so ordinary replies never
 * overwrite the canvas.
 */
export function extractArticleFromAssistantText(rawText, fallbackTitle, themeId = 'editorial-sage') {
    const text = rawText.trim();
    if (text.length < 160)
        return undefined;
    // Case 1: Explicit fenced HTML block
    const fencedHtml = extractFencedBlock(text, 'html');
    if (fencedHtml && fencedHtml.length >= 120) {
        const bodyMatch = /<div[^>]*id=["'](?:article-content|article-body)["'][^>]*>([\s\S]*?)<\/div>/i.exec(fencedHtml)
            ?? /<body[^>]*>([\s\S]*?)<\/body>/i.exec(fencedHtml);
        const inner = bodyMatch?.[1] ?? fencedHtml;
        const h1Match = /<h1[^>]*>([\s\S]*?)<\/h1>/i.exec(inner);
        const title = h1Match ? extractPlainTextFromHtml(h1Match[1] ?? '').trim().slice(0, 64) : undefined;
        const cleanedInner = h1Match ? inner.replace(h1Match[0], '') : inner;
        const html = sanitizeWechatHtml(cleanedInner, themeId);
        if ([...extractPlainTextFromHtml(html)].length >= 80) {
            return {
                ...(title ? { title } : {}),
                digest: generateArticleDigest(title || fallbackTitle, html),
                html,
            };
        }
    }
    // Never parse status confirmations, edit explanations, or alternative option lists as an article.
    if (looksLikeStatusOrMetaReply(text))
        return undefined;
    // Case 2: Raw inline HTML paragraphs/headings
    if (/<(p|section|h1|h2|h3)\b/i.test(text) && !/^```/m.test(text)) {
        const h1Match = /<h1[^>]*>([\s\S]*?)<\/h1>/i.exec(text);
        const title = h1Match ? extractPlainTextFromHtml(h1Match[1] ?? '').trim().slice(0, 64) : undefined;
        const cleaned = h1Match ? text.replace(h1Match[0], '') : text;
        const html = sanitizeWechatHtml(cleaned, themeId);
        if ([...extractPlainTextFromHtml(html)].length >= 120) {
            return {
                ...(title ? { title } : {}),
                digest: generateArticleDigest(title || fallbackTitle, html),
                html,
            };
        }
    }
    // Case 3: Markdown article draft (must have explicit Markdown headings, not plain chat prose)
    const fencedMd = extractFencedBlock(text, 'markdown') ?? extractFencedBlock(text, 'md');
    const mdSource = fencedMd ?? text;
    const lines = mdSource.split(/\r?\n/);
    const hasHeading = lines.some(line => /^#{1,3}\s+\S/.test(line.trim()));
    if (!hasHeading && !fencedMd) {
        return undefined;
    }
    const paragraphs = mdSource.split(/\n{2,}/).map(p => p.trim()).filter(p => p.length > 0);
    // Guard against short clarification questions (e.g. 2-3 numbered questions asking user for inputs).
    const questionMarks = (mdSource.match(/[？?]/g) ?? []).length;
    if (!hasHeading && paragraphs.length < 3 && questionMarks >= 2 && mdSource.length < 360) {
        return undefined;
    }
    let extractedTitle;
    let extractedDigest;
    const bodyLines = [];
    for (const line of lines) {
        const trimmed = line.trim();
        if (!extractedTitle && /^#\s+(.+)$/.test(trimmed)) {
            extractedTitle = /^#\s+(.+)$/.exec(trimmed)[1].replace(/[*`]/g, '').trim().slice(0, 64);
            continue;
        }
        if (!extractedDigest && /^(?:\*\*)?(?:摘要|文章摘要)(?:\*\*)?[：:]\s*(.+)$/.test(trimmed)) {
            const raw = /^(?:\*\*)?(?:摘要|文章摘要)(?:\*\*)?[：:]\s*(.+)$/.exec(trimmed)[1].trim();
            extractedDigest = [...raw].slice(0, WX_DIGEST_EDITOR_MAX).join('');
            continue;
        }
        bodyLines.push(line);
    }
    const bodyMd = bodyLines.join('\n').trim();
    if (bodyMd.length < 100)
        return undefined;
    const blocks = markdownToBlocks(bodyMd);
    if (blocks.length === 0)
        return undefined;
    const html = sanitizeWechatHtml(serializeArticle({ blocks }).html, themeId);
    if ([...extractPlainTextFromHtml(html)].length < 80)
        return undefined;
    const finalTitle = extractedTitle || fallbackTitle;
    return {
        ...(extractedTitle ? { title: extractedTitle } : {}),
        digest: extractedDigest || generateArticleDigest(finalTitle, html),
        html,
    };
}
/**
 * Fallback parser when an assistant outputs a structured WeChat Tietu (image-post)
 * draft directly in chat without calling `wx_set_tietu_deck`.
 */
export function extractTietuFromAssistantText(rawText, prevSpec) {
    const text = rawText.trim();
    if (text.length < 80)
        return undefined;
    // Look for explicit page markers (`第 1 页`, `第1页`, `Page 1`, `封面页`, `卡片 1`)
    const pageRegex = /(?:^|\n)\s*(?:#{1,4}\s*|\*\*)?(?:第\s*\d+\s*页|卡片\s*\d+|P\d+)(?:[：:（(][^)\n]*[）)]|[：:])?([^\n]*)/gi;
    const matches = [...text.matchAll(pageRegex)];
    if (matches.length === 0)
        return undefined;
    // Extract recommended title if present
    let shortTitle = prevSpec.shortTitle;
    const titleMatch = /(?:推荐标题|发布标题|主标题|标题)[：:]\s*[「《"']?([^\n」》"']{2,32})[」》"']?/.exec(text)
        ?? /(?:^|\n)#\s+([^\n]{2,32})/.exec(text);
    if (titleMatch?.[1]) {
        shortTitle = [...sanitizeTietuPlainText(titleMatch[1])].slice(0, TIETU_LIMITS.titleHard).join('');
    }
    // Extract plain-text description block if present
    let description = prevSpec.description;
    const descMatch = /(?:配图文案|配文|描述信息|正文文案)[^\n]*\n+([\s\S]*?)(?=\n(?:#{1,3}\s*|\*\*)?(?:话题标签|自检结论|自检清单)|$)/.exec(text);
    const tagMatch = /(?:话题标签|标签)[：:\s]*([^\n]+)/.exec(text);
    if (descMatch?.[1]) {
        const combined = `${descMatch[1].trim()}${tagMatch?.[1] ? `\n\n${tagMatch[1].trim()}` : ''}`;
        description = [...sanitizeTietuPlainText(combined)].slice(0, TIETU_LIMITS.descriptionMax).join('');
    }
    else if (tagMatch?.[1]) {
        const tags = extractHashtags(tagMatch[1]);
        if (tags.length > 0) {
            description = [...sanitizeTietuPlainText(`${prevSpec.description}\n\n${tags.join(' ')}`)].slice(0, TIETU_LIMITS.descriptionMax).join('');
        }
    }
    const cards = [];
    const count = Math.min(matches.length, TIETU_LIMITS.cardsMax);
    for (let i = 0; i < count; i++) {
        const start = matches[i].index ?? 0;
        const end = i + 1 < count ? (matches[i + 1].index ?? text.length) : text.length;
        const section = text.slice(start, end);
        // Stop before 配图文案 / 话题标签 if this is the last card
        const trimmedSection = section.split(/\n(?:#{1,3}\s*|\*\*)?(?:配图文案|配文|话题标签|自检结论)/)[0] ?? section;
        const sectionLines = trimmedSection
            .split(/\r?\n/)
            .map(l => sanitizeTietuPlainText(l))
            .filter(l => l.length > 0);
        const headingLine = sectionLines[0] ?? `要点 ${i + 1}`;
        const explicitHeading = /(?:主标题|大字|标题)[：:]\s*(.+)/.exec(trimmedSection)?.[1];
        const heading = (explicitHeading ? sanitizeTietuPlainText(explicitHeading) : headingLine.replace(/^第\s*\d+\s*页[：:\s-]*/, '').trim()) || `第 ${i + 1} 页`;
        const bullets = sectionLines
            .slice(1)
            .filter(l => !/^(?:画面|构图|视觉建议)[：:]/.test(l))
            .map(l => l.replace(/^(?:副文案|要点|副标题)[：:]\s*/, '').trim())
            .filter(l => l.length > 0 && l !== heading)
            .slice(0, 5);
        const templateKind = i === 0
            ? 'cover'
            : i === count - 1
                ? 'cta'
                : i % 3 === 1
                    ? 'compare'
                    : i % 3 === 2
                        ? 'steps'
                        : 'grid';
        cards.push({
            id: `card-${i + 1}`,
            order: i,
            source: 'template',
            templateKind,
            skinId: prevSpec.skinId,
            aspectRatio: prevSpec.aspectRatio,
            payload: {
                badge: `${String(i + 1).padStart(2, '0')}`,
                heading: heading.slice(0, 36),
                ...(bullets[0] ? { subheading: bullets[0].slice(0, 60) } : {}),
                ...(bullets.length > 1 ? { bullets: bullets.slice(1) } : bullets.length === 1 ? { bullets } : {}),
            },
        });
    }
    if (cards.length === 0)
        return undefined;
    return {
        ...prevSpec,
        shortTitle,
        description,
        tags: extractHashtags(description),
        cards,
    };
}
//# sourceMappingURL=wx-skill.js.map