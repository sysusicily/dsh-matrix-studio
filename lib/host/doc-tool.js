/**
 * The tool the model calls to write into an **HTML** document.
 *
 * One tool per document format, so a conversation asks for the shape that
 * format can actually hold and several formats can be registered side by side
 * without one shadowing another. {@link HTML_TOOL_NAME} is this format's name;
 * `docToolName('docx')` will be a different one, and its definition will say
 * what Word can hold rather than sharing this one's HTML vocabulary.
 *
 * It only proposes. Nothing here reads the store or writes a block: the
 * proposal names a request id the host froze before the turn, and the canvas
 * applies it through `applyDocPatch` / `adoptDoc`, where the revision and the
 * frozen scope are checked again.
 *
 * The definition is written out by hand instead of with the host's
 * `defineTool` helper. This package does not depend on `@deepseek-ai/dsh-tools`,
 * and the registry only requires `name`, `description`, `parameters`, and an
 * `output` that can render one value — the shape below.
 */
import { DOC_TOOL_NAME, parseProposalResult } from '../shared/doc.js';
import { hasInteractiveScript } from '../shared/doc-import.js';
import { validateDocHtml } from '../shared/doc-sanitize.js';
import { DOC_STYLE_GUIDE } from '../shared/doc-theme.js';
/** The model-facing name of the HTML document tool. */
export const HTML_TOOL_NAME = DOC_TOOL_NAME;
/** Why a proposal could not be produced, in words the model can act on. */
export class DocProposalError extends Error {
    code = 'DOC_PROPOSAL_INVALID';
}
/**
 * The HTML the model may write.
 *
 * This is the whole standard content vocabulary, not the block editor's subset.
 * Blocks, headings, lists, tables, quotes and images get per-block revisions and
 * character-anchored edits; anything else — a definition list, a `<details>`, a
 * `<mark>`, a set of form controls — is stored whole as one sanitized fragment,
 * so the author's markup survives instead of being flattened to text. What is
 * refused is only what executes or embeds: scripts, stylesheets, frames, plugin
 * hosts, media players, and event-handler or `javascript:` attributes.
 */
export const HTML_VOCABULARY = [
    '结构：p h1–h6 blockquote pre hr div section article header footer main nav aside address',
    '列表：ul ol li dl dt dd menu',
    '表格：table thead tbody tfoot tr th td caption colgroup col（支持 colspan / rowspan）',
    '其它块：figure figcaption details summary dialog fieldset legend form',
    '行内：strong b em i u s strike del ins code mark sub sup small big kbd samp var abbr cite q dfn time',
    '         span label output meter progress data bdi bdo ruby rt rp wbr br',
    '控件：input button select option optgroup textarea datalist',
    '样式与图形：style（自定义 CSS，禁止 @import 与外部 URL）、行内 style、class/id、内联 svg 矢量图表与插画',
    '链接与媒体：a（http/https/mailto/#锚点）；img 只接受本 profile 已持有的 data:/blob: 图片',
].join('\n');
/** Why a proposal was refused, spelled out so the model can correct itself. */
const REFUSAL = `${HTML_TOOL_NAME} 需要一条完整提案：`
    + '局部替换用 mode="replace" 并提供 edits（静态文档按 target 序号提供 text / html / cells / imageSrc / alt / caption；交互式 HTML 文档提供 find 与 replace）；'
    + '交互式 HTML 按需查阅源码用 mode="inspect" 并提供 startLine / endLine 或 query；'
    + '整篇兜底重生成用 mode="regenerate" 并提供 reason 与 html；'
    + '或使用兼容格式 kind="document"（需 requestId、baseDocRevision、html）/ kind="blocks" / kind="ranges"。';
/**
 * Validate one tool call as a proposal.
 * @param input - model-supplied arguments.
 * @returns the proposal, unchanged.
 * @throws DocProposalError when the arguments are not a complete proposal.
 */
