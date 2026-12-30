/**
 * WeChat image-post (贴图 / newspic) data helpers, strict plain-text sanitizer,
 * validation, and 6-archetype × 3-skin HTML/SVG 1080×1440 card templates.
 *
 * Pure module: no filesystem, no network.
 */
import { escapeHtml } from './article.js';
export const TIETU_LIMITS = {
    titleRecommended: 20,
    titleHard: 32,
    descriptionMax: 1000,
    cardsMin: 1,
    cardsMax: 20,
    imageMaxBytes: 10_000_000,
};
export const TIETU_SKINS = [
    { id: 'sage', name: '森系极简', desc: '清雅浅绿渐变，干货教程首选' },
    { id: 'dark', name: '极客暗黑', desc: '深邃墨绿暗底，科技工具首选' },
    { id: 'warm', name: '暖纸杂志', desc: '柔和暖米纸感，清单随笔首选' },
];
export const TIETU_TEMPLATES = [
    { kind: 'cover', label: '封面钩子', desc: '大字主标题 + 核心价值副标' },
    { kind: 'compare', label: '痛点对比', desc: '旧痛点 vs 新方案上下对照' },
    { kind: 'grid', label: '要点清单', desc: '3–4 条核心卖点卡片排布' },
    { kind: 'showcase', label: '实拍标注', desc: '标题 + 要点聚焦说明' },
    { kind: 'steps', label: '步骤指南', desc: '01 / 02 / 03 清晰上手步骤' },
    { kind: 'cta', label: '互动收尾', desc: '总结金句 + 评论区引导' },
];
/**
 * Strict plain-text sanitizer for WeChat `newspic` description (`content`).
 * Strips all HTML tags, decodes common entities, removes code fences, unwraps
 * Markdown syntax (**bold**, *em*, ~~strike~~, ## heading, [label](url), > quote),
 * normalizes newlines, and preserves plain text, Emoji, and `#topic` tags.
 */
