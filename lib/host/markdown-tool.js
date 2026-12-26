/**
 * The tool the model calls to write into a **Markdown** (`.md`) document.
 */
import { docToolName } from '../shared/doc.js';
import { parseMarkdownProposalResult } from '../shared/markdown-proposal.js';
import { DocProposalError } from './doc-tool.js';
export const MARKDOWN_TOOL_NAME = docToolName('markdown');
const REFUSAL = `${MARKDOWN_TOOL_NAME} 需要一条完整的 Markdown 编辑提案：`
    + '整篇起草或改写用 mode="document" 并提供 markdown；'
    + '局部精准替换用 mode="replace" 并提供 edits（按 target 序号提供 text / markdown / cells / imageSrc / alt / caption）；'
    + '兜底整篇重生成用 mode="regenerate" 并提供 reason 与 markdown。';
export function proposeMarkdownEdit(input) {
    if (typeof input !== 'object' || input === null)
        throw new DocProposalError(REFUSAL);
    const parsed = parseMarkdownProposalResult(input);
    if (!parsed.ok)
        throw new DocProposalError(`${parsed.reason}\n${REFUSAL}`);
    return parsed.proposal;
}
export function describeMarkdownProposal(proposal) {
    const rev = proposal.applied && proposal.revision ? `（已保存至 v${proposal.revision}）` : '';
    if (proposal.mode === 'document') {
        return `已更新整篇 Markdown 文档（共 ${[...proposal.markdown].length} 字）${rev}。`;
    }
    if (proposal.mode === 'regenerate') {
        return `已按兜底重生成更新整篇 Markdown 文档（共 ${[...proposal.markdown].length} 字）${rev}。`;
    }
    return `已完成 ${proposal.edits.length} 处 Markdown 局部精准替换（非调整区保持不变）${rev}。`;
}
const editItem = {
    type: 'object',
    properties: {
        target: { type: 'integer', description: '局部目标序号（1, 2, ...），取自上下文；单选区时可省略。' },
        text: { type: 'string', description: '替换后的纯文本。' },
        markdown: { type: 'string', description: '替换后的局部 Markdown（支持行内格式或段落/列表/表格/代码块）。' },
        cells: { type: 'array', description: '表格整行或整列目标的单元格内容数组（支持行内 Markdown）。', items: { type: 'string' } },
        imageSrc: { type: 'string', description: '图片目标替换用的新图片本地绝对路径或 data:image/*。' },
        alt: { type: 'string', description: '图片替代文本 alt。' },
        caption: { type: 'string', description: '独立图片块的图注说明。' },
    },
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
export function createMarkdownToolDefinition(docs) {
    return {
        name: MARKDOWN_TOOL_NAME,
        environment: 'independent',
        description: '把对当前 **Markdown 文档（.md）** 的修改直接提交给工作台。用户要求起草、局部修改或重写时调用它，不要在回复正文里粘贴整篇 Markdown。\n'
            + '1. 整篇起草或改写：使用 mode="document" 并传入完整 markdown（支持标题 #–######、段落、粗体/斜体/删除线/代码/链接、引用、列表、代码块、GFM 表格、分隔线与已有托管图片 asset:<assetId>）。\n'
            + '2. 局部修改（有选区时默认）：使用 mode="replace" + edits（按上下文 target 序号精准替换文字/局部 Markdown/表格行列/图片，非调整区物理锁定不被修改）。\n'
            + '3. 兜底重生成：仅当局部替换确实无法完成时使用 mode="regenerate"（必填 reason 与完整 markdown）。',
        parameters: {
            type: 'object',
            properties: {
                mode: { type: 'string', enum: ['document', 'replace', 'regenerate'], description: '编辑模式：document 整篇写入，replace 局部精准替换，regenerate 兜底整篇重生成。' },
                requestId: { type: 'string', description: '可选：上下文里的 requestId。' },
                baseDocRevision: { type: 'integer', description: '可选：mode="document" 时的当前文档版本号。' },
                reason: { type: 'string', description: 'mode="regenerate" 时必填：说明为何需要整篇重生成。' },
                prose: { type: 'string', description: '可选：简短修改说明（不会写入文档正文，可省略）。' },
                markdown: { type: 'string', description: '完整 Markdown 正文（mode="document" / "regenerate"）或单选区局部 Markdown。' },
                target: { type: 'integer', description: '单选区 mode="replace" 简写：目标序号。' },
                text: { type: 'string', description: '单选区 mode="replace" 简写：替换后的纯文本。' },
                cells: { type: 'array', description: '单选区表格整行/整列 mode="replace" 简写：单元格内容数组。', items: { type: 'string' } },
                imageSrc: { type: 'string', description: '单选区图片 mode="replace" 简写：新图片本地绝对路径或 data:image/*。' },
                alt: { type: 'string', description: '单选区图片 mode="replace" 简写：图片 alt。' },
                caption: { type: 'string', description: '单选区图片 mode="replace" 简写：图片图注。' },
                edits: { type: 'array', description: 'mode="replace" 局部替换列表。', items: editItem },
            },
            required: ['mode'],
            additionalProperties: false,
        },
        output: {
            schema: {
                type: 'object',
                properties: {
                    mode: { type: 'string' },
                    requestId: { type: 'string' },
                    baseDocRevision: { type: 'integer' },
                    reason: { type: 'string' },
                    markdown: { type: 'string' },
                    edits: { type: 'array', items: editItem },
                    applied: { type: 'boolean' },
                    revision: { type: 'integer' },
                    workId: { type: 'string' },
                },
                additionalProperties: false,
            },
            render: (_args, value) => [{ type: 'text', text: describeMarkdownProposal(value) }],
            presentationMeta: (_args, value) => value,
        },
        async execute(args, exec) {
            const proposal = proposeMarkdownEdit(args);
            if (!docs)
                return proposal;
            const sessionId = sessionIdFromExec(exec);
            const outcome = await docs.applyMarkdownToolEdit(proposal, sessionId);
            if (!outcome.ok) {
                if (outcome.code === 'no-turn' && proposal.mode === 'document') {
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
export const MARKDOWN_TOOL_DEFINITION = createMarkdownToolDefinition();
//# sourceMappingURL=markdown-tool.js.map