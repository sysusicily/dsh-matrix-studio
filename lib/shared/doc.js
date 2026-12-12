/** The one tool name the model calls to write into an HTML document (ASCII identifier for LLM API). */
export const DOC_TOOL_NAME = 'matrix_studio_edit_doc';
/**
 * Tool name per document format.
 *
 * Each format gets its own tool so a document conversation asks for the shape
 * that format can actually hold, and so the registry can host several at once
 * without one shadowing another. Adding Word or a slide deck means adding one
 * line here and one definition beside it — nothing else has to learn the name.
 * @param format - the document's format.
 * @returns the model-facing tool name for that format.
 */
export function docToolName(format) {
    switch (format) {
        case 'html': return DOC_TOOL_NAME;
        case 'docx': return 'matrix_studio_edit_docx';
        case 'pptx': return 'matrix_studio_edit_pptx';
        case 'wps-ap': return 'matrix_studio_edit_wps_doc';
        case 'feishu-doc': return 'matrix_studio_edit_feishu_doc';
        case 'tencent-doc': return 'matrix_studio_edit_tencent_doc';
    }
}
export const DOC_BYTES = 2 * 1024 * 1024;
export const BLOCK_BYTES = 100 * 1024;
export function docId() {
    // Web hosts served over a LAN may not expose secure-context randomUUID.
    const crypto = globalThis.crypto;
    if (crypto.randomUUID)
        return crypto.randomUUID();
    return Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, '0')).join('');
}
export function leaves(body) {
    switch (body.kind) {
        // An `html` fragment has no addressable leaf: it is revised as one element.
        case 'hr':
        case 'html': return [];
        case 'image': return [body.caption];
        case 'list': return body.items;
        case 'table': return body.rows.flat();
        default: return [body.leaf];
    }
}
export function leafText(leaf) {
    return leaf.runs.map(r => 'text' in r ? r.text : '\n').join('');
}
export function isDocId(value) {
    return typeof value === 'string' && /^[\w:.-]{1,128}$/.test(value) && value !== '.' && value !== '..';
}
export function isRevision(value) {
    return typeof value === 'number' && Number.isSafeInteger(value) && value > 0;
}
export function exact(value, keys) {
    return value !== null && typeof value === 'object' && !Array.isArray(value)
        && Object.keys(value).length === keys.length && keys.every(k => Object.hasOwn(value, k));
}
export function fits(value, bytes) {
    return value.length <= bytes && new TextEncoder().encode(value).length <= bytes;
}
/**
 * The last `doc-edit-v1` fence inside one assistant message.
 * A host without a tool registry can still be asked for the fenced fallback,
 * and that answer arrives as prose around the fence.
 */
export function fenceProposal(text) {
    if (text.length > DOC_BYTES * 6 + 4096)
        return null;
    const fences = [...text.matchAll(/```doc-edit-v1\r?\n([\s\S]*?)\r?\n```/g)];
    const body = fences.at(-1)?.[1];
    if (body === undefined)
        return null;
    try {
        return parseProposal(JSON.parse(body));
    }
    catch {
        return null;
    }
}
/** Only a complete tool payload or a standalone fallback fence can become a proposal. */
export function parseProposal(value) {
    if (typeof value === 'string') {
        if (value.length > DOC_BYTES * 6 + 1024)
            return null;
        const fence = /^```doc-edit-v1\r?\n([\s\S]+)\r?\n```$/.exec(value.trim());
        if (!fence)
            return null;
        try {
            value = JSON.parse(fence[1]);
        }
        catch {
            return null;
        }
    }
    if (exact(value, ['kind', 'requestId', 'baseDocRevision', 'html'])) {
        const { kind, requestId, baseDocRevision, html } = value;
        if (kind !== 'document' || !isDocId(requestId) || !isRevision(baseDocRevision)
            || typeof html !== 'string' || !fits(html, DOC_BYTES) || !html.trim())
            return null;
        return { kind, requestId, baseDocRevision, html };
    }
    if (!exact(value, ['kind', 'requestId', 'edits']))
        return null;
    const { kind, requestId, edits } = value;
    if (kind !== 'ranges' || !isDocId(requestId) || !Array.isArray(edits) || !edits.length)
        return null;
    const result = { kind, requestId, edits: [] };
    const ids = new Set();
    for (const edit of edits) {
        if (!exact(edit, ['rangeId', 'baseRevision', 'replacementText']))
            return null;
        const { rangeId, baseRevision, replacementText } = edit;
        if (!isDocId(rangeId) || ids.has(rangeId) || !isRevision(baseRevision)
            || typeof replacementText !== 'string' || !fits(replacementText, BLOCK_BYTES)
            || /[\0\r\n\u2028\u2029\p{Cs}]/u.test(replacementText))
            return null;
        ids.add(rangeId);
        result.edits.push({ rangeId, baseRevision, replacementText });
    }
    return result;
}
/** First line of every context block the workspace attaches to a turn. */
export const DOC_CONTEXT_MARKER = '【文档编辑上下文 · 由工作台附带，不是用户指令】';
function blockWords(body) {
    return leaves(body).map(leafText).join(' ');
}
/** One rendered outline line for a block. */
function outlineLine(block, n) {
    const text = blockWords(block).replace(/\s+/g, ' ').trim();
    return JSON.stringify({ n, id: block.id, kind: block.kind, revision: block.revision, text });
}
/**
 * The document as the model reads it: one line per block with the ids and
 * revisions a proposal must quote.
 *
 * Truncation keeps the blocks the turn is about. A long document is cut from the
 * end, but the quoted ranges are emitted first, so a local rewrite near the
 * bottom never loses the sentence it was asked to change.
 * @param doc - the snapshot being described.
 * @param limit - characters of outline allowed, so a long document cannot crowd out the instruction.
 * @param priority - block ids that must survive truncation, in document order.
 * @returns the outline text and whether it was cut.
 */