const HTML_TAG_IN_TEXT = /<\/?(?:span|div|p|section|article|header|footer|aside|main|table|tr|td|th|thead|tbody|ul|ol|li|h[1-6]|strong|b|em|i|u|s|mark|code|pre|blockquote|style|svg|a|img|br|hr|figure|figcaption|details|summary|dl|dt|dd)\b[^>]*>/i;
export function proposeDocEdit(input) {
    if (typeof input !== 'object' || input === null)
        throw new DocProposalError(REFUSAL);
    const parsed = parseProposalResult(input);
    if (!parsed.ok)
        throw new DocProposalError(`${parsed.reason}\n${REFUSAL}`);
    const proposal = parsed.proposal;
    if ('mode' in proposal) {
        if (proposal.mode === 'inspect') {
            return proposal;
        }
        if (proposal.mode === 'regenerate') {
            if (!hasInteractiveScript(proposal.html)) {
                const check = validateDocHtml(proposal.html);
                if (!check.ok)
                    throw new DocProposalError(check.reason);
            }
            return proposal;
        }
        for (const item of proposal.edits) {
            if (item.html !== undefined) {
                const check = validateDocHtml(item.html);
                if (!check.ok)
                    throw new DocProposalError(`目标 ${item.target ?? 1} HTML 校验失败：\n${check.reason}`);
            }
            if (item.text !== undefined && HTML_TAG_IN_TEXT.test(item.text)) {
                throw new DocProposalError(`【HTML 预校验未通过，未写入文档】text 字段仅支持纯文本，不能包含 HTML 标签（检测到：${item.text.slice(0, 80)}）。`
                    + '若需要修改样式、配色、高亮或结构，请改用 html 字段提交！');
            }
        }
        return proposal;
    }
    if (proposal.kind === 'document') {
        const check = validateDocHtml(proposal.html);
        if (!check.ok)
            throw new DocProposalError(check.reason);
    }
    else if (proposal.kind === 'blocks') {
        for (const item of proposal.blocks) {
            const check = validateDocHtml(item.html);
            if (!check.ok)
                throw new DocProposalError(`块 ${item.blockId} 校验失败：\n${check.reason}`);
        }
    }
    else {
        const bad = proposal.edits.find(edit => HTML_TAG_IN_TEXT.test(edit.replacementText));
        if (bad !== undefined) {
            throw new DocProposalError(`【HTML 预校验未通过，未写入文档】kind="ranges" 的 replacementText 仅支持纯文本，不能包含 HTML 标签（检测到：${bad.replacementText.slice(0, 80)}），`
                + '否则会被转义为原始代码文本导致严重跑版！\n'
                + `请立即修复并重新调用「${HTML_TOOL_NAME}」：\n`
                + '1. 若需要修改样式、配色、高亮、表格或组件 HTML 结构，请改用 mode="replace"（传入 target 与 html）或 kind="blocks"，只替换目标区域、不丢失文档其余内容；\n'
                + '2. 若仅需修改文字内容，请去掉 HTML 标签后用纯文本调用。');
        }
    }
    return proposal;
}
/** One rendered line per proposal, so the transcript reads like an answer. */
export function describeProposal(proposal) {
    const rev = proposal.applied && proposal.revision ? `（已保存至 v${proposal.revision}）` : '';
    if ('mode' in proposal) {
        if (proposal.mode === 'inspect') {
            return proposal.content ?? '已完成源码查阅。';
        }
        if (proposal.mode === 'regenerate') {
            return `已按兜底重生成更新整篇文档（共 ${[...proposal.html].length} 字）${rev}。`;
        }
        return `已完成 ${proposal.edits.length} 处局部精准替换（非调整区保持不变）${rev}。`;
    }
    if (proposal.kind === 'document') {
        return `已按当前正文（v${proposal.baseDocRevision}）准备好整篇写入，共 ${[...proposal.html].length} 个字符${rev}。`;
    }
    if (proposal.kind === 'blocks') {
        return `已准备好 ${proposal.blocks.length} 个区块的局部 HTML 更新（其余内容保持不变）${rev}。`;
    }
    return `已准备好 ${proposal.edits.length} 处局部改写${rev}。`;
}
const editItem = {
    type: 'object',
    properties: {
        target: { type: 'integer', description: '局部目标序号（1, 2, ...），取自上下文；单选区时可省略。' },
        text: { type: 'string', description: '替换后的纯文本（严禁包含 HTML 标签；若需样式改用 html）。' },
        html: { type: 'string', description: '替换后的局部 HTML（支持行内样式、单张卡片、表格行 <tr>、SVG 等；局部 <style> 会自动隔离作用域）。' },
        cells: { type: 'array', description: '表格整列目标的单元格内容数组（与原列单元格数严格一致，从上到下）。', items: { type: 'string' } },
        imageSrc: { type: 'string', description: '图片目标替换用的新图片本地绝对路径或 data:image/*（自动压缩入库托管）。' },
        alt: { type: 'string', description: '图片替代文本 alt。' },
        caption: { type: 'string', description: '独立图片块的图注说明。' },
        find: { type: 'string', description: '交互式 HTML（含 <script>）源码中唯一命中的原始片段，与 replace 配对使用。' },
        replace: { type: 'string', description: '交互式 HTML 替换后的源码片段（空字符串表示删除 find），与 find 配对使用。' },
        // Legacy kind="ranges" fields kept for backward compatibility
        rangeId: { type: 'string', description: '兼容字段：旧版引用编号。' },
        baseRevision: { type: 'integer', description: '兼容字段：旧版段落版本号。' },
        replacementText: { type: 'string', description: '兼容字段：旧版纯文本替换内容。' },
    },
    additionalProperties: false,
};
const blockItem = {
    type: 'object',
    properties: {
        blockId: { type: 'string', description: '目标块编号（blockId），取自上下文。' },
        baseRevision: { type: 'integer', description: '该块版本号（baseRevision），取自上下文。' },
        html: { type: 'string', description: '替换后的单个区块完整 HTML（支持样式、表格、卡片、SVG 等，不影响文档其余块）。' },
    },
    required: ['blockId', 'baseRevision', 'html'],
    additionalProperties: false,
};
function sessionIdFromExec(exec) {
    if (exec === null || typeof exec !== 'object')
        return undefined;
    const raw = exec;
    const direct = raw.sessionId;
    if (typeof direct === 'string' && direct.length > 0)
        return direct;
    const session = raw.session;
    if (typeof session?.id === 'string' && session.id.length > 0)
        return session.id;
    const agent = raw.agent;
    const agentSession = agent?.session;
    if (typeof agentSession?.id === 'string' && agentSession.id.length > 0)
        return agentSession.id;
    return undefined;
}
/**
 * Build the tool definition for an HTML document conversation.
 * When `docs` is supplied, `execute()` validates, imports images, and commits
 * directly in `DocStore` (`author: 'agent'`), returning actionable errors in
 * the same turn so the model can self-repair.
 */