export function sanitizeTietuPlainText(raw) {
    if (typeof raw !== 'string' || raw.length === 0)
        return '';
    let text = raw
        .replaceAll('\r\n', '\n')
        .replaceAll('\r', '\n')
        // Strip script/style blocks completely
        .replaceAll(/<(script|style)[\s\S]*?<\/\1>/gi, '')
        // Convert block-end tags and <br> into newlines before stripping tags
        .replaceAll(/<br\s*\/?>/gi, '\n')
        .replaceAll(/<\/(p|div|li|h[1-6]|blockquote|section|tr)>/gi, '\n')
        .replaceAll(/<[^>]+>/g, '')
        // Decode common HTML entities
        .replaceAll('&nbsp;', ' ')
        .replaceAll('&amp;', '&')
        .replaceAll('&lt;', '<')
        .replaceAll('&gt;', '>')
        .replaceAll('&quot;', '"')
        .replaceAll('&#39;', "'")
        // Strip fenced code block markers while keeping code body
        .replaceAll(/```[^\n]*\n?/g, '')
        // Unwrap Markdown images ![alt](url) -> alt and links [label](url) -> label
        .replaceAll(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
        .replaceAll(/\[([^\]]+)\]\([^)]*\)/g, '$1')
        // Unwrap inline code, bold, italic, strikethrough
        .replaceAll(/`([^`]+)`/g, '$1')
        .replaceAll(/\*\*([^*]+)\*\*/g, '$1')
        .replaceAll(/__([^_]+)__/g, '$1')
        .replaceAll(/~~([^~]+)~~/g, '$1')
        .replaceAll(/(^|[\s(])\*([^*\n]+)\*(?=[\s).,!?;:，。！？；：]|$)/g, '$1$2');
    // Strip Markdown heading prefixes (## ), blockquote markers (> ), and unordered bullets (- / *)
    // IMPORTANT: preserve `#话题` tags (no space after #)!
    const lines = text.split('\n').map(line => line
        .replace(/^\s*#{1,6}\s+/, '')
        .replace(/^\s*>\s?/, '')
        .replace(/^\s*[-*+]\s+/, '• ')
        .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
        .trimEnd());
    text = lines.join('\n').replaceAll(/\n{3,}/g, '\n\n').trim();
    return text;
}
export function extractHashtags(plainText) {
    const tags = [];
    const re = /#([\p{L}\p{N}_-]{1,30})/gu;
    let m;
    while ((m = re.exec(plainText)) !== null) {
        const tag = `#${m[1]}`;
        if (!tags.includes(tag))
            tags.push(tag);
    }
    return tags;
}
export function validateTietu(spec) {
    const errors = [];
    const warnings = [];
    const title = spec.shortTitle.trim();
    const titleChars = [...title].length;
    const cleanDesc = sanitizeTietuPlainText(spec.description);
    const descriptionChars = [...cleanDesc].length;
    const cardCount = spec.cards.length;
    if (titleChars === 0)
        errors.push('title-empty');
    else if (titleChars > TIETU_LIMITS.titleHard)
        errors.push('title-over-32');
    else if (titleChars > TIETU_LIMITS.titleRecommended)
        warnings.push('title-over-20');
    if (descriptionChars > TIETU_LIMITS.descriptionMax)
        errors.push('desc-over-1000');
    if (cardCount < TIETU_LIMITS.cardsMin)
        errors.push('cards-empty');
    if (cardCount > TIETU_LIMITS.cardsMax)
        errors.push('cards-over-20');
    return {
        ok: errors.length === 0,
        errors,
        warnings,
        titleChars,
        descriptionChars,
        cardCount,
    };
}
export function defaultTietuSpec(topic = '', skinId = 'sage', aspectRatio = '3:4') {
    const cleanTopic = topic.trim();
    const shortTitle = [...cleanTopic].slice(0, TIETU_LIMITS.titleRecommended).join('');
    return {
        shortTitle,
        description: cleanTopic.length > 0 ? `${cleanTopic}\n\n#矩阵工坊 #效率工具` : '',
        tags: cleanTopic.length > 0 ? ['#矩阵工坊', '#效率工具'] : [],
        skinId,
        aspectRatio,
        cards: [
            {
                id: 'card-1',
                order: 0,
                source: 'template',
                templateKind: 'cover',
                skinId,
                aspectRatio,
                payload: {
                    badge: '01 封面',
                    heading: cleanTopic || '在这里写下你的封面主标题',
                    subheading: '清晰直白 · 手机 3:4 竖版高清信息卡',
                },
            },
            {
                id: 'card-2',
                order: 1,
                source: 'template',
                templateKind: 'grid',
                skinId,
                aspectRatio,
                payload: {
                    badge: '02 核心要点',
                    heading: '三个关键亮点一眼看懂',
                    bullets: [
                        '核心亮点一：直击真实使用痛点',
                        '核心亮点二：步骤清晰拿来即用',
                        '核心亮点三：支持随时局部修改与更新',
                    ],
                },
            },
            {
                id: 'card-3',
                order: 2,
                source: 'template',
                templateKind: 'cta',
                skinId,
                aspectRatio,
                payload: {
                    badge: '03 总结互动',
                    heading: '欢迎收藏，评论区聊聊你的用法',
                    subheading: '持续分享实用效率工作流',
                },
            },
        ],
        settings: {
            locationNote: '',
            rewardNote: '不开启',
            openComment: true,
            fansOnlyComment: false,
            linkNote: '',
        },
    };
}
const SKIN_TOKENS = {
    sage: {
        bg1: '#e6f5ed',
        bg2: '#ffffff',
        cardBg: '#f4faf7',
        ink: '#1b302d',
        muted: '#4d675f',
        accent: '#11654f',
        badgeBg: '#d8efe3',
        badgeInk: '#0e5844',
        line: '#c9e2d5',
    },
    dark: {
        bg1: '#14211e',
        bg2: '#1f332e',
        cardBg: '#273f39',
        ink: '#f3faf6',
        muted: '#a4c2b7',
        accent: '#6be5a7',
        badgeBg: '#254c3f',
        badgeInk: '#8af0ba',
        line: '#36564d',
    },
    warm: {
        bg1: '#f9f1e2',
        bg2: '#fffdf8',
        cardBg: '#f6ecda',
        ink: '#35281c',
        muted: '#755c44',
        accent: '#8a4b12',
        badgeBg: '#efe0c6',
        badgeInk: '#78400e',
        line: '#e3d0b0',
    },
};
/** Word-wrap Chinese & Latin text to fit fixed character budgets per SVG line. */
function wrapSvgLines(text, maxUnits, maxLines) {
    const clean = text.replaceAll(/\s+/g, ' ').trim();
    if (clean.length === 0)
        return [];
    const lines = [];
    let current = '';
    let units = 0;
    for (const ch of clean) {
        const w = ch.charCodeAt(0) > 127 ? 1 : 0.56;
        if (units + w > maxUnits && current.length > 0) {
            lines.push(current);
            if (lines.length >= maxLines)
                return lines;
            current = ch === ' ' ? '' : ch;
            units = ch === ' ' ? 0 : w;
        }
        else {
            current += ch;
            units += w;
        }
    }
    if (current.length > 0 && lines.length < maxLines)
        lines.push(current);
    return lines;
}
/**
 * Generate a crisp 1080×1440 (3:4) SVG representation of a template TietuCard.
 * Rendered to PNG natively by `sharp` on the host.
 */
export function renderTietuCardSvg(card, skinId, index, total) {
    const s = SKIN_TOKENS[card.skinId ?? skinId];
    const payload = card.payload ?? { heading: '未命名卡片' };
    const badge = payload.badge ?? `${String(index + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
    const headingLines = wrapSvgLines(payload.heading || '未命名卡片', 12, 3);
    const subLines = wrapSvgLines(payload.subheading ?? '', 21, 3);
    const bullets = (payload.bullets ?? []).slice(0, 5);
    const kind = card.templateKind ?? 'cover';
    const font = 'PingFang SC, Hiragino Sans GB, Microsoft YaHei, Noto Sans CJK SC, sans-serif';
    const headingSvg = headingLines
        .map((line, i) => `<text x="84" y="${310 + i * 94}" font-size="68" font-weight="700" fill="${s.ink}" font-family="${font}">${escapeHtml(line)}</text>`)
        .join('\n');
    const afterHeadingY = 310 + headingLines.length * 94 + 28;
    const subSvg = subLines
        .map((line, i) => `<text x="84" y="${afterHeadingY + i * 54}" font-size="34" fill="${s.muted}" font-family="${font}">${escapeHtml(line)}</text>`)
        .join('\n');
    let bodySvg = '';
    const bodyStartY = afterHeadingY + subLines.length * 54 + 46;
    if (kind === 'compare' && bullets.length >= 2) {
        const left = wrapSvgLines(bullets[0] ?? '', 18, 4);
        const right = wrapSvgLines(bullets[1] ?? '', 18, 4);
        bodySvg = `
      <rect x="84" y="${bodyStartY}" width="912" height="260" rx="28" fill="${s.cardBg}" stroke="${s.line}" stroke-width="2"/>
      <text x="124" y="${bodyStartY + 64}" font-size="30" font-weight="700" fill="${s.muted}" font-family="${font}">传统痛点</text>
      ${left.map((l, i) => `<text x="124" y="${bodyStartY + 124 + i * 46}" font-size="32" fill="${s.ink}" font-family="${font}">${escapeHtml(l)}</text>`).join('')}
      <rect x="84" y="${bodyStartY + 296}" width="912" height="280" rx="28" fill="${s.badgeBg}" stroke="${s.accent}" stroke-width="3"/>
      <text x="124" y="${bodyStartY + 360}" font-size="30" font-weight="700" fill="${s.badgeInk}" font-family="${font}">升级方案</text>
      ${right.map((l, i) => `<text x="124" y="${bodyStartY + 420 + i * 46}" font-size="32" font-weight="600" fill="${s.ink}" font-family="${font}">${escapeHtml(l)}</text>`).join('')}
    `;
    }
    else if (bullets.length > 0) {
        bodySvg = bullets.map((item, idx) => {
            const y = bodyStartY + idx * 144;
            const itemLines = wrapSvgLines(item, 19, 2);
            const num = kind === 'steps' ? `0${idx + 1}` : '✓';
            return `
        <rect x="84" y="${y}" width="912" height="120" rx="24" fill="${s.cardBg}" stroke="${s.line}" stroke-width="2"/>
        <rect x="116" y="${y + 32}" width="64" height="56" rx="16" fill="${s.badgeBg}"/>
        <text x="148" y="${y + 71}" text-anchor="middle" font-size="28" font-weight="700" fill="${s.badgeInk}" font-family="${font}">${num}</text>
        ${itemLines.map((l, i) => `<text x="206" y="${y + (itemLines.length === 1 ? 72 : 52 + i * 42)}" font-size="32" font-weight="500" fill="${s.ink}" font-family="${font}">${escapeHtml(l)}</text>`).join('')}
      `;
        }).join('\n');
    }
    else if (payload.highlight) {
        const hlLines = wrapSvgLines(payload.highlight, 18, 4);
        bodySvg = `
      <rect x="84" y="${bodyStartY + 20}" width="912" height="280" rx="28" fill="${s.cardBg}" stroke="${s.accent}" stroke-width="3"/>
      ${hlLines.map((l, i) => `<text x="132" y="${bodyStartY + 100 + i * 54}" font-size="36" font-weight="600" fill="${s.ink}" font-family="${font}">${escapeHtml(l)}</text>`).join('')}
    `;
    }
    const gradId = `bg-${card.skinId ?? skinId}-${index}`;
    return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1440" viewBox="0 0 1080 1440">
  <defs>
    <linearGradient id="${gradId}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${s.bg1}"/>
      <stop offset="100%" stop-color="${s.bg2}"/>
    </linearGradient>
  </defs>
  <rect width="1080" height="1440" fill="url(#${gradId})"/>
  <rect x="84" y="96" width="${Math.min(460, Math.max(180, badge.length * 36 + 64))}" height="64" rx="32" fill="${s.badgeBg}"/>
  <text x="118" y="139" font-size="30" font-weight="700" fill="${s.badgeInk}" font-family="${font}">${escapeHtml(badge)}</text>
  ${headingSvg}
  ${subSvg}
  ${bodySvg}
  <line x1="84" y1="1312" x2="996" y2="1312" stroke="${s.line}" stroke-width="2"/>
  <text x="84" y="1368" font-size="26" fill="${s.muted}" font-family="${font}">矩阵工坊 · 公众号贴图</text>
  <text x="996" y="1368" text-anchor="end" font-size="26" font-weight="700" fill="${s.accent}" font-family="${font}">${String(index + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}</text>
</svg>`;
}
/**
 * Lightweight HTML preview for a template card (100% consistent with SVG skin tokens).
 */
export function renderTietuCardHtml(card, skinId, index, total) {
    const s = SKIN_TOKENS[card.skinId ?? skinId];
    const payload = card.payload ?? { heading: '未命名卡片' };
    const badge = payload.badge ?? `${String(index + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
    const bullets = (payload.bullets ?? []).slice(0, 5);
    const listHtml = bullets.length > 0
        ? `<ul style="margin:12px 0 0;padding:0;list-style:none;display:flex;flex-direction:column;gap:8px;">${bullets.map(b => `<li style="padding:8px 10px;border-radius:8px;background:${s.cardBg};border:1px solid ${s.line};font-size:12px;color:${s.ink};">${escapeHtml(b)}</li>`).join('')}</ul>`
        : '';
    return `<div style="width:100%;height:100%;box-sizing:border-box;padding:18px;display:flex;flex-direction:column;justify-content:space-between;background:linear-gradient(155deg,${s.bg1},${s.bg2});color:${s.ink};font-family:-apple-system,BlinkMacSystemFont,'PingFang SC',sans-serif;">
    <div>
      <span style="display:inline-block;padding:3px 10px;border-radius:999px;background:${s.badgeBg};color:${s.badgeInk};font-size:11px;font-weight:700;">${escapeHtml(badge)}</span>
      <h4 style="margin:12px 0 6px;font-size:18px;line-height:1.35;font-weight:750;color:${s.ink};">${escapeHtml(payload.heading)}</h4>
      ${payload.subheading ? `<p style="margin:0;font-size:12.5px;line-height:1.5;color:${s.muted};">${escapeHtml(payload.subheading)}</p>` : ''}
      ${listHtml}
    </div>
    <div style="display:flex;justify-content:space-between;font-size:10.5px;color:${s.muted};border-top:1px solid ${s.line};padding-top:8px;">
      <span>矩阵工坊</span>
      <strong style="color:${s.accent};">${String(index + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}</strong>
    </div>
  </div>`;
}
/** Derive an initial TietuSpec from an existing WeChat article HTML. */
export function articleToTietuDraft(title, articleHtml, skinId = 'sage') {
    const plain = sanitizeTietuPlainText(articleHtml);
    const headingMatches = [...articleHtml.matchAll(/<h[23][^>]*>([\s\S]*?)<\/h[23]>/gi)]
        .map(m => sanitizeTietuPlainText(m[1] ?? ''))
        .filter(s => s.length > 0);
    const paraMatches = [...articleHtml.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi)]
        .map(m => sanitizeTietuPlainText(m[1] ?? ''))
        .filter(s => s.length > 0);
    const shortTitle = [...(title.trim() || headingMatches[0] || '公众号贴图')].slice(0, TIETU_LIMITS.titleRecommended).join('');
    const cards = [
        {
            id: 'card-1',
            order: 0,
            source: 'template',
            templateKind: 'cover',
            skinId,
            aspectRatio: '3:4',
            payload: {
                badge: '01 封面',
                heading: title.trim() || shortTitle,
                subheading: [...(paraMatches[0] ?? '一图读懂核心干货')].slice(0, 42).join(''),
            },
        },
    ];
    const sectionPoints = headingMatches.slice(0, 4);
    if (sectionPoints.length > 0) {
        sectionPoints.forEach((h, idx) => {
            cards.push({
                id: `card-${idx + 2}`,
                order: idx + 1,
                source: 'template',
                templateKind: idx === 0 ? 'grid' : 'steps',
                skinId,
                aspectRatio: '3:4',
                payload: {
                    badge: `0${idx + 2} 要点`,
                    heading: h,
                    subheading: [...(paraMatches[idx + 1] ?? '')].slice(0, 68).join(''),
                },
            });
        });
    }
    else if (paraMatches.length > 1) {
        cards.push({
            id: 'card-2',
            order: 1,
            source: 'template',
            templateKind: 'grid',
            skinId,
            aspectRatio: '3:4',
            payload: {
                badge: '02 核心观点',
                heading: '核心要点一览',
                bullets: paraMatches.slice(0, 4).map(p => [...p].slice(0, 36).join('')),
            },
        });
    }
    cards.push({
        id: `card-${cards.length + 1}`,
        order: cards.length,
        source: 'template',
        templateKind: 'cta',
        skinId,
        aspectRatio: '3:4',
        payload: {
            badge: `0${cards.length + 1} 总结`,
            heading: '欢迎收藏，评论区交流你的想法',
            subheading: '由公众号长文提炼生成',
        },
    });
    const rawDesc = `${paraMatches.slice(0, 3).join('\n\n') || plain}\n\n#干货分享 #矩阵工坊`;
    const description = [...sanitizeTietuPlainText(rawDesc)].slice(0, TIETU_LIMITS.descriptionMax).join('');
    return {
        shortTitle,
        description,
        tags: extractHashtags(description),
        skinId,
        aspectRatio: '3:4',
        cards,
        settings: {
            locationNote: '',
            rewardNote: '不开启',
            openComment: true,
            fansOnlyComment: false,
            linkNote: '',
        },
    };
}
/** Expand a TietuSpec into an initial WeChat-compatible HTML article skeleton. */
export function tietuToArticleHtml(title, spec) {
    const parts = [];
    const desc = sanitizeTietuPlainText(spec.description);
    const lead = desc.length > 0 ? desc.split('\n')[0] : `这篇文章围绕「${title || spec.shortTitle}」拆解实用方法与关键细节，帮你快速上手并落地应用。`;
    parts.push(`<p>${escapeHtml(lead)}</p>`);
    spec.cards.forEach((card, idx) => {
        const p = card.payload;
        if (!p)
            return;
        parts.push(`<h2>0${idx + 1} · ${escapeHtml(p.heading)}</h2>`);
        if (p.subheading)
            parts.push(`<p>${escapeHtml(p.subheading)}</p>`);
        if (p.bullets && p.bullets.length > 0) {
            parts.push(`<ul>${p.bullets.map(b => `<li>${escapeHtml(b)}</li>`).join('')}</ul>`);
        }
        if (p.highlight) {
            parts.push(`<blockquote>${escapeHtml(p.highlight)}</blockquote>`);
        }
    });
    return parts.join('\n');
}
//# sourceMappingURL=tietu.js.map