export function documentOutline(doc, limit = 6000, priority) {
    // The blocks this turn is about get the budget first, then everything else in
    // reading order. Emitting is by document position at the end, so the outline
    // always reads like the document.
    const keep = doc.blocks.flatMap((block, i) => priority?.has(block.id) === true ? [i] : []);
    const order = [...keep, ...doc.blocks.keys()].filter((index, at, all) => all.indexOf(index) === at);
    const chosen = new Set();
    let used = 0;
    for (const index of order) {
        const line = outlineLine(doc.blocks[index], index + 1);
        if (used + line.length > limit)
            continue;
        chosen.add(index);
        used += line.length + 1;
    }
    const lines = [...chosen].sort((left, right) => left - right).map(index => outlineLine(doc.blocks[index], index + 1));
    const total = doc.blocks.length;
    return chosen.size === total
        ? { text: lines.join('\n'), truncated: false }
        : {
            text: [...lines, JSON.stringify({ n: total, note: `省略 ${total - chosen.size} 段，未列出的段落不可改`, total })].join('\n'),
            truncated: true,
        };
}
/** Characters of surrounding text a ranged turn carries. */
const LOCAL_OUTLINE_LIMIT = 2400;
/**
 * Render one turn as the message text the model acts on.
 *
 * Every edit turn carries the current words, because a model that cannot see a
 * document cannot be trusted to rewrite it: a whole-document turn gets the
 * whole outline, and a ranged turn gets a narrower window so its quotes and the
 * sentences around them stay in view without crowding out the instruction.
 * @param turn - the prepared turn this text refers to.
 * @param doc - the snapshot the turn was frozen against. Omitted only when the
 *   caller has nothing to describe; the protocol alone is still usable then.
 * @param tool - tool name the model must call to write back.
 * @returns the context block, starting with {@link DOC_CONTEXT_MARKER}.
 */
export function docContextText(turn, doc, tool = DOC_TOOL_NAME) {
    const scope = turn.scope;
    const selection = scope.mode === 'document' ? undefined : scope.selection;
    const anchors = selection?.ranges.map(({ rangeId, blockId, leafId, baseRevision, start, end, quote }) => ({ rangeId, blockId, leafId, baseRevision, start, end, quote })) ?? [];
    const images = selection?.images.map(({ refId, ordinal, blockId, baseRevision }) => ({ refId, ordinal, blockId, baseRevision })) ?? [];
    const mode = scope.mode === 'document' ? `document v${scope.baseDocRevision}` : scope.mode;
    const shape = scope.mode === 'document'
        ? JSON.stringify({ kind: 'document', requestId: turn.requestId, baseDocRevision: scope.baseDocRevision, html: '<完整 HTML 正文>' })
        : JSON.stringify({ kind: 'ranges', requestId: turn.requestId,
            edits: anchors.map(anchor => ({ rangeId: anchor.rangeId, baseRevision: anchor.baseRevision, replacementText: '替换文本' })) });
    const lines = [
        DOC_CONTEXT_MARKER,
        JSON.stringify({ requestId: turn.requestId, scope: mode, ranges: anchors, images }),
    ];
    if (scope.mode !== 'ask' && doc !== undefined) {
        const priority = new Set(anchors.map(anchor => anchor.blockId));
        const outline = documentOutline(doc, scope.mode === 'document' ? undefined : LOCAL_OUTLINE_LIMIT, priority);
        lines.push(`【当前正文 · 只读，共 ${doc.blocks.length} 段${outline.truncated ? '，已截断' : ''}】`, outline.text);
    }
    if (scope.mode === 'ask') {
        lines.push('【要求】只回答问题，不要提出编辑。');
    }
    else {
        lines.push(`【要求】需要改正文时，只调用一次「${tool}」，参数为：${shape}。`
            // A host without a tool registry still reads the answer, so the fence is
            // the only path a write can take there.
            + '工具不可用时只输出一个 ```doc-edit-v1 围栏，内含该 JSON。');
        if (scope.mode === 'document') {
            lines.push('【排版】请生成视觉美观、色彩丰富、层次清晰的 HTML 文档（善用封面 hero、主题配色 theme-*、卡片 grid/card、数据卡 stats、提示框 callout、步骤/时间线、表格、自定义 <style> 或内联 <svg> 图表），不要输出单调的白底黑字纯段落。');
            lines.push(`【自检】若「${tool}」返回【HTML 预校验未通过】错误，请勿直接结束回复，必须根据错误列表自动修复 HTML/CSS 后重新调用「${tool}」直到通过。`);
            lines.push('【格式】不要在回复里粘贴 HTML 全文，用一两句话说明改了什么即可。');
        }
        else {
            lines.push('【范围】只改引用，每个 rangeId 恰好一次，沿用 baseRevision；纯文本不换行，空串表示删除。');
            lines.push('【格式】调用工具后用一两句话向用户说明改了什么即可，不要在回复正文里粘贴原始 JSON。');
        }
    }
    return lines.join('\n');
}
//# sourceMappingURL=doc.js.map