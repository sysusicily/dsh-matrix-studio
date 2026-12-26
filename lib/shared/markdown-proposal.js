/**
 * Closed-schema proposal types and validator for `matrix_studio_edit_markdown`.
 */
import { BLOCK_BYTES, DOC_BYTES, fits, isDocId, isRevision } from './doc.js';
function parseReplaceEdit(raw, label) {
    if (raw === null || typeof raw !== 'object' || Array.isArray(raw)) {
        return { ok: false, reason: `${label} 必须是 JSON 对象。` };
    }
    const obj = raw;
    const allowed = new Set(['target', 'text', 'markdown', 'cells', 'imageSrc', 'alt', 'caption']);
    const extra = Object.keys(obj).filter(k => !allowed.has(k));
    if (extra.length > 0) {
        return { ok: false, reason: `${label} 包含不支持的字段：${extra.join(', ')}（仅支持 target / text / markdown / cells / imageSrc / alt / caption）。` };
    }
    const out = {};
    if (obj.target !== undefined) {
        if (!isRevision(obj.target)) {
            return { ok: false, reason: `${label}.target 必须是正整数序号（如 1）。` };
        }
        out.target = obj.target;
    }
    if (obj.text !== undefined) {
        if (typeof obj.text !== 'string')
            return { ok: false, reason: `${label}.text 必须是字符串。` };
        if (!fits(obj.text, BLOCK_BYTES))
            return { ok: false, reason: `${label}.text 超出单块大小限制（${Math.floor(BLOCK_BYTES / 1024)}KB）。` };
        if (/[\0\p{Cs}]/u.test(obj.text))
            return { ok: false, reason: `${label}.text 包含非法控制字符或孤立代理项。` };
        out.text = obj.text;
    }
    if (obj.markdown !== undefined) {
        if (typeof obj.markdown !== 'string' || !obj.markdown.trim()) {
            return { ok: false, reason: `${label}.markdown 必须是非空 Markdown 字符串。` };
        }
        if (!fits(obj.markdown, BLOCK_BYTES)) {
            return { ok: false, reason: `${label}.markdown 超出单块大小限制（${Math.floor(BLOCK_BYTES / 1024)}KB）。` };
        }
        if (/[\0\p{Cs}]/u.test(obj.markdown)) {
            return { ok: false, reason: `${label}.markdown 包含非法控制字符或孤立代理项。` };
        }
        out.markdown = obj.markdown;
    }
    if (obj.cells !== undefined) {
        if (!Array.isArray(obj.cells) || obj.cells.length === 0 || obj.cells.length > 500) {
            return { ok: false, reason: `${label}.cells 必须是包含 1~500 个字符串的数组。` };
        }
        const cells = [];
        for (let i = 0; i < obj.cells.length; i++) {
            const c = obj.cells[i];
            if (typeof c !== 'string' || !fits(c, BLOCK_BYTES) || /[\0\p{Cs}]/u.test(c)) {
                return { ok: false, reason: `${label}.cells[${i}] 必须是有效字符串且不超过单块大小限制。` };
            }
            cells.push(c);
        }
        out.cells = cells;
    }
    if (obj.imageSrc !== undefined) {
        if (typeof obj.imageSrc !== 'string' || !obj.imageSrc.trim() || obj.imageSrc.length > 12 * 1024 * 1024 || /[\0\p{Cs}]/u.test(obj.imageSrc)) {
            return { ok: false, reason: `${label}.imageSrc 必须是有效的本地绝对路径或 data:image/*。` };
        }
        out.imageSrc = obj.imageSrc.trim();
    }
    if (obj.alt !== undefined) {
        if (typeof obj.alt !== 'string' || !fits(obj.alt, 4096) || /[\0\p{Cs}]/u.test(obj.alt)) {
            return { ok: false, reason: `${label}.alt 必须是有效字符串（不超过 4KB）。` };
        }
        out.alt = obj.alt;
    }
    if (obj.caption !== undefined) {
        if (typeof obj.caption !== 'string' || !fits(obj.caption, 4096) || /[\0\p{Cs}]/u.test(obj.caption)) {
            return { ok: false, reason: `${label}.caption 必须是有效字符串（不超过 4KB）。` };
        }
        out.caption = obj.caption;
    }
    const hasPayload = out.text !== undefined || out.markdown !== undefined || out.cells !== undefined
        || out.imageSrc !== undefined || out.alt !== undefined || out.caption !== undefined;
    if (!hasPayload) {
        return { ok: false, reason: `${label} 缺少替换内容，请至少提供 text / markdown / cells / imageSrc / alt / caption 之一。` };
    }
    return { ok: true, edit: out };
}
export function parseMarkdownProposalResult(value) {
    if (value === null || typeof value !== 'object' || Array.isArray(value)) {
        return { ok: false, reason: '参数必须是 JSON 对象。' };
    }
    const rawObj = value;
    let obj = rawObj;
    if (Object.hasOwn(rawObj, 'prose') && rawObj.prose !== undefined) {
        if (typeof rawObj.prose !== 'string' || !fits(rawObj.prose, 8192)) {
            return { ok: false, reason: 'prose 字段必须是字符串（不超过 8KB）。' };
        }
        const { prose: _prose, ...rest } = rawObj;
        obj = rest;
    }
    const requestId = obj.requestId;
    if (requestId !== undefined && !isDocId(requestId)) {
        return { ok: false, reason: 'requestId 格式无效。' };
    }
    if (obj.mode === 'document') {
        const allowed = new Set(['mode', 'requestId', 'baseDocRevision', 'markdown']);
        const extra = Object.keys(obj).filter(k => !allowed.has(k));
        if (extra.length > 0) {
            return { ok: false, reason: `mode="document" 包含不支持的字段：${extra.join(', ')}（仅支持 mode、requestId、baseDocRevision、markdown、prose）。` };
        }
        if (obj.baseDocRevision !== undefined && !isRevision(obj.baseDocRevision)) {
            return { ok: false, reason: 'mode="document" 的 baseDocRevision 必须是正整数。' };
        }
        if (typeof obj.markdown !== 'string' || !obj.markdown.trim()) {
            return { ok: false, reason: 'mode="document" 缺少有效的必填字段 markdown。' };
        }
        if (!fits(obj.markdown, DOC_BYTES)) {
            return { ok: false, reason: `mode="document" 的 markdown 超出整篇大小限制（${Math.floor(DOC_BYTES / (1024 * 1024))}MB）。` };
        }
        if (/[\0\p{Cs}]/u.test(obj.markdown)) {
            return { ok: false, reason: 'mode="document" 的 markdown 包含非法控制字符或孤立代理项。' };
        }
        return {
            ok: true,
            proposal: {
                mode: 'document',
                ...(requestId !== undefined ? { requestId } : {}),
                ...(obj.baseDocRevision !== undefined ? { baseDocRevision: obj.baseDocRevision } : {}),
                markdown: obj.markdown,
            },
        };
    }
    if (obj.mode === 'regenerate') {
        const allowed = new Set(['mode', 'requestId', 'reason', 'markdown']);
        const extra = Object.keys(obj).filter(k => !allowed.has(k));
        if (extra.length > 0) {
            return { ok: false, reason: `mode="regenerate" 包含不支持的字段：${extra.join(', ')}（仅支持 mode、requestId、reason、markdown、prose）。` };
        }
        if (typeof obj.reason !== 'string' || !obj.reason.trim() || !fits(obj.reason, 2000)) {
            return { ok: false, reason: 'mode="regenerate" 缺少有效的必填字段 reason（不超过 2000 字节）。' };
        }
        if (typeof obj.markdown !== 'string' || !obj.markdown.trim()) {
            return { ok: false, reason: 'mode="regenerate" 缺少有效的必填字段 markdown。' };
        }
        if (!fits(obj.markdown, DOC_BYTES)) {
            return { ok: false, reason: `mode="regenerate" 的 markdown 超出整篇大小限制（${Math.floor(DOC_BYTES / (1024 * 1024))}MB）。` };
        }
        if (/[\0\p{Cs}]/u.test(obj.markdown)) {
            return { ok: false, reason: 'mode="regenerate" 的 markdown 包含非法控制字符或孤立代理项。' };
        }
        return {
            ok: true,
            proposal: {
                mode: 'regenerate',
                ...(requestId !== undefined ? { requestId } : {}),
                reason: obj.reason.trim(),
                markdown: obj.markdown,
            },
        };
    }
    if (obj.mode === 'replace') {
        if (Array.isArray(obj.edits)) {
            const allowed = new Set(['mode', 'requestId', 'edits']);
            const extra = Object.keys(obj).filter(k => !allowed.has(k));
            if (extra.length > 0) {
                return { ok: false, reason: `mode="replace" 使用 edits 时包含不支持的字段：${extra.join(', ')}（仅支持 mode、requestId、edits、prose）。` };
            }
            if (!obj.edits.length || obj.edits.length > 50) {
                return { ok: false, reason: 'mode="replace" 的 edits 必须包含 1~50 条编辑项。' };
            }
            const edits = [];
            const seenTargets = new Set();
            for (let i = 0; i < obj.edits.length; i++) {
                const parsed = parseReplaceEdit(obj.edits[i], `edits[${i}]`);
                if (!parsed.ok)
                    return parsed;
                if (parsed.edit.target !== undefined) {
                    if (seenTargets.has(parsed.edit.target)) {
                        return { ok: false, reason: `edits 中存在重复的 target 序号：${parsed.edit.target}。` };
                    }
                    seenTargets.add(parsed.edit.target);
                }
                edits.push(parsed.edit);
            }
            return {
                ok: true,
                proposal: { mode: 'replace', ...(requestId !== undefined ? { requestId } : {}), edits },
            };
        }
        if (obj.edits !== undefined) {
            return { ok: false, reason: 'mode="replace" 的 edits 必须是数组。' };
        }
        const { mode: _m, requestId: _r, ...rest } = obj;
        const single = parseReplaceEdit(rest, 'mode="replace"');
        if (!single.ok)
            return single;
        return {
            ok: true,
            proposal: { mode: 'replace', ...(requestId !== undefined ? { requestId } : {}), edits: [single.edit] },
        };
    }
    return { ok: false, reason: `不支持的 mode 值：${String(obj.mode)}（仅支持 "document"、"replace" 或 "regenerate"）。` };
}
export function parseMarkdownProposal(value) {
    const parsed = parseMarkdownProposalResult(value);
    return parsed.ok ? parsed.proposal : null;
}
//# sourceMappingURL=markdown-proposal.js.map