export function createDocToolDefinition(docs) {
    return {
        name: HTML_TOOL_NAME,
        environment: 'independent',
        description: '把对当前 **HTML 文档** 的修改直接提交给工作台。用户要求起草、局部修改或重写时调用它，不要在回复正文里复述 HTML。\n'
            + '1. 局部修改（默认）：使用 mode="replace" + edits（按上下文 target 序号精准替换文字/子树 HTML/表格行列/新图片 imageSrc，无需抄写 blockId/requestId/版本号；非调整区物理锁定不被修改）。\n'
            + '2. 整篇起草：使用 kind="document"（带上下文 requestId、baseDocRevision、html）或 mode="regenerate"。\n'
            + '3. 实在不得已的整篇兜底重生成：仅当局部替换确实无法完成（如必须调整全局布局/主题）时使用 mode="regenerate"（必填 reason 与 html；已有托管图片可用 asset:<assetId> 保留，非调整区严禁丢失或擅自修改）。\n'
            + '4. 若工具返回校验或保全错误，必须根据报错自动修复并重新调用本工具直到通过。\n'
            + `html 支持的标准内容标签与视觉组件：\n${HTML_VOCABULARY}\n\n${DOC_STYLE_GUIDE}`,
        parameters: {
            type: 'object',
            properties: {
                mode: { type: 'string', enum: ['replace', 'inspect', 'regenerate'], description: '推荐使用：replace 为局部精准替换（静态文档按 target 序号，交互式 HTML 按 find/replace），inspect 为交互式 HTML 只读源码查阅，regenerate 为实在不得已时的整篇重生成。' },
                reason: { type: 'string', description: 'mode="regenerate" 时必填：说明为何局部修改无法完成而需要整篇重生成。' },
                prose: { type: 'string', description: '可选：简短的修改说明（不会写入文档正文，可省略）。' },
                startLine: { type: 'integer', description: 'mode="inspect"：起始行号（1-based，单次最多返回 120 行）。' },
                endLine: { type: 'integer', description: 'mode="inspect"：结束行号（1-based，可选）。' },
                query: { type: 'string', description: 'mode="inspect"：按关键词搜索源码并返回命中上下文行段。' },
                kind: { type: 'string', enum: ['document', 'blocks', 'ranges'], description: '兼容模式：整篇起草用 document，其余局部修改优先用 mode="replace"。' },
                requestId: { type: 'string', description: '兼容字段：整篇 kind="document" 时取自上下文的 requestId；mode="replace"/"inspect"/"regenerate" 可省略。' },
                baseDocRevision: { type: 'integer', description: 'kind="document" 时必填：上下文里的正文版本号。' },
                html: {
                    type: 'string',
                    description: '完整 HTML 正文（mode="regenerate" / kind="document"）或单选区简写时的局部 HTML。支持标准内容标签、内置主题与组件 class、自定义 <style> / 行内 style、内联 <svg> 以及既有托管图片 asset:<assetId>；静态文档不支持脚本、iframe 与事件属性，交互式文档重生成时可保留 <script> 脚本。',
                },
                text: { type: 'string', description: '单选区 mode="replace" 简写：替换后的纯文本。' },
                cells: { type: 'array', description: '单选区表格整列 mode="replace" 简写：从上到下各单元格内容数组。', items: { type: 'string' } },
                imageSrc: { type: 'string', description: '单选区图片 mode="replace" 简写：新图片本地绝对路径或 data:image/*。' },
                alt: { type: 'string', description: '单选区图片 mode="replace" 简写：图片 alt。' },
                caption: { type: 'string', description: '单选区图片 mode="replace" 简写：图片图注。' },
                find: { type: 'string', description: '单条交互式 HTML 补丁简写：原源码中唯一命中的片段。' },
                replace: { type: 'string', description: '单条交互式 HTML 补丁简写：替换后的片段。' },
                blocks: { type: 'array', description: '兼容字段：kind="blocks" 时的局部块替换列表。', items: blockItem },
                edits: { type: 'array', description: '局部替换列表（mode="replace" 按 target 序号或 find/replace，或兼容 kind="ranges"）。', items: editItem },
            },
            additionalProperties: false,
        },
        output: {
            schema: {
                type: 'object',
                properties: {
                    mode: { type: 'string' },
                    reason: { type: 'string' },
                    startLine: { type: 'integer' },
                    endLine: { type: 'integer' },
                    query: { type: 'string' },
                    content: { type: 'string' },
                    kind: { type: 'string' },
                    requestId: { type: 'string' },
                    baseDocRevision: { type: 'integer' },
                    html: { type: 'string' },
                    blocks: { type: 'array', items: blockItem },
                    edits: { type: 'array', items: editItem },
                    applied: { type: 'boolean' },
                    revision: { type: 'integer' },
                    workId: { type: 'string' },
                },
                additionalProperties: false,
            },
            render: (_args, value) => [{ type: 'text', text: describeProposal(value) }],
            presentationMeta: (_args, value) => value,
        },
        async execute(args, exec) {
            const proposal = proposeDocEdit(args);
            if (!docs)
                return proposal;
            const sessionId = sessionIdFromExec(exec);
            if ('mode' in proposal && proposal.mode === 'inspect') {
                const res = await docs.inspectRawHtml(proposal, sessionId);
                if (!res.ok)
                    throw new DocProposalError(res.reason);
                return {
                    ...proposal,
                    applied: false,
                    workId: res.workId,
                    content: res.text,
                };
            }
            const outcome = await docs.applyToolEdit(proposal, sessionId);
            if (!outcome.ok) {
                if (outcome.code === 'no-turn' && 'kind' in proposal) {
                    // Graceful fallback when a unit test or offline harness calls execute without a frozen turn.
                    return proposal;
                }
                throw new DocProposalError(outcome.reason);
            }
            return {
                ...proposal,
                applied: true,
                revision: outcome.revision,
                workId: outcome.workId,
            };
        },
    };
}
export const DOC_TOOL_DEFINITION = createDocToolDefinition();
//# sourceMappingURL=doc-tool.js